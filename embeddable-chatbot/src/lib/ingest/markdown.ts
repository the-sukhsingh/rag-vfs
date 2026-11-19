import { collapseBlankLines, rtrim, trimBlankEdges, wrapLongLine } from './lines';
import { stripDataUris } from './unicode';

/**
 * Markdown cleanup that never touches code. Fenced code keeps every character and every blank
 * line; everything else is tidied.
 */

interface Block {
  code: boolean;
  lines: string[];
}

const FENCE = /^\s{0,3}(```|~~~)/;

/** Splits into prose and fenced-code blocks. An unclosed fence runs to the end, like in a renderer. */
function splitFences(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let cur: Block = { code: false, lines: [] };
  let fence: string | null = null;

  for (const line of lines) {
    const m = FENCE.exec(line);
    if (fence === null && m) {
      if (cur.lines.length) blocks.push(cur);
      cur = { code: true, lines: [line] };
      fence = m[1];
    } else if (fence !== null && m && m[1] === fence) {
      cur.lines.push(line);
      blocks.push(cur);
      cur = { code: false, lines: [] };
      fence = null;
    } else {
      cur.lines.push(line);
    }
  }
  if (cur.lines.length) blocks.push(cur);
  return blocks;
}

/**
 * A plain paragraph line: not a heading, quote, list item, table row, HTML, reference
 * definition, rule or indented code. Only these are safe to break across lines.
 */
const NOT_PLAIN_PARAGRAPH =
  /^(?:\s{4,}|\t|#{1,6}\s|>|\s*[-*+]\s|\s*\d+[.)]\s|\||<|\[[^\]]+\]:|={3,}\s*$|-{3,}\s*$|[-*_]{3,}\s*$)/;

function tidyProse(lines: string[]): string[] {
  const text = stripDataUris(lines.join('\n'))
    // HTML comments are notes to the author (TODOs, hidden text), not documentation.
    .replace(/<!--[\s\S]*?-->/g, '');

  const out: string[] = [];
  for (const line of text.split('\n').map(rtrim)) {
    if (line.length > 0 && !NOT_PLAIN_PARAGRAPH.test(line)) out.push(...wrapLongLine(line));
    else out.push(line);
  }
  return out;
}

export function cleanMarkdown(text: string): string {
  const out: string[] = [];
  let prose: string[] = [];
  // Blank-line runs shrink to one, but only in prose: each prose stretch is collapsed on its own.
  const flush = () => {
    out.push(...collapseBlankLines(prose));
    prose = [];
  };

  for (const block of splitFences(text.split('\n'))) {
    if (block.code) {
      flush();
      out.push(...block.lines.map(rtrim));
    } else {
      prose.push(...tidyProse(block.lines));
    }
  }
  flush();
  return trimBlankEdges(out).join('\n');
}