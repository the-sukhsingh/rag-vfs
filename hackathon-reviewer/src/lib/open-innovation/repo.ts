/**
 * Repository intake for open-innovation submissions.
 *
 * The repo is cloned shallow, with hooks, templates, LFS filters and
 * file-protocol transports disabled, and is never executed. The pipeline reads
 * it as text: a line-numbered pack for the models, and the clone itself as the
 * source of truth for checking every file:line a model cites.
 */

import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { parseGitHubUrl } from '@/lib/github';
import { githubToken } from '@/lib/config';
import type { Citation } from './types';

const run = promisify(execFile);

const DATA_DIR = process.env.VERCEL ? path.join('/tmp', '.data') : path.join(process.cwd(), '.data');
const ROOT = path.join(DATA_DIR, 'repos');
const EMPTY = path.join(DATA_DIR, 'git-empty');

const SKIP_DIRS = new Set([
  '.git', 'node_modules', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', 'coverage',
  'vendor', 'target', '__pycache__', '.venv', 'venv', '.turbo', '.cache', 'Pods',
]);
const SKIP_EXT =
  /\.(png|jpe?g|gif|webp|avif|ico|svg|bmp|tiff?|mp4|mov|webm|mp3|wav|ogg|woff2?|ttf|otf|eot|zip|tar|gz|tgz|7z|rar|pdf|psd|ai|sketch|fig|exe|dll|so|dylib|bin|wasm|class|jar|lock|map|min\.js|min\.css)$/i;
const SKIP_FILES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'Cargo.lock', 'poetry.lock']);
const MAX_FILE_BYTES = 200 * 1024;
const MAX_FILES = 2000;
const MAX_CLONE_BYTES = (Math.max(1, Number(process.env.OI_MAX_REPO_MB) || 300)) * 1024 * 1024;

export interface RepoFile {
  path: string;
  lines: number;
}

export interface RepoIndex {
  dir: string;
  files: RepoFile[];
  totalLines: number;
}

function repoDir(submissionId: string) {
  if (!/^[\w-]+$/.test(submissionId)) throw new Error('Invalid submission id');
  return path.join(ROOT, submissionId);
}

/** Clone the repo for a submission. Replaces any earlier clone (retries). */
export async function cloneRepo(submissionId: string, repoUrl: string): Promise<string> {
  const parsed = parseGitHubUrl(repoUrl);
  if (!parsed) throw new Error(`Not a GitHub repository URL: ${repoUrl}`);
  if (!/^[\w.-]+$/.test(parsed.owner) || !/^[\w.-]+$/.test(parsed.repo)) {
    throw new Error('Repository owner or name contains unexpected characters');
  }

  const dir = repoDir(submissionId);
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(ROOT, { recursive: true });
  await fs.mkdir(EMPTY, { recursive: true });

  const token = githubToken();
  const auth =
    token
      ? ['-c', `http.https://github.com/.extraheader=AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`]
      : [];

  const args = [
    '-c', `core.hooksPath=${EMPTY}`,
    '-c', 'core.symlinks=false',
    '-c', 'protocol.file.allow=never',
    '-c', 'protocol.ext.allow=never',
    '-c', 'protocol.allow=never',
    '-c', 'protocol.https.allow=always',
    '-c', 'core.fsmonitor=false',
    '-c', 'core.protectNTFS=true',
    '-c', 'core.protectHFS=true',
    '-c', 'transfer.fsckObjects=true',
    '-c', 'submodule.recurse=false',
    '-c', 'filter.lfs.smudge=',
    '-c', 'filter.lfs.process=',
    '-c', 'filter.lfs.required=false',
    ...auth,
    'clone', '--depth', '1', '--single-branch', '--no-tags', `--template=${EMPTY}`,
    ...(parsed.branch ? ['--branch', parsed.branch] : []),
    '--', `https://github.com/${parsed.owner}/${parsed.repo}.git`, dir,
  ];

  try {
    await run('git', args, {
      timeout: 120_000,
      maxBuffer: 4 * 1024 * 1024,
      env: {
        ...process.env,
        GIT_TERMINAL_PROMPT: '0',
        GIT_LFS_SKIP_SMUDGE: '1',
        GIT_ASKPASS: 'echo',
        // Ignore the server's own git configuration: only the options above apply
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_CONFIG_GLOBAL: process.platform === 'win32' ? 'NUL' : '/dev/null',
        GIT_ALLOW_PROTOCOL: 'https',
      },
      windowsHide: true,
    });
  } catch (err) {
    const msg = String((err as { stderr?: string }).stderr || (err as Error).message || err);
    if (/not found|repository .* does not exist/i.test(msg)) {
      throw new Error(`Repository ${parsed.owner}/${parsed.repo} was not found or is private.`);
    }
    throw new Error(`git clone failed: ${msg.split('\n').filter(Boolean).slice(-2).join(' ')}`);
  }
  // The GitHub size check at submit time can lag behind; measure what actually landed on disk
  const bytes = await dirBytes(dir, MAX_CLONE_BYTES);
  if (bytes > MAX_CLONE_BYTES) {
    await fs.rm(dir, { recursive: true, force: true });
    throw new Error(`The repository is larger than ${Math.round(MAX_CLONE_BYTES / 1024 / 1024)} MB, so it was not reviewed.`);
  }
  return dir;
}

