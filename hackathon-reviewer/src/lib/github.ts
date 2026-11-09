/**
 * GitHub Ingestion Engine
 * Ingests real-world GitHub repositories into Virtual File System memory
 */

export interface ParsedGitHubUrl {
  owner: string;
  repo: string;
  branch?: string;
  fullUrl: string;
}

export function parseGitHubUrl(input: string): ParsedGitHubUrl | null {
  const clean = input.trim().replace(/\/+$/, '');
  const match = clean.match(/(?:https?:\/\/github\.com\/|^)([a-zA-Z0-9_\-\.]+)\/([a-zA-Z0-9_\-\.]+)(?:\/tree\/([a-zA-Z0-9_\-\.]+))?/i);
  if (!match) return null;
  return {
    owner: match[1],
    repo: match[2].replace(/\.git$/i, ''),
    branch: match[3],
    fullUrl: `https://github.com/${match[1]}/${match[2].replace(/\.git$/i, '')}`,
  };
}

export interface FetchRepoOptions {
  githubToken?: string;
  maxFiles?: number;
  maxFileSizeKb?: number;
}

/**
 * Fetches real codebase files from a GitHub repository into an in-memory file map
 */
export async function fetchGitHubRepository(
  parsed: ParsedGitHubUrl,
  options: FetchRepoOptions = {}
): Promise<{ files: Record<string, string>; defaultBranch: string; totalFiles: number }> {
  const maxFiles = options.maxFiles || 60;
  const maxKb = options.maxFileSizeKb || 150;
  const headers: Record<string, string> = {
    'User-Agent': 'RAG-VFS-Hackathon-Reviewer/2.0',
    Accept: 'application/vnd.github.v3+json',
  };

  const rawToken = options.githubToken || process.env.GITHUB_TOKEN;
  const token =
    rawToken &&
    !rawToken.includes('your_github_token_here') &&
    rawToken.trim().length > 10
      ? rawToken.trim()
      : undefined;

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // 1. Determine branch
  let branch = parsed.branch;
  if (!branch) {
    try {
      let repoRes = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, { headers });
      if (repoRes.status === 401 && headers['Authorization']) {
        // Fallback to unauthenticated fetch for public repositories if token is invalid
        delete headers['Authorization'];
        repoRes = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, { headers });
      }
      if (repoRes.ok) {
        const repoData = await repoRes.json();
        branch = repoData.default_branch || 'main';
      } else {
        branch = 'main';
      }
    } catch {
      branch = 'main';
    }
  }

  // 2. Fetch git tree recursively
  let treeRes: Response | null = null;
  try {
    treeRes = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${branch}?recursive=1`,
      { headers }
    );

    if (treeRes.status === 401 && headers['Authorization']) {
      delete headers['Authorization'];
      treeRes = await fetch(
        `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${branch}?recursive=1`,
        { headers }
      );
    }

    if (!treeRes.ok && branch === 'main') {
      // Retry master
      branch = 'master';
      treeRes = await fetch(
        `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${branch}?recursive=1`,
        { headers }
      );
    }
  } catch (err) {
    // Network failure
  }

  if (!treeRes || !treeRes.ok) {
    if (treeRes && (treeRes.status === 403 || treeRes.status === 429)) {
      throw new Error(`GitHub API rate limit exceeded. Please provide a GitHub Personal Access Token in Settings to proceed.`);
    }
    if (treeRes && treeRes.status === 404) {
      throw new Error(`Repository "${parsed.owner}/${parsed.repo}" not found on GitHub (HTTP 404). Please verify that the repository exists and is public.`);
    }
    throw new Error(`Failed to fetch repository from GitHub: HTTP ${treeRes?.status || 'Network Error'}`);
  }

  const treeData = await treeRes.json();
  if (!treeData.tree || !Array.isArray(treeData.tree)) {
    throw new Error(`No git tree returned for repository ${parsed.owner}/${parsed.repo}`);
  }

  // Filter relevant text/code files
  const ignoredPatterns = [
    /node_modules\//i,
    /\.git\//i,
    /\.next\//i,
    /dist\//i,
    /build\//i,
    /\.(png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf|eot|mp4|zip|tar|gz|pdf)$/i,
    /package-lock\.json$/i,
    /yarn\.lock$/i,
    /pnpm-lock\.yaml$/i,
  ];

  const candidateNodes = treeData.tree.filter((node: any) => {
    if (node.type !== 'blob') return false;
    if (node.size && node.size > maxKb * 1024) return false;
    for (const pat of ignoredPatterns) {
      if (pat.test(node.path)) return false;
    }
    return true;
  });

  const selectedNodes = candidateNodes.slice(0, maxFiles);
  const files: Record<string, string> = {};

  // Fetch raw contents in small batches of 5 to avoid triggering rate limits
  const batchSize = 5;
  for (let i = 0; i < selectedNodes.length; i += batchSize) {
    const chunk = selectedNodes.slice(i, i + batchSize);
    await Promise.all(
      chunk.map(async (node: any) => {
        try {
          const rawUrl = `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/${branch}/${node.path}`;
          const res = await fetch(rawUrl, {
            headers: token ? { Authorization: `token ${token}` } : {},
          });
          if (res.ok) {
            const content = await res.text();
            files[node.path] = content;
          }
        } catch {
          // Skip file on network glitch
        }
      })
    );
  }

  return {
    files,
    defaultBranch: branch || 'main',
    totalFiles: Object.keys(files).length,
  };
}

