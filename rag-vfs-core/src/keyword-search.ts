/**
 * Keyword retrieval over the VFS.
 *
 * Vector search finds passages by meaning but misses exact tokens (plan names, prices,
 * codes, people). This ranks lines by the query's distinctive terms, weighting rare terms
 * and numbers more (IDF over all lines), and returns each hit with surrounding context.
 * The per-file token index is cached, so a search is a few posting-list lookups.
 */

import type { VirtualFileSystem } from './vfs.js';
import type { KeywordHit, KeywordSearchOptions } from './types.js';
import { contentTerms, getLineIndex, isNumberToken } from './text.js';

const MAX_TERMS = 10;

export function searchKeywords(
  vfs: VirtualFileSystem,
  query: string,
  options: KeywordSearchOptions = {}
): KeywordHit[] {
  const maxResults = options.maxResults ?? 5;
  const contextLines = options.contextLines ?? 2;
  const maxLineChars = options.maxLineChars ?? 400;

  // Longer and numeric terms first: they are the distinctive ones.
  const terms = contentTerms(query)
    .sort((a, b) => Number(isNumberToken(b)) - Number(isNumberToken(a)) || b.length - a.length)
    .slice(0, MAX_TERMS);
  if (terms.length === 0 || maxResults <= 0) return [];

  const prefix = options.path ? vfs.normalizePath(options.path) : '/';
  const files = vfs
    .getAllFiles()
    .filter((f) => prefix === '/' || f.path === prefix || f.path.startsWith(`${prefix}/`));
  const indexes = files.map((f) => getLineIndex(f));

  // Document frequency of each term across all lines.
  let totalLines = 0;
  const df = new Map<string, number>();
  indexes.forEach((idx, i) => {
    totalLines += files[i].lines.length;
    for (const t of terms) {
      const n = idx.postings.get(t)?.length ?? 0;
      if (n > 0) df.set(t, (df.get(t) ?? 0) + n);
    }
  });
  if (df.size === 0) return [];

  // Terms on more than 20% of lines don't discriminate; drop them when rarer ones exist.
  const rare = terms.filter((t) => df.has(t) && df.get(t)! <= totalLines * 0.2);
  const active = rare.length > 0 ? rare : terms.filter((t) => df.has(t));

  const perFile = files.map((file, i) => {
    const lineTerms = new Map<number, string[]>();
    for (const t of active) {
      for (const n of indexes[i].postings.get(t) ?? []) {
        const list = lineTerms.get(n);
        if (list) list.push(t);
        else lineTerms.set(n, [t]);
      }
    }
    return { file, lineTerms };
  });

  const weight = (t: string) => {
    const idf = Math.log(1 + totalLines / (df.get(t) ?? 1));
    return isNumberToken(t) ? idf * 1.5 : idf;
  };
  // A line needs two query terms, or one distinctive term (a number or a rare word).
  const minTerms = Math.min(2, active.length);
  const isDistinctive = (t: string) => isNumberToken(t) || (df.get(t) ?? 0) <= 3;

  const candidates: Array<{ file: (typeof files)[number]; line: number; score: number; matched: string[] }> = [];
  for (const { file, lineTerms } of perFile) {
    for (const [line, matched] of lineTerms) {
      if (matched.length < minTerms && !matched.some(isDistinctive)) continue;
      candidates.push({ file, line, score: matched.reduce((s, t) => s + weight(t), 0), matched });
    }
  }
  candidates.sort((a, b) => b.score - a.score || a.line - b.line);

  const hits: KeywordHit[] = [];
  for (const c of candidates) {
    if (hits.length >= maxResults) break;
    // A hit already inside an earlier window adds nothing.
    if (hits.some((h) => h.file === c.file.path && c.line >= h.startLine && c.line <= h.endLine)) continue;
    const cat = vfs.cat(c.file.path, Math.max(1, c.line - contextLines), c.line + contextLines);
    const numberedLines = cat.numberedLines.map((l) => ({ line: l.line, text: l.text.slice(0, maxLineChars) }));
    hits.push({
      file: c.file.path,
      line: c.line,
      startLine: cat.startLine,
      endLine: cat.startLine + numberedLines.length - 1,
      content: numberedLines.map((l) => l.text).join('\n'),
      numberedLines,
      score: Math.round(c.score * 1000) / 1000,
      matchedTerms: c.matched,
    });
  }
  return hits;
}