/** Total size of a directory, stopping early once it passes limit */
async function dirBytes(dir: string, limit: number): Promise<number> {
  let total = 0;
  const stack = [dir];
  while (stack.length && total <= limit) {
    const current = stack.pop()!;
    for (const e of await fs.readdir(current, { withFileTypes: true })) {
      const full = path.join(current, e.name);
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile()) total += (await fs.stat(full)).size;
    }
  }
  return total;
}

function isText(buf: Buffer) {
  const n = Math.min(buf.length, 8000);
  for (let i = 0; i < n; i++) if (buf[i] === 0) return false;
  return true;
}

function countLines(text: string) {
  if (!text) return 0;
  const n = text.split('\n').length;
  return text.endsWith('\n') ? n - 1 : n;
}

/** Walk the clone and list readable text files with their line counts. */
export async function indexRepo(submissionId: string): Promise<RepoIndex> {
  const dir = repoDir(submissionId);
  const files: RepoFile[] = [];
  let totalLines = 0;

  async function walk(rel: string) {
    if (files.length >= MAX_FILES) return;
    const entries = await fs.readdir(path.join(dir, rel), { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entries) {
      if (files.length >= MAX_FILES) return;
      const p = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) await walk(p);
      } else if (e.isFile()) {
        if (SKIP_FILES.has(e.name) || SKIP_EXT.test(e.name)) continue;
        const full = path.join(dir, p);
        const stat = await fs.stat(full);
        if (stat.size > MAX_FILE_BYTES || stat.size === 0) continue;
        const buf = await fs.readFile(full);
        if (!isText(buf)) continue;
        const lines = countLines(buf.toString('utf8'));
        files.push({ path: p, lines });
        totalLines += lines;
      }
    }
  }

  await walk('');
  return { dir, files, totalLines };
}

export async function readRepoFile(submissionId: string, file: string): Promise<string | null> {
  const dir = repoDir(submissionId);
  const clean = file.replace(/\\/g, '/').replace(/^\.?\/+/, '');
  const full = path.resolve(dir, clean);
  if (!full.startsWith(path.resolve(dir) + path.sep)) return null;
  try {
    return await fs.readFile(full, 'utf8');
  } catch {
    return null;
  }
}

const MANIFESTS = /(^|\/)(package\.json|pyproject\.toml|requirements\.txt|Cargo\.toml|go\.mod|pom\.xml|build\.gradle|composer\.json|Gemfile|pubspec\.yaml)$/i;
const README = /(^|\/)readme(\.\w+)?$/i;
const SOURCE = /\.(ts|tsx|js|jsx|mjs|cjs|py|rs|go|java|kt|swift|rb|php|cs|c|cc|cpp|h|vue|svelte|sol|dart|scala|ex|exs|sql|prisma|graphql)$/i;

/**
 * A line-numbered text pack of the repo, within a character budget. Files are
 * ranked: READMEs, manifests, then files matching the keywords, then source by
 * depth. Every line keeps its real number so cited lines can be checked.
 */
