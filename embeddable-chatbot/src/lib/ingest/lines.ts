/** Line-level helpers shared by the format cleaners. All of them work on "\n"-split text. */

export function rtrim(line: string): string {
  return line.replace(/[ \t]+$/, '');
}

/** At most `max` blank lines in a row. */
export function collapseBlankLines(lines: string[], max = 1): string[] {
  const out: string[] = [];
  let blanks = 0;
  for (const line of lines) {
    if (line.trim() === '') {
      blanks++;
      if (blanks <= max) out.push('');
    } else {
      blanks = 0;
      out.push(line);
    }
  }
  return out;
}

export function trimBlankEdges(lines: string[]): string[] {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') start++;
  while (end > start && lines[end - 1].trim() === '') end--;
  return lines.slice(start, end);
}

/**
 * Longest line kept as is. Embedding input is limited and the chunker works in lines, so a
 * handful of enormous lines (one-line paragraphs, minified text) would blow a chunk up. It is
 * also what a citation points at: a 2,000-character line is a poor citation.
 */
export const MAX_LINE_CHARS = 320;

/** Splits a long line at sentence ends, then at spaces. Short lines come back unchanged. */
export function wrapLongLine(line: string, max = MAX_LINE_CHARS): string[] {
  if (line.length <= max) return [line];

  const indent = /^\s*/.exec(line)?.[0] ?? '';
  const body = line.slice(indent.length);
  const sentences = body.split(/(?<=[.!?。！？]["'”’)\]]?)\s+(?=[\p{Lu}\p{N}"“'‘(\[])/u);

  const out: string[] = [];
  let cur = '';
  const flush = () => {
    if (cur) out.push(indent + cur);
    cur = '';
  };

  for (const sentence of sentences) {
    if (cur && cur.length + 1 + sentence.length <= max) {
      cur += ' ' + sentence;
      continue;
    }
    flush();
    if (sentence.length <= max) {
      cur = sentence;
      continue;
    }
    // One sentence longer than a line: break at the last space inside the limit.
    let rest = sentence;
    while (rest.length > max) {
      const cut = rest.lastIndexOf(' ', max);
      const at = cut > max * 0.5 ? cut : max;
      out.push(indent + rest.slice(0, at).trimEnd());
      rest = rest.slice(at).trimStart();
    }
    cur = rest;
  }
  flush();
  return out;
}
