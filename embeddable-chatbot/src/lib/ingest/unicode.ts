/**
 * Character-level cleanup shared by every document format. It only removes or replaces
 * characters that are never meaningful in a document (and that break grep, embeddings or
 * display). It never changes the words themselves.
 */

const LIGATURES: Record<string, string> = {
  '\uFB00': 'ff',
  '\uFB01': 'fi',
  '\uFB02': 'fl',
  '\uFB03': 'ffi',
  '\uFB04': 'ffl',
  '\uFB05': 'st',
  '\uFB06': 'st',
};

export function sanitizeUnicode(input: string): string {
  let s = input;

  // Byte order mark.
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);

  // Every kind of line break becomes "\n": CRLF, lone CR, NEL, line/paragraph separators, and
  // the vertical tab Word uses for a soft line break. A form feed is a page break.
  s = s.replace(/\r\n?|[\u000B\u0085\u2028\u2029]/g, '\n').replace(/\f/g, '\n\n');

  // Control characters (NUL, backspace, escape, DEL, C1) other than tab and newline.
  s = s.replace(/[\u0000-\u0008\u000E-\u001F\u007F-\u009F]/g, '');

  // Characters that are invisible or only steer rendering: soft hyphen, zero-width space,
  // word joiner, directional marks and overrides (also used to disguise text), the byte order
  // mark in the middle of a file, and the replacement character left by a failed decode.
  // Zero-width (non-)joiners stay, since scripts and emoji sequences need them.
  s = s.replace(/[\u00AD\u180E\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF\uFFFD]/g, '');

  // Unicode "tag" characters render as nothing but can carry hidden instructions.
  s = s.replace(/[\u{E0000}-\u{E007F}]/gu, '');

  // Exotic spaces (no-break, en/em, thin, ideographic...) defeat keyword search: plain space.
  s = s.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ');

  // Typographic ligatures from PDF fonts: "ﬁnal" must be searchable as "final".
  s = s.replace(/[\uFB00-\uFB06]/g, (c) => LIGATURES[c] ?? c);

  // Hyphen and non-breaking hyphen are hyphens.
  s = s.replace(/[\u2010\u2011]/g, '-');

  return s.normalize('NFC');
}

/** Base64 data URIs (inline images, fonts) are megabytes of noise to a text index. */
export function stripDataUris(text: string): string {
  return text.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{80,}/gi, '[embedded data removed]');
}
