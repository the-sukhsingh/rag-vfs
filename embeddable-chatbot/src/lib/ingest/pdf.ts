import { collapseBlankLines, rtrim, trimBlankEdges, wrapLongLine } from './lines';
import { sanitizeUnicode } from './unicode';

/**
 * Turns the per-page text of a PDF into something line-addressable.
 *
 * PDF extraction gives text in drawing order: every visual line is a line, paragraphs are not
 * marked, and each page carries its running header, footer and page number. Left as is, a
 * sentence is cut into 60-character fragments (keyword search never matches a phrase that
 * crosses a break, and a citation points at half a sentence) and the footer of every page is
 * indexed as if it were content.
 *
 * Steps: clean characters, drop running headers/footers and page numbers, undo hyphenation,
 * rebuild paragraphs from the line breaks, cap line length at sentence boundaries.
 */

export interface CleanResult {
  text: string;
  /** Things worth telling the user, such as text that looks garbled. */
  warnings: string[];
}

interface PdfLine {
  text: string;
  page: number;
}

// --- Running headers, footers, page numbers --------------------------------------------------

/** How many lines at the top and bottom of a page can be a header or footer. */
const TOP_ZONE = 2;
const BOTTOM_ZONE = 3;

function exactKey(line: string): string {
  return line.toLowerCase().replace(/\s+/g, ' ').trim();
}

/** The same line with its numbers masked, so "Report - page 3" and "Report - page 4" match. */
function maskedKey(line: string): string {
  return exactKey(line).replace(/\d+/g, '#');
}

/**
 * Only a line that is evidently a page counter may match on its masked form ("page 3", "3 of 10",
 * "2/5"). Anything else must repeat exactly: masking every number would also match body lines
 * that differ by a figure, such as a subtotal at the foot of each page, and delete real content.
 */
const PAGE_COUNTER = /\bpage\s*#|#\s*(?:\/|of)\s*#/;

const PAGE_NUMBER_ONLY =
  /^(?:page\s*)?[-–—·•\s]*(?:\d{1,4}|[ivxlc]{1,6})[-–—·•\s]*(?:(?:of|\/)\s*\d{1,4})?[-–—·•\s]*$/i;

/** Indexes of the lines that could be a header (top) or footer (bottom) on a page of `n` lines. */
function headerFooterZone(n: number): Set<number> {
  const zone = new Set<number>();
  for (let i = 0; i < Math.min(TOP_ZONE, n); i++) zone.add(i);
  for (let i = Math.max(0, n - BOTTOM_ZONE); i < n; i++) zone.add(i);
  return zone;
}

function removeRunningLines(pages: string[][]): string[][] {
  if (pages.length < 2) return pages;

  // A line is boilerplate when it shows up in the header/footer zone of at least half the
  // pages (and at least three), so a one-off line is never dropped.
  const keysOf = (line: string) => {
    const masked = maskedKey(line);
    return PAGE_COUNTER.test(masked) ? [exactKey(line), masked] : [exactKey(line)];
  };
  const seen = new Map<string, Set<number>>();
  pages.forEach((lines, p) => {
    for (const i of headerFooterZone(lines.length)) {
      for (const key of keysOf(lines[i])) {
        if (!key) continue;
        if (!seen.has(key)) seen.set(key, new Set());
        seen.get(key)!.add(p);
      }
    }
  });
  const minPages = Math.max(3, Math.ceil(pages.length / 2));
  const boilerplate = new Set([...seen].filter(([, set]) => set.size >= minPages).map(([key]) => key));

  return pages.map((lines) => {
    const zone = headerFooterZone(lines.length);
    return lines.filter((line, i) => {
      if (!zone.has(i)) return true;
      if (PAGE_NUMBER_ONLY.test(line.trim())) return false;
      return !keysOf(line).some((key) => boilerplate.has(key));
    });
  });
}
// --- Paragraph reconstruction ------------------------------------------------------------------

