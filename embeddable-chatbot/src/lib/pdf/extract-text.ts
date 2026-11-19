import { extractText, getDocumentProxy } from 'unpdf';

export function isPdf(file: { name?: string; type?: string }): boolean {
  return file.type === 'application/pdf' || !!file.name?.toLowerCase().endsWith('.pdf');
}

/**
 * Extract the text of each page of a PDF, in order. Cleaning (headers, footers, paragraphs)
 * happens in src/lib/ingest, which needs the page boundaries.
 */
export async function extractPdfPages(data: ArrayBuffer | Uint8Array): Promise<string[]> {
  // Always hand pdf.js a plain Uint8Array: it rejects Node Buffers (a Uint8Array subclass).
  const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : Uint8Array.from(data);
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: false });
  return Array.isArray(text) ? text : [text];
}
