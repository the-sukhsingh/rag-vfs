import type { VirtualFileSystem } from '@core/rag-vfs-engine';
import type { Excerpt } from '../../../convex/lib/citations';

/**
 * Keyword retrieval over the in-memory VFS (vfs.grep + vfs.cat from @core/rag-vfs-engine).
 *
 * Vector search finds passages by meaning but often misses exact tokens: plan names,
 * prices, error codes, SKUs, people. This finds lines containing the question's distinctive
 * terms and returns them as exact line ranges, which are merged with the vector hits.
 * It runs locally in a few milliseconds, so it adds no network latency.
 */

const STOPWORDS = new Set(
  (
    'a an the and or but if then else of to in on at by for with from into onto over under about ' +
    'as is are was were be been being am do does did done have has had having can could will would ' +
    'shall should may might must i me my we our you your he she it its they them their this that ' +
    'these those there here what which who whom whose when where why how not no yes so than too very ' +
    'just also any all some each more most much many such only own same other again ever please tell ' +
    'explain show give get got know want need like let make use using used define definition mean means ' +
    'meaning example examples kind type types way ways thing things'
  ).split(' ')
);

const MAX_KEYWORDS = 8;
const MAX_HITS = 4;
const WINDOW = 2; // lines of context on each side of a hit
const MAX_LINE_CHARS = 400;
const MAX_GREP_MATCHES = 2_000;

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Distinctive query terms, longest first. Numbers and codes are kept even when short. */
export function extractKeywords(query: string): string[] {
  const tokens = query.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}$%_.'-]*/gu) ?? [];
  const seen = new Set<string>();
  for (const raw of tokens) {
    const t = raw.replace(/[.'-]+$/, '');
    const hasDigit = /\p{N}/u.test(t);
    if (!t || seen.has(t) || STOPWORDS.has(t)) continue;
    if (t.length < 3 && !hasDigit) continue;
    seen.add(t);
  }
  return [...seen].sort((a, b) => b.length - a.length).slice(0, MAX_KEYWORDS);
}

/** Prefix match at a word start, so "refund" also finds "refunds" / "refunded". */
const keywordRegex = (k: string) => new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(k)}`, 'iu');

export function lexicalSearch(vfs: VirtualFileSystem, query: string): Excerpt[] {
  const keywords = extractKeywords(query);
  if (keywords.length === 0) return [];

  const any = new RegExp(keywords.map((k) => `(?<![\\p{L}\\p{N}])${escapeRegex(k)}`).join('|'), 'iu');
  let matches;
  try {
    matches = vfs.grep(any, { maxResults: MAX_GREP_MATCHES }).matches;
  } catch {
    return [];
  }
  if (matches.length === 0) return [];

  // Which keywords each matching line contains, and how common each keyword is.
  const perKeyword = keywords.map(keywordRegex);
  const df = new Map<string, number>();
  const lineKeywords = matches.map((m) => {
    const found = keywords.filter((_, i) => perKeyword[i].test(m.content));
    found.forEach((k) => df.set(k, (df.get(k) ?? 0) + 1));
    return found;
  });

  // Rare terms count more; a line needs two terms, or one rare/numeric term.
  const minTerms = Math.min(2, keywords.length);
  const scored = matches
    .map((m, i) => {
      const found = lineKeywords[i];
      const score = found.reduce((s, k) => s + 1 / Math.sqrt(df.get(k) ?? 1), 0);
      const distinctive = found.some((k) => /\p{N}/u.test(k) || (df.get(k) ?? 0) <= 3);
      return { m, score, ok: found.length >= minTerms || distinctive };
    })
    .filter((x) => x.ok)
    .sort((a, b) => b.score - a.score);

  const excerpts: Excerpt[] = [];
  for (const { m } of scored) {
    if (excerpts.length >= MAX_HITS) break;
    const file = m.file.replace(/^\/+/, '');
    // Skip hits already covered by an earlier window of the same file.
    if (excerpts.some((e) => e.fileName === file && m.line >= e.startLine && m.line <= e.endLine)) continue;
    const cat = vfs.cat(m.file, Math.max(1, m.line - WINDOW), m.line + WINDOW);
    if (!cat.content.trim()) continue;
    excerpts.push({
      fileName: file,
      startLine: cat.startLine,
      endLine: cat.startLine + cat.numberedLines.length - 1,
      text: cat.numberedLines.map((l) => l.text.slice(0, MAX_LINE_CHARS)).join('\n'),
    });
  }
  return excerpts;
}
