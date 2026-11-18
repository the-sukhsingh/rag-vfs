/**
 * Shared by the app server and Convex (keep import-free).
 *
 * The verification harness in @core/rag-vfs-engine recognizes citations like
 * [name.ext:10-20] only when the name is made of [A-Za-z0-9_-./] and has an extension.
 * Real uploads ("Refund Policy (2024).pdf", "notes", "Préstamo.md") often don't fit, so
 * every document gets a citation-safe alias: the model cites the alias, the VFS mounts the
 * alias, and the UI maps it back to the real name.
 */
export function citationName(fileName: string): string {
  const original = fileName.split(/[/\\]/).pop() || 'document';
  const extMatch = original.match(/\.([A-Za-z0-9]{1,10})$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'txt';
  const stem = (extMatch ? original.slice(0, -extMatch[0].length) : original)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // drop accents: é -> e
    .replace(/[^A-Za-z0-9_.-]+/g, '-')
    .replace(/-*\.-*/g, '.') // "Policy (2024).pdf" -> "Policy-2024.pdf", not "Policy-2024-.pdf"
    .replace(/-{2,}/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '');
  // Names with no Latin letters or digits (e.g. "日本語.txt") would all collapse to the same
  // stem, so they get a stable hash of the original name instead.
  const hasWord = /[A-Za-z0-9]{2,}/.test(stem);
  return `${hasWord ? stem : `document-${hashName(original)}`}.${ext}`;
}

/** FNV-1a, base36: short and deterministic on both server sides. */
function hashName(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export interface Excerpt {
  /** Citation-safe name (see citationName). */
  fileName: string;
  startLine: number;
  endLine: number;
  text: string;
}

/**
 * Merges overlapping or adjacent excerpts of the same file (retrieval chunks overlap, and
 * vector and keyword hits often land on the same lines), keeps them in retrieval order, and
 * stops at `maxChars` so the prompt stays bounded. Excerpt text must be the exact lines
 * startLine..endLine joined by "\n".
 */
export function mergeExcerpts(excerpts: Excerpt[], maxChars: number): Excerpt[] {
  type Block = { fileName: string; start: number; end: number; lines: Map<number, string>; rank: number };
  const blocks: Block[] = [];

  excerpts.forEach((ex, rank) => {
    const lines = ex.text.split('\n');
    const end = ex.startLine + lines.length - 1;
    let block = blocks.find(
      (b) => b.fileName === ex.fileName && ex.startLine <= b.end + 1 && end >= b.start - 1
    );
    if (!block) {
      block = { fileName: ex.fileName, start: ex.startLine, end, lines: new Map(), rank };
      blocks.push(block);
    }
    // Same line from two sources: keep the longer text (keyword hits cap very long lines).
    lines.forEach((text, i) => {
      const n = ex.startLine + i;
      const prev = block!.lines.get(n);
      if (prev === undefined || text.length > prev.length) block!.lines.set(n, text);
    });
    block.start = Math.min(block.start, ex.startLine);
    block.end = Math.max(block.end, end);

    // A grown block can now touch another block of the same file; fold them together.
    for (let j = blocks.length - 1; j >= 0; j--) {
      const other = blocks[j];
      if (other === block || other.fileName !== block.fileName) continue;
      if (other.start <= block.end + 1 && other.end >= block.start - 1) {
        other.lines.forEach((t, n) => {
          const prev = block!.lines.get(n);
          if (prev === undefined || t.length > prev.length) block!.lines.set(n, t);
        });
        block.start = Math.min(block.start, other.start);
        block.end = Math.max(block.end, other.end);
        block.rank = Math.min(block.rank, other.rank);
        blocks.splice(j, 1);
      }
    }
  });

  const out: Excerpt[] = [];
  let used = 0;
  for (const b of blocks.sort((a, z) => a.rank - z.rank)) {
    const lines: string[] = [];
    let end = b.start - 1;
    for (let n = b.start; n <= b.end; n++) {
      const line = b.lines.get(n) ?? '';
      if (used + line.length + 1 > maxChars) break;
      lines.push(line);
      used += line.length + 1;
      end = n;
    }
    if (lines.length > 0) out.push({ fileName: b.fileName, startLine: b.start, endLine: end, text: lines.join('\n') });
    if (used >= maxChars) break;
  }
  return out;
}

/**
 * Prompt rendering of excerpts. Each line carries its real line number (like vfs.cat's
 * numberedLines), so the model can cite exactly the lines it used, e.g. [file:12-14],
 * instead of a whole merged block.
 */
export function formatExcerpts(excerpts: Excerpt[]): string {
  return excerpts
    .map((e) => {
      const body = e.text
        .split('\n')
        .map((line, i) => `${e.startLine + i}| ${line}`)
        .join('\n');
      return `[${e.fileName}:${e.startLine}-${e.endLine}]\n${body}`;
    })
    .join('\n\n');
}