const ENDS_SENTENCE = /[.!?:;。！？]["'”’)\]]*$/;
const STARTS_LOWER = /^\p{Ll}/u;
/** "•", "-", "1.", "2)", "a)" at the start of a line. */
const LIST_MARKER = /^(?:[•▪◦■□●○\-*–—]|\d{1,3}[.)]|[a-z][.)])\s/;
/** A line that is near full width wraps onto the next one; shorter ones end a paragraph. */
const FULL_WIDTH_RATIO = 0.6;

/** Typical width of a text line: the 90th percentile, so short headings do not drag it down. */
function typicalWidth(lines: PdfLine[]): number {
  const lengths = lines.map((l) => l.text.length).sort((a, b) => a - b);
  if (lengths.length === 0) return 0;
  return lengths[Math.min(lengths.length - 1, Math.floor(lengths.length * 0.9))];
}

function joinLines(lines: PdfLine[]): PdfLine[] {
  if (lines.length === 0) return [];
  const width = typicalWidth(lines);
  // Mostly short lines are not running prose (a form, a table, a slide deck): leave them be.
  const reflow = width >= 40;

  const out: PdfLine[] = [];
  let cur = { ...lines[0] };

  for (let i = 1; i < lines.length; i++) {
    const next = lines[i];

    // "inter-" + "national": a hyphen after letters at the end of a line, then a lowercase word.
    if (reflow && /\p{L}{2}-$/u.test(cur.text) && STARTS_LOWER.test(next.text)) {
      cur = { text: cur.text.slice(0, -1) + next.text, page: next.page };
      continue;
    }

    const continues =
      reflow &&
      cur.text.length >= width * FULL_WIDTH_RATIO &&
      !ENDS_SENTENCE.test(cur.text) &&
      STARTS_LOWER.test(next.text) &&
      !LIST_MARKER.test(next.text);

    if (continues) {
      cur = { text: cur.text + ' ' + next.text, page: next.page };
    } else {
      out.push(cur);
      cur = { ...next };
    }
  }
  out.push(cur);
  return out;
}

// --- Entry point --------------------------------------------------------------------------------

/** Lines of a PDF page: extraction noise removed, nothing else judged yet. */
function pageLines(page: string): string[] {
  return sanitizeUnicode(page)
    // Private-use glyphs are font-specific bullets: a bullet at the start of a line, nothing elsewhere.
    .replace(/^[\uE000-\uF8FF]+\s*/gm, '• ')
    .replace(/[\uE000-\uF8FF]/g, '')
    // Table-of-contents leaders ("Intro ........ 3").
    .replace(/(?:\s*\.){4,}/g, ' … ')
    // Runs of spaces from column gaps.
    .replace(/[ \t]{2,}/g, ' ')
    .split('\n')
    .map(rtrim)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function cleanPdfPages(rawPages: string[]): CleanResult {
  const warnings: string[] = [];
  const pages = removeRunningLines(rawPages.map(pageLines));

  const flat: PdfLine[] = pages.flatMap((lines, page) => lines.map((text) => ({ text, page })));
  const paragraphs = joinLines(flat);

  // A blank line where a page ended without its paragraph continuing keeps page boundaries visible.
  const lines: string[] = [];
  paragraphs.forEach((p, i) => {
    lines.push(...wrapLongLine(p.text));
    const next = paragraphs[i + 1];
    if (next && next.page !== p.page) lines.push('');
  });

  const text = trimBlankEdges(collapseBlankLines(lines)).join('\n');

  const visible = text.replace(/\s/g, '');
  if (visible.length > 0) {
    const letters = (text.match(/\p{L}/gu) ?? []).length;
    if (visible.length >= 50 && letters / visible.length < 0.5) {
      warnings.push('Most of the extracted text is not letters. The PDF may use an unusual font or be partly scanned.');
    }
  }
  return { text, warnings };
}
