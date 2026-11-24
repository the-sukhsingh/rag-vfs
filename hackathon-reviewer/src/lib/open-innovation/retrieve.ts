/**
 * Claim-focused retrieval over a cloned repo.
 *
 * A fixed pack of the "top" files can miss the file that implements a claim,
 * which made correct claims look like they were not in the code. Instead, for
 * each claim we search the whole repo, rank files by how rare the matching
 * words are, and hand the model the matching windows with real line numbers.
 */

import { readRepoFile, type RepoIndex } from './repo';

export interface RepoTexts {
  /** path -> lines */
  files: Map<string, string[]>;
  /** path -> lowercase text, for searching */
  lower: Map<string, string>;
}

const MAX_CACHE_CHARS = 60_000_000;

/** Read every indexed file once so each claim can be searched without hitting the disk again. */
export async function loadTexts(submissionId: string, index: RepoIndex): Promise<RepoTexts> {
  const files = new Map<string, string[]>();
  const lower = new Map<string, string>();
  let total = 0;
  for (const f of index.files) {
    if (total > MAX_CACHE_CHARS) break;
    const text = await readRepoFile(submissionId, f.path);
    if (text == null) continue;
    total += text.length;
    files.set(f.path, text.split('\n'));
    lower.set(f.path, text.toLowerCase());
  }
  return { files, lower };
}

const STOP = new Set(
  (
    'the a an and or of to in on for with from by is are was were be been it its this that these those as at into over under can could ' +
    'will would should may might must has have had not no yes all any each every some more most other such only own same than too very ' +
    'user users app application project product feature features system using use uses used allow allows allowing lets let make makes ' +
    'support supports provide provides show shows shown display displays enable enables via their there then when where which while ' +
    'who whom what how about also just like get gets new one two based real time'
  ).split(' '),
);

function stems(word: string): string[] {
  const out = [word];
  const root = word.replace(/(ations?|ation|ments?|ings?|ing|ers?|ed|es|ly|s)$/, '');
  if (root.length >= 5 && root !== word) out.push(root);
  return out;
}

/** Searchable terms from a claim: identifiers and plain words, with light stemming. */
export function claimTerms(text: string): string[] {
  const out = new Set<string>();
  const tokens = text.split(/[^A-Za-z0-9_./:-]+/).filter(Boolean);
  for (const tok of tokens) {
    const clean = tok.replace(/^[./:-]+|[./:-]+$/g, '');
    if (clean.length < 3) continue;
    const lowTok = clean.toLowerCase();
    // Identifiers, routes and package names are strong terms as written
    if (/[._/-]/.test(clean) || /[a-z][A-Z]/.test(clean)) out.add(lowTok);
    const parts = clean.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9]+/).filter(Boolean);
    for (const p of parts) {
      const w = p.toLowerCase();
      if (w.length < 3 || STOP.has(w)) continue;
      for (const s of stems(w)) if (s.length >= 3) out.add(s);
    }
  }
  return Array.from(out).slice(0, 40);
}

function count(hay: string, needle: string, cap: number) {
  let n = 0;
  let at = hay.indexOf(needle);
  while (at !== -1 && n < cap) {
    n++;
    at = hay.indexOf(needle, at + needle.length);
  }
  return n;
}

const TESTISH = /(^|\/)(tests?|__tests__|spec|fixtures|mocks?|docs?|examples?)(\/|$)|\.(test|spec)\.\w+$/i;

export interface Retrieved {
  text: string;
  files: string[];
  terms: string[];
}

/**
 * The most relevant windows of the repo for a set of search terms. Files rank
 * by rare-term hits (a word found in few files counts more), with a bonus when
 * a term appears in the path. Each chosen file contributes the lines around its
 * best hits, numbered with their real line numbers.
 */
export function retrieve(texts: RepoTexts, rawTerms: string[], opts: { budget: number; maxFiles?: number }): Retrieved {
  const terms = Array.from(new Set(rawTerms.map((t) => t.toLowerCase().trim()).filter((t) => t.length >= 3)));
  const paths = Array.from(texts.lower.keys());
  const df = new Map<string, number>();
  for (const t of terms) {
    let n = 0;
    for (const p of paths) if (texts.lower.get(p)!.includes(t)) n++;
    df.set(t, n);
  }
  const weight = (t: string) => {
    const n = df.get(t) ?? 0;
    return n === 0 ? 0 : Math.log(1 + paths.length / n);
  };

  const ranked: { path: string; score: number }[] = [];
  for (const p of paths) {
    const hay = texts.lower.get(p)!;
    const pl = p.toLowerCase();
    let score = 0;
    for (const t of terms) {
      const w = weight(t);
      if (!w) continue;
      const c = count(hay, t, 6);
      if (c) score += w * (1 + Math.log2(c));
      if (pl.includes(t)) score += w * 3;
    }
    if (score > 0 && TESTISH.test(p)) score *= 0.5;
    if (score > 0) ranked.push({ path: p, score });
  }
  ranked.sort((a, b) => b.score - a.score);

  const maxFiles = opts.maxFiles ?? 8;
  const chosen = ranked.slice(0, maxFiles);
  const perFile = Math.floor(opts.budget / Math.max(1, chosen.length));
  let text = '';
  const used: string[] = [];

  for (const { path: p } of chosen) {
    const lines = texts.files.get(p)!;
    // Lines that mention terms, most distinct terms first
    const hits: { i: number; s: number }[] = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i].toLowerCase();
      let s = 0;
      for (const t of terms) if (l.includes(t)) s += weight(t) || 0;
      if (s > 0) hits.push({ i, s });
    }
    hits.sort((a, b) => b.s - a.s);

    const keep = new Set<number>();
    let size = 0;
    for (const h of hits) {
      if (size > perFile) break;
      for (let i = Math.max(0, h.i - 8); i <= Math.min(lines.length - 1, h.i + 12); i++) {
        if (!keep.has(i)) {
          keep.add(i);
          size += Math.min(lines[i].length, 200) + 6;
        }
      }
    }
    // Path matched but no line did (e.g. a file named for the feature): show its start
    if (keep.size === 0) for (let i = 0; i < Math.min(lines.length, 40); i++) keep.add(i);

    const order = Array.from(keep).sort((a, b) => a - b);
    let block = `=== ${p} (${lines.length} lines) ===\n`;
    let prev = -2;
    for (const i of order) {
      if (i !== prev + 1) block += '...\n';
      const l = lines[i];
      block += `${i + 1}| ${l.length > 220 ? `${l.slice(0, 220)}…` : l}\n`;
      prev = i;
    }
    block += '\n';
    if (text.length + block.length > opts.budget) break;
    text += block;
    used.push(p);
  }
  return { text, files: used, terms };
}

/** An overview of every file in the repo, so the model can say where else to look. */
export function repoMap(index: RepoIndex, maxChars = 8000): string {
  const sorted = [...index.files].sort((a, b) => a.path.split('/').length - b.path.split('/').length || a.path.localeCompare(b.path));
  let out = '';
  for (const f of sorted) {
    const row = `${f.path} (${f.lines})\n`;
    if (out.length + row.length > maxChars) return `${out}... and ${index.files.length - out.split('\n').length + 1} more files\n`;
    out += row;
  }
  return out;
}
