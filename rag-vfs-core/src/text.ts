/**
 * Text normalization shared by keyword search and citation verification.
 *
 * Both sides must tokenize identically, so a claim can be matched against source lines:
 * lowercase, accents folded, light English stemming, numbers normalized, and CJK text
 * (which has no spaces) split into character bigrams.
 */

import type { VirtualFile } from './types.js';

const STOPWORDS = new Set(
  (
    'a an the and or but if then else of to in on at by for with from into onto over under about ' +
    'as is are was were be been being am do does did done have has had having can could will would ' +
    'shall should may might must i me my we our us you your he him his she her it its they them their ' +
    'this that these those there here what which who whom whose when where why how not no yes so than ' +
    'too very just also any all some each more most much many such only own same other again ever ' +
    'please tell explain show give get got know want need like let make use using used define ' +
    'definition mean means meaning example examples kind type types way ways thing things per via ' +
    'etc eg ie vs based according'
  ).split(' ')
);

const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff]/;
const TOKEN = /\p{N}+(?:[.,]\p{N}+)*|[\p{L}\p{M}]+/gu;

/** Light, deterministic English stemming; applied to both claims and sources, so collisions are harmless. */
function stem(t: string): string {
  if (t.length > 5 && t.endsWith('ing')) return t.slice(0, -3);
  if (t.length > 4 && t.endsWith('ies')) return `${t.slice(0, -3)}y`;
  if (t.length > 4 && t.endsWith('ed')) return t.slice(0, -2);
  if (t.length > 4 && t.endsWith('es')) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

export const isNumberToken = (t: string) => /^\p{N}/u.test(t);

/** "1,000" -> "1000", "16.70" -> "16.7", "007" -> "7". */
function normalizeNumber(t: string): string {
  const plain = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, '') : t.replace(/,/g, '.');
  const n = Number(plain);
  return Number.isFinite(n) ? String(n) : plain;
}

/**
 * Normalized tokens of `text`, in order (with duplicates). Stopwords are kept unless
 * `dropStopwords` is set; single letters are always dropped.
 */
export function tokenize(text: string, dropStopwords = false): string[] {
  // NFKD folding is the slow part; plain ASCII (most lines) doesn't need it.
  const folded = (/^[\x00-\x7f]*$/.test(text) ? text : text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')).toLowerCase();
  const out: string[] = [];
  for (const raw of folded.match(TOKEN) ?? []) {
    if (isNumberToken(raw)) {
      out.push(normalizeNumber(raw));
      continue;
    }
    if (CJK.test(raw)) {
      // No word boundaries in CJK: overlapping bigrams match regardless of segmentation.
      if (raw.length === 1) out.push(raw);
      for (let i = 0; i + 2 <= raw.length; i++) out.push(raw.slice(i, i + 2));
      continue;
    }
    if (raw.length < 2) continue;
    if (dropStopwords && STOPWORDS.has(raw)) continue;
    out.push(stem(raw));
  }
  return out;
}

/** Distinct content terms (stopwords removed). */
export function contentTerms(text: string): string[] {
  return [...new Set(tokenize(text, true))];
}

/** Per-file token index, built once per file node and reused (file nodes are immutable). */
export interface LineIndex {
  /** Token sets per line, index 0 = line 1. */
  lineTokens: Array<Set<string>>;
  /** token -> ascending 1-based line numbers containing it. */
  postings: Map<string, number[]>;
}

const indexCache = new WeakMap<VirtualFile, LineIndex>();

export function getLineIndex(file: VirtualFile): LineIndex {
  let idx = indexCache.get(file);
  if (idx) return idx;
  const lineTokens: Array<Set<string>> = [];
  const postings = new Map<string, number[]>();
  file.lines.forEach((line, i) => {
    const set = new Set(tokenize(line));
    lineTokens.push(set);
    for (const t of set) {
      const list = postings.get(t);
      if (list) list.push(i + 1);
      else postings.set(t, [i + 1]);
    }
  });
  idx = { lineTokens, postings };
  indexCache.set(file, idx);
  return idx;
}
