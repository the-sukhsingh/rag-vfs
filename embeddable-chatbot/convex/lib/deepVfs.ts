/**
 * The virtual file system deep search explores. It is built from metadata only, so no
 * document text is held anywhere until a command reads it:
 *
 *   /                                  one folder per document in the group
 *   /refunds.md/                       that document's chunks, as labelled files
 *   /refunds.md/chunk-02_L21-45.txt    chunk 2, which holds lines 21 to 45
 *
 * Folder names are the citation-safe names (see citationName), so what the model reads is
 * exactly what it cites: [refunds.md:21-24]. Text is read from Convex on demand: `cat`
 * through the chunks' line ranges, `grep` through the chunks' full-text index.
 *
 * Shared by Convex functions only; keep it free of Convex imports.
 */

export interface TreeDoc {
  id: string;
  /** Citation-safe name; also the folder name. */
  path: string;
  name: string;
  lineCount: number;
  sizeBytes: number;
  chunkCount: number;
  status: 'pending' | 'indexed' | 'error';
  updatedAt: number;
}

export interface TreeChunk {
  chunkIndex: number;
  startLine: number;
  endLine: number;
}

export type Resolved =
  | { kind: 'root' }
  | { kind: 'doc'; doc: TreeDoc }
  | { kind: 'chunk'; doc: TreeDoc; chunkIndex: number; startLine: number; endLine: number }
  | { kind: 'missing'; path: string };

const CHUNK_FILE = /^chunk-(\d+)_L(\d+)-(\d+)\.txt$/i;

export function chunkFileName(chunk: TreeChunk, total: number): string {
  const width = Math.max(2, String(total).length);
  return `chunk-${String(chunk.chunkIndex + 1).padStart(width, '0')}_L${chunk.startLine}-${chunk.endLine}.txt`;
}

/** Normalizes a path the model sent: no leading "./", one leading "/", no trailing "/". */
export function cleanPath(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  const parts = s
    .replace(/\\/g, '/')
    .split('/')
    .filter((p) => p && p !== '.');
  return `/${parts.join('/')}`;
}

/** Resolves a path against the tree. Chunk files are matched by their number and line range. */
export function resolvePath(raw: unknown, docs: TreeDoc[]): Resolved {
  const path = cleanPath(raw);
  if (path === '/') return { kind: 'root' };
  const [first, second, ...rest] = path.slice(1).split('/');
  if (rest.length > 0) return { kind: 'missing', path };
  const doc = docs.find((d) => d.path.toLowerCase() === first.toLowerCase());
  if (!doc) return { kind: 'missing', path };
  if (!second) return { kind: 'doc', doc };
  const m = CHUNK_FILE.exec(second);
  if (!m) return { kind: 'missing', path };
  return {
    kind: 'chunk',
    doc,
    chunkIndex: Number(m[1]) - 1,
    startLine: Number(m[2]),
    endLine: Number(m[3]),
  };
}

export function formatBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${n} B`;
}

/** Caps a tool's output so one command can't fill the model's context. */
export function capOutput(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.lastIndexOf('\n', max);
  return `${text.slice(0, cut > 0 ? cut : max)}\n... (output cut at ${max} characters; narrow the path or line range)`;
}

/** Words worth handing to the full-text index: 3+ letters or digits, longest first. */
export function searchTerms(pattern: string, isRegex: boolean): string[] {
  const source = isRegex ? pattern.replace(/\\[a-zA-Z]|[.*+?^${}()|[\]\\]/g, ' ') : pattern;
  const words = source.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  return [...new Set(words)].sort((a, b) => b.length - a.length).slice(0, 6);
}

/**
 * Builds the matcher for grep. Literal patterns are escaped; regex patterns are length-capped
 * and refused when they nest quantifiers, the shape that makes a regex take exponential time.
 */
export function buildMatcher(pattern: string, isRegex: boolean, ignoreCase: boolean): RegExp | string {
  if (!pattern || pattern.length > 200) return 'grep: pattern must be 1 to 200 characters.';
  if (!isRegex) {
    // Models write "a|b" the way grep -E reads it, so "|" means "or" even in literal mode.
    const alternatives = pattern
      .split('|')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (alternatives.length === 0) return 'grep: pattern must contain text.';
    return new RegExp(alternatives.join('|'), ignoreCase ? 'i' : '');
  }
  if (/\([^)]*[+*][^)]*\)\s*[+*{]/.test(pattern)) {
    return 'grep: nested quantifiers like (a+)+ are not allowed; simplify the pattern.';
  }
  try {
    return new RegExp(pattern, ignoreCase ? 'i' : '');
  } catch (err) {
    return `grep: invalid regex (${err instanceof Error ? err.message : 'syntax error'}).`;
  }
}
