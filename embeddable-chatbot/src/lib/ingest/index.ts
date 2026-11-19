import { cleanMarkdown } from './markdown';
import { cleanPdfPages, type CleanResult } from './pdf';
import { collapseBlankLines, rtrim, trimBlankEdges, wrapLongLine } from './lines';
import { sanitizeUnicode, stripDataUris } from './unicode';

/**
 * Cleans a document's text once, before it is stored. The stored text is the single source of
 * truth: the chunker, the embeddings, the in-memory file system that verifies citations and
 * the line numbers shown to users all read it, so cleaning here keeps them consistent.
 */

export type DocumentKind = 'pdf' | 'markdown' | 'json' | 'csv' | 'text';

export type { CleanResult };
export { cleanPdfPages };

export function detectKind(name: string, mimeType?: string): DocumentKind {
  const n = name.toLowerCase();
  const mime = (mimeType ?? '').toLowerCase();
  if (n.endsWith('.pdf') || mime === 'application/pdf') return 'pdf';
  if (/\.(md|markdown|mdx)$/.test(n)) return 'markdown';
  if (n.endsWith('.json') || n.endsWith('.jsonl') || n.endsWith('.ndjson')) return 'json';
  if (/\.(csv|tsv)$/.test(n)) return 'csv';
  if (/\.(txt|text|log|rst)$/.test(n)) return 'text';
  // Unknown extension: trust the MIME type the client sent.
  if (mime.includes('markdown')) return 'markdown';
  if (mime.includes('json')) return 'json';
  if (mime.includes('csv')) return 'csv';
  return 'text';
}

/**
 * Minified JSON is one enormous line: nothing can be cited by line and a chunk is the whole
 * file. Pretty-print it. JSON that is already laid out is left exactly as written, and so is
 * anything that would not survive a parse/print round trip (very long integers lose digits).
 */
function cleanJson(text: string): string {
  const trimmed = text.trim();
  const lines = trimmed.split('\n');
  const looksMinified = lines.length <= 3 || trimmed.length / lines.length > 200;
  if (looksMinified && /^[[{]/.test(trimmed) && !/\d{16,}/.test(trimmed)) {
    try {
      return JSON.stringify(JSON.parse(trimmed), null, 2);
    } catch {
      // Not one JSON value (for example JSON Lines): keep the lines.
    }
  }
  return trimBlankEdges(lines.map(rtrim)).join('\n');
}

/** Rows are records: keep each on its own line and only remove padding and empty rows. */
function cleanCsv(text: string): string {
  return trimBlankEdges(collapseBlankLines(text.split('\n').map(rtrim), 0)).join('\n');
}

function cleanPlainText(text: string): string {
  const lines = stripDataUris(text)
    .split('\n')
    .map(rtrim)
    .flatMap((line) => wrapLongLine(line));
  return trimBlankEdges(collapseBlankLines(lines)).join('\n');
}

/** Cleans the text of any non-PDF document. PDFs go through `cleanPdfPages`, page by page. */
export function cleanDocumentText(raw: string, kind: DocumentKind): CleanResult {
  const text = sanitizeUnicode(raw);
  switch (kind) {
    case 'markdown':
      return { text: cleanMarkdown(text), warnings: [] };
    case 'json':
      return { text: cleanJson(text), warnings: [] };
    case 'csv':
      return { text: cleanCsv(text), warnings: [] };
    case 'pdf':
      // A PDF whose text arrives as one string (no page information): treat it as one page.
      return cleanPdfPages([text]);
    default:
      return { text: cleanPlainText(text), warnings: [] };
  }
}