export async function buildPack(
  submissionId: string,
  index: RepoIndex,
  opts: { budget: number; keywords?: string[] },
): Promise<{ text: string; files: string[] }> {
  const keywords = (opts.keywords ?? []).map((k) => k.toLowerCase()).filter((k) => k.length > 2);
  const scored: { file: RepoFile; score: number; content: string }[] = [];
  for (const f of index.files) {
    const content = (await readRepoFile(submissionId, f.path)) ?? '';
    let score = 0;
    if (README.test(f.path) && !f.path.includes('/')) score += 1000;
    else if (README.test(f.path)) score += 200;
    if (MANIFESTS.test(f.path)) score += 500;
    if (SOURCE.test(f.path)) score += 50 - Math.min(40, f.path.split('/').length * 8);
    if (/(test|spec|__tests__|fixtures|mocks?)\b/i.test(f.path)) score -= 30;
    if (keywords.length) {
      const lower = content.toLowerCase();
      for (const k of keywords) if (lower.includes(k)) score += 15;
    }
    if (score > 0) scored.push({ file: f, score, content });
  }
  scored.sort((a, b) => b.score - a.score);

  let text = '';
  const files: string[] = [];
  for (const { file, content } of scored) {
    const lines = content.split('\n');
    const body = lines
      .map((l, i) => `${i + 1}| ${l.length > 220 ? `${l.slice(0, 220)}…` : l}`)
      .join('\n');
    const block = `=== ${file.path} (${file.lines} lines) ===\n${body}\n\n`;
    if (text.length + block.length > opts.budget) {
      // Room for a head of this file? Keep the first lines rather than skip it.
      const room = opts.budget - text.length - 200;
      if (room > 1500) {
        const head = body.slice(0, room);
        text += `=== ${file.path} (${file.lines} lines, truncated) ===\n${head.slice(0, head.lastIndexOf('\n'))}\n\n`;
        files.push(file.path);
      }
      continue;
    }
    text += block;
    files.push(file.path);
    if (text.length >= opts.budget) break;
  }
  return { text, files };
}

/**
 * Map a path the model wrote onto a file that really is in the index. Models
 * often add a repo-name prefix, drop a folder, or change the case, so after an
 * exact match this accepts a case-insensitive match, then a unique suffix
 * match, then a unique file name. Ambiguous paths resolve to nothing.
 */
export function resolveRepoPath(index: RepoIndex, raw: string): RepoFile | null {
  const clean = raw.replace(/\\/g, '/').replace(/^\.?\/+/, '').replace(/^[ab]\//, '').trim();
  if (!clean) return null;
  const exact = index.files.find((f) => f.path === clean);
  if (exact) return exact;
  const low = clean.toLowerCase();
  const ci = index.files.filter((f) => f.path.toLowerCase() === low);
  if (ci.length === 1) return ci[0];
  const suffix = index.files.filter((f) => {
    const p = f.path.toLowerCase();
    return p.endsWith(`/${low}`) || low.endsWith(`/${p}`);
  });
  if (suffix.length === 1) return suffix[0];
  const name = low.split('/').pop()!;
  const byName = index.files.filter((f) => f.path.toLowerCase().split('/').pop() === name);
  return byName.length === 1 ? byName[0] : null;
}

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * Check a model-cited location against the clone; the model's own "verified"
 * claim is ignored. Models are good at quoting code and poor at counting
 * lines, so when a `quote` is given and found in the file, the citation snaps
 * to the real lines. Otherwise the file must exist (after path repair) and the
 * range, clamped to the file, must hold some non-blank content.
 */
export async function verifyCitation(
  submissionId: string,
  index: RepoIndex,
  raw: { file?: unknown; startLine?: unknown; endLine?: unknown; quote?: unknown },
): Promise<Citation> {
  const given = String(raw.file ?? '').replace(/\\/g, '/').replace(/^\.?\/+/, '').trim();
  let startLine = Math.trunc(Number(raw.startLine));
  let endLine = Math.trunc(Number(raw.endLine ?? raw.startLine));
  const base: Citation = { file: given, startLine: startLine || 0, endLine: endLine || 0, verified: false };

  const entry = resolveRepoPath(index, given);
  if (!entry) return base;
  const content = await readRepoFile(submissionId, entry.path);
  if (content == null) return { ...base, file: entry.path };
  const lines = content.split('\n');
  const found = { ...base, file: entry.path };

  const quote = typeof raw.quote === 'string' ? raw.quote : '';
  const quoteLines = quote.split('\n').map(squash).filter((l) => l.length >= 6);
  if (quoteLines.length > 0) {
    const first = quoteLines[0];
    const hits: number[] = [];
    for (let i = 0; i < lines.length; i++) if (squash(lines[i]).includes(first)) hits.push(i + 1);
    if (hits.length > 0) {
      const near = Number.isFinite(startLine) ? startLine : 1;
      const at = hits.reduce((best, h) => (Math.abs(h - near) < Math.abs(best - near) ? h : best), hits[0]);
      return { ...found, startLine: at, endLine: Math.min(lines.length, at + Math.max(0, quoteLines.length - 1)), verified: true };
    }
  }

  if (!Number.isFinite(startLine) || startLine < 1 || startLine > entry.lines) return found;
  if (!Number.isFinite(endLine) || endLine < startLine) endLine = startLine;
  endLine = Math.min(endLine, lines.length);
  const slice = lines.slice(startLine - 1, endLine);
  return { ...found, startLine, endLine, verified: slice.some((l) => l.trim().length > 0) };
}
export async function removeClone(submissionId: string) {
  await fs.rm(repoDir(submissionId), { recursive: true, force: true });
}
