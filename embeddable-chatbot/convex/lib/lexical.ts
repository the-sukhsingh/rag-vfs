/**
 * Plain keyword retrieval over raw document text, for documents that have no chunks yet
 * (still indexing, or indexing failed). It does not need embeddings, so a question can be
 * answered the moment a document is uploaded. Keep it import-free.
 */

const STOPWORDS = new Set(
  (
    'a an and are as at be by can could do does for from had has have how i if in into is it its me my of on or our ' +
    'should so than that the their them then there these they this to us was we were what when where which who whom ' +
    'why will with would you your about tell show give please explain describe'
  ).split(' ')
);

/** Distinctive words of a query: lower case, 3+ letters or digits, no filler words, longest first. */
export function queryTerms(query: string, max = 8): string[] {
  const words = query.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}_.-]*[\p{L}\p{N}]|[\p{L}\p{N}]/gu) ?? [];
  const terms = [...new Set(words.filter((w) => w.length >= 3 && !STOPWORDS.has(w)))];
  return terms.sort((a, b) => b.length - a.length).slice(0, max);
}

export interface LexicalHit {
  startLine: number;
  endLine: number;
  /** Lines startLine..endLine joined by "\n". */
  text: string;
  score: number;
}

const MAX_LINE_CHARS = 400;

/**
 * Ranks the document's lines by the query terms they contain (rare terms and numbers count
 * more) and returns the best few with a little context. Lines are split on /\r?\n/, the same
 * way chunking and verification number them, so the line numbers are citable.
 */
export function lexicalSearch(
  content: string,
  query: string,
  options: { maxHits?: number; context?: number } = {}
): LexicalHit[] {
  const terms = queryTerms(query);
  if (terms.length === 0) return [];
  const maxHits = options.maxHits ?? 3;
  const context = options.context ?? 2;

  const lines = content.split(/\r?\n/);
  const lowered = lines.map((l) => l.toLowerCase());

  // How many lines contain each term: rarer terms say more about where the answer is.
  const df = terms.map((t) => lowered.reduce((n, l) => n + (l.includes(t) ? 1 : 0), 0));
  const weight = terms.map((t, i) => (df[i] === 0 ? 0 : Math.log(1 + lines.length / df[i]) * (/\d/.test(t) ? 1.5 : 1)));

  const scored: Array<{ line: number; score: number }> = [];
  lowered.forEach((l, i) => {
    let score = 0;
    let matched = 0;
    terms.forEach((t, j) => {
      if (weight[j] > 0 && l.includes(t)) {
        score += weight[j];
        matched++;
      }
    });
    // Several different terms on one line beat one term repeated.
    if (matched > 1) score *= 1 + 0.35 * (matched - 1);
    if (score > 0) scored.push({ line: i + 1, score });
  });
  scored.sort((a, b) => b.score - a.score);

  const hits: LexicalHit[] = [];
  const taken: Array<[number, number]> = [];
  for (const { line, score } of scored) {
    if (hits.length >= maxHits) break;
    const start = Math.max(1, line - context);
    const end = Math.min(lines.length, line + context);
    if (taken.some(([s, e]) => start <= e && end >= s)) continue;
    taken.push([start, end]);
    hits.push({
      startLine: start,
      endLine: end,
      text: lines
        .slice(start - 1, end)
        .map((l) => (l.length > MAX_LINE_CHARS ? l.slice(0, MAX_LINE_CHARS) : l))
        .join('\n'),
      score,
    });
  }
  return hits;
}
