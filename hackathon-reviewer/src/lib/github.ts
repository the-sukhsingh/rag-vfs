/**
 * GitHub URL parsing. Repositories themselves are cloned by
 * lib/open-innovation/repo.ts.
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
