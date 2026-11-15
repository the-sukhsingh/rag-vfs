import { extractText, getDocumentProxy } from 'unpdf';

export function isPdf(file: { name?: string; type?: string }): boolean {
  return file.type === 'application/pdf' || !!file.name?.toLowerCase().endsWith('.pdf');
}

/**
 * Extract plain text from a PDF. Pages are separated by a blank line so the
 * line-based chunker in the indexer keeps page boundaries visible.
 */
export async function extractPdfText(data: ArrayBuffer | Uint8Array): Promise<string> {
  // Always hand pdf.js a plain Uint8Array: it rejects Node Buffers (a Uint8Array subclass).
  const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : Uint8Array.from(data);
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: false });
  const pages = Array.isArray(text) ? text : [text];
  return pages
    .map((p) => p.trim())
    .filter(Boolean)
    .join('\n\n');
}
