/**
 * Verification & Auto-Correction Harness
 * Anti-hallucination guardrail cross-referencing agent-claimed citations against mounted VFS
 *
 * A citation is verified when the cited lines actually support the claim it is attached to:
 * enough of the claim's content terms (stemmed, accent-folded) appear in those lines, and
 * the claim's numbers do too. When they don't, the harness looks for supporting lines in
 * the cited file, then in other files, and corrects the citation; otherwise it is flagged.
 * Claims attached to a code block are checked against the snippet text instead.
 */

import { VirtualFileSystem } from './vfs.js';
import type {
  Citation,
  CitationVerification,
  VerificationOptions,
  VerificationReport,
  VirtualFile,
} from './types.js';
import { contentTerms, getLineIndex, isNumberToken } from './text.js';

const DEFAULTS: Required<VerificationOptions> = {
  minSupport: 0.34,
  tolerance: 2,
  autoCorrect: true,
  searchOtherFiles: true,
};

/** Extensions accepted for citations without a line range, e.g. [policy.pdf]. */
const DOC_EXTENSIONS = new Set(
  (
    'pdf md mdx markdown txt text rst adoc doc docx odt rtf html htm xml csv tsv json jsonl yaml yml toml ini ' +
    'log ts tsx js jsx mjs cjs py rb go rs java kt kts swift c h cc cpp hpp cs php sql sh bash ps1 vue svelte'
  ).split(' ')
);

const DASH = '[-\\u2010-\\u2015\\u2212]';
/**
 * Citation forms, with [] or 【】 brackets:
 *   [src/index.ts:10-25]  [src/index.ts#L10-L25]  [index.ts:10]  [index.ts, lines 10-25]
 *   [FILE: src/index.ts | LINES: 10-25]  [VERIFIED: src/index.ts#L10-L25]
 *   [VERIFIED (Auto-Corrected): ...]  [Refund Policy (2024).pdf:3-4]  [policy.pdf]
 */
const CITATION_REGEX = new RegExp(
  '[\\[\\u3010]\\s*' +
    '(?:(?:FILE|SOURCE|VERIFIED(?:\\s*\\(Auto-Corrected\\))?|AUTO-CORRECTED)\\s*:\\s*)?' +
    '([^\\[\\]\\u3010\\u3011\\n|#:]{1,200}?\\.[A-Za-z0-9]{1,10})' +
    '(?:' +
    `\\s*(?:[:#]|,\\s*(?:lines?|L)\\.?)\\s*L?(\\d+)(?:\\s*${DASH}\\s*L?(\\d+))?` +
    `|\\s*\\|\\s*LINES?\\s*:\\s*(\\d+)\\s*${DASH}\\s*(\\d+)` +
    ')?' +
    '\\s*[\\]\\u3011]',
  'gi'
);

/** Sentence ends: newline, or . ! ? (and CJK equivalents) not inside a number like 0.25. */
function isBoundary(text: string, i: number): boolean {
  const ch = text[i];
  if (ch === '\n' || ch === '。' || ch === '！' || ch === '？') return true;
  if (ch !== '.' && ch !== '!' && ch !== '?') return false;
  const next = text[i + 1];
  return next === undefined || /\s/.test(next);
}

export class VerificationHarness {
  /**
   * Parses all citations embedded in text. Without a VFS, a citation that has no line range
   * must use a document/code extension; with one, it may also name any mounted file.
   */
  public static extractCitations(text: string, vfs?: VirtualFileSystem): Citation[] {
    const citations: Citation[] = [];
    for (const match of text.matchAll(CITATION_REGEX)) {
      const filePath = match[1].trim().replace(/^\.\//, '');
      if (!filePath) continue;
      const hasLineRange = Boolean(match[2] || match[4]);
      if (!hasLineRange) {
        const ext = filePath.split('.').pop()!.toLowerCase();
        if (!DOC_EXTENSIONS.has(ext) && !vfs?.resolvePath(filePath)) continue;
      }

      let startLine = 1;
      let endLine = 1;
      if (match[2]) {
        startLine = parseInt(match[2], 10);
        endLine = match[3] ? parseInt(match[3], 10) : startLine;
      } else if (match[4]) {
        startLine = parseInt(match[4], 10);
        endLine = parseInt(match[5], 10);
      }
      if (startLine < 1) startLine = 1;
      if (endLine < startLine) [startLine, endLine] = [Math.max(1, endLine), startLine];

      citations.push({ raw: match[0], filePath, startLine, endLine, hasLineRange, index: match.index });
    }
    return citations;
  }

  /**
   * Verifies a citation against the VirtualFileSystem. `claimedSnippet` (code the answer
   * quotes) is matched textually; otherwise `claim` (the sentence the citation supports) is
   * matched by content terms. With neither, a non-empty cited range counts as verified.
   */
  public static verifyCitation(
    citation: Citation,
    vfs: VirtualFileSystem,
    claimedSnippet?: string,
    claim?: string,
    options: VerificationOptions = {}
  ): CitationVerification {
    const opts = { ...DEFAULTS, ...options };
    const original = { start: citation.startLine, end: citation.endLine };
    const file = vfs.getFile(citation.filePath);
    const terms = claim ? contentTerms(claim) : [];

    if (!file) {
      // The model may have mangled the file name; find the claim elsewhere.
      if (!claimedSnippet && terms.length > 0 && opts.searchOtherFiles) {
        const found = this.findSupport(vfs.getAllFiles(), terms, citation, opts);
        if (found) return this.corrected(citation, vfs, found, claim);
      }
      return {
        citation,
        state: 'file_not_found',
        originalLines: original,
        reason: `File '${citation.filePath}' does not exist in workspace`,
        confidence: 0,
        claim,
      };
    }

    const total = file.lines.length;
    const inRange = citation.startLine <= total;
    const cited = inRange
      ? vfs.cat(file.path, citation.startLine, citation.endLine)
      : { content: '', startLine: citation.startLine, endLine: citation.endLine };

    // Code snippets: textual match in the cited range, else locate the snippet in the file.
    if (claimedSnippet && claimedSnippet.trim()) {
      const squash = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
      const claimText = squash(claimedSnippet);
      const actual = squash(cited.content);
      if (actual && (actual.includes(claimText) || claimText.includes(actual))) {
        return { citation, state: 'verified', originalLines: original, actualContent: cited.content, confidence: 1, claim };
      }
      const firstLine = claimedSnippet.split('\n').map((l) => l.trim()).find(Boolean);
      const at = firstLine ? file.lines.findIndex((l) => l.trim() === firstLine) : -1;
      if (at >= 0) {
        const span = Math.max(1, citation.endLine - citation.startLine + 1);
        const start = at + 1;
        const end = Math.min(total, start + span - 1);
        return {
          citation,
          state: 'auto_corrected',
          originalLines: original,
          correctedLines: { start, end },
          actualContent: vfs.cat(file.path, start, end).content,
          reason: `Line numbers adjusted from L${citation.startLine}-L${citation.endLine} to L${start}-L${end} via VFS search`,
          confidence: 0.95,
          claim,
        };
      }
      return this.unsupported(citation, original, claim, 'Claimed code snippet does not match file contents');
    }

    // Nothing checkable in the claim: the range only has to exist and have content.
    if (terms.length === 0) {
      if (cited.content.trim()) {
        return { citation, state: 'verified', originalLines: original, actualContent: cited.content, confidence: 0.9, claim };
      }
      return this.unsupported(citation, original, claim, 'Cited lines are empty or out of range');
    }

    // Cited lines, with a little tolerance for off-by-a-line citations.
    if (inRange && citation.hasLineRange !== false) {
      const s = this.support(file, terms, citation.startLine - opts.tolerance, citation.endLine + opts.tolerance);
      if (s.ok(opts.minSupport)) {
        return {
          citation,
          state: 'verified',
          originalLines: original,
          actualContent: cited.content,
          confidence: Math.min(1, 0.5 + s.value / 2),
          support: s.value,
          claim,
        };
      }
    }

    if (opts.autoCorrect) {
      const sameFile = this.findSupport([file], terms, citation, opts);
      if (sameFile) return this.corrected(citation, vfs, sameFile, claim);
      if (opts.searchOtherFiles) {
        const others = vfs.getAllFiles().filter((f) => f !== file);
        const elsewhere = this.findSupport(others, terms, citation, opts);
        if (elsewhere) return this.corrected(citation, vfs, elsewhere, claim);
      }
    }

    return this.unsupported(citation, original, claim, 'Cited lines do not support this claim');
  }

  /**
   * Verifies all citations in markdown text, auto-corrects misaligned ones, badges each
   * citation, and computes an anti-hallucination score (share of citations verified).
   */
  public static verifyAndBadgeOutput(
    markdownText: string,
    vfs: VirtualFileSystem,
    options: VerificationOptions = {}
  ): VerificationReport {
    const citations = this.extractCitations(markdownText, vfs);
    const verifications: CitationVerification[] = [];
    let verifiedCount = 0;
    let autoCorrectedCount = 0;
    let hallucinatedCount = 0;

    // Citations blanked out, so claims and sentence boundaries ignore them (same offsets).
    let masked = markdownText;
    for (const c of citations) {
      masked = masked.slice(0, c.index!) + ' '.repeat(c.raw.length) + masked.slice(c.index! + c.raw.length);
    }

    const badges: string[] = [];
    citations.forEach((citation, i) => {
      const after = markdownText.slice(citation.index! + citation.raw.length);
      const snippetMatch = after.match(/^[:\s-]*\n*```(?:[a-zA-Z0-9_-]+)?\n([\s\S]*?)```/);
      const claimedSnippet = snippetMatch ? snippetMatch[1] : undefined;
      const claim = claimedSnippet ? undefined : this.claimFor(masked, citations, i);

      const v = this.verifyCitation(citation, vfs, claimedSnippet, claim, options);
      verifications.push(v);

      const shownPath = v.correctedFilePath ?? citation.filePath;
      if (v.state === 'verified') {
        verifiedCount++;
        badges.push(`[VERIFIED: ${shownPath}#L${citation.startLine}-L${citation.endLine}]`);
      } else if (v.state === 'auto_corrected') {
        autoCorrectedCount++;
        const c = v.correctedLines!;
        badges.push(`[VERIFIED (Auto-Corrected): ${shownPath}#L${c.start}-L${c.end}]`);
      } else {
        hallucinatedCount++;
        badges.push(`[UNVERIFIED: ${citation.filePath} - ${v.reason || 'Not in codebase'}]`);
      }
    });

    // Replace by position, back to front, so offsets stay valid and "$" in names is literal.
    let badgedText = markdownText;
    for (let i = citations.length - 1; i >= 0; i--) {
      const c = citations[i];
      badgedText = badgedText.slice(0, c.index!) + badges[i] + badgedText.slice(c.index! + c.raw.length);
    }

    const total = citations.length;
    return {
      originalText: markdownText,
      badgedText,
      citations: verifications,
      totalCitations: total,
      verifiedCount,
      autoCorrectedCount,
      hallucinatedCount,
      score: total === 0 ? 100 : Math.round(((verifiedCount + autoCorrectedCount) / total) * 100),
      allVerified: hallucinatedCount === 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Claims
  // ---------------------------------------------------------------------------

  /**
   * The text a citation vouches for: its sentence, or the part since the previous citation
   * in that sentence. A citation placed after the sentence ("... cards. [x.md:3]") or with
   * no wording of its own falls back to the whole/previous sentence.
   */
  private static claimFor(masked: string, citations: Citation[], i: number): string {
    const c = citations[i];
    const at = c.index!;
    const end = at + c.raw.length;

    let sentenceStart = 0;
    for (let p = at - 1; p >= 0; p--) {
      if (isBoundary(masked, p)) {
        sentenceStart = p + 1;
        break;
      }
    }
    let sentenceEnd = masked.length;
    for (let p = end; p < masked.length; p++) {
      if (isBoundary(masked, p)) {
        sentenceEnd = p;
        break;
      }
    }

    const prev = citations[i - 1];
    const next = citations[i + 1];
    const prevEnd = prev && prev.index! + prev.raw.length > sentenceStart ? prev.index! + prev.raw.length : sentenceStart;
    const tailEnd = next && next.index! < sentenceEnd ? sentenceStart : sentenceEnd; // tail only for the last citation
    const own = masked.slice(prevEnd, at) + (tailEnd > end ? masked.slice(end, tailEnd) : '');
    if (contentTerms(own).length >= 2) return clean(own);

    const sentence = masked.slice(sentenceStart, sentenceEnd);
    if (contentTerms(sentence).length >= 2) return clean(sentence);

    // Citation right after a sentence end: use the previous sentence.
    let prevStart = 0;
    for (let p = sentenceStart - 2; p >= 0; p--) {
      if (isBoundary(masked, p)) {
        prevStart = p + 1;
        break;
      }
    }
    return clean(masked.slice(prevStart, sentenceEnd));
  }

  // ---------------------------------------------------------------------------
  // Support scoring
  // ---------------------------------------------------------------------------

  /** Weighted share of claim terms present in lines start..end; numbers weigh double and must mostly match. */
  private static support(file: VirtualFile, terms: string[], start: number, end: number) {
    const idx = getLineIndex(file);
    const from = Math.max(1, start);
    const to = Math.min(file.lines.length, end);
    const present = new Set<string>();
    for (let n = from; n <= to; n++) {
      for (const t of terms) if (idx.lineTokens[n - 1].has(t)) present.add(t);
    }
    let got = 0;
    let all = 0;
    let nums = 0;
    let numsFound = 0;
    for (const t of terms) {
      const w = isNumberToken(t) ? 2 : 1;
      all += w;
      if (present.has(t)) got += w;
      if (isNumberToken(t)) {
        nums++;
        if (present.has(t)) numsFound++;
      }
    }
    const value = all > 0 ? got / all : 0;
    // A claim's figures (prices, limits, dates) are what matters most: at least half must appear.
    const numbersOk = nums === 0 || numsFound * 2 >= nums;
    return { value, present, ok: (min: number) => numbersOk && value >= min };
  }

  /** Best supporting window for the claim across `files`, tightened to the lines that matter. */
  private static findSupport(
    files: VirtualFile[],
    terms: string[],
    citation: Citation,
    opts: Required<VerificationOptions>
  ): { file: VirtualFile; start: number; end: number; support: number } | null {
    const span = citation.hasLineRange === false ? 5 : Math.min(15, Math.max(3, citation.endLine - citation.startLine + 1));
    let best: { file: VirtualFile; start: number; end: number; support: number; distance: number } | null = null;

    for (const file of files) {
      const idx = getLineIndex(file);
      // Lines holding claim terms, most terms first; windows are centred on them.
      const hits = new Map<number, number>();
      for (const t of terms) for (const n of idx.postings.get(t) ?? []) hits.set(n, (hits.get(n) ?? 0) + 1);
      const centres = [...hits.entries()].sort((a, b) => b[1] - a[1]).slice(0, 200).map(([n]) => n);

      for (const centre of centres) {
        const start = Math.max(1, centre - Math.floor((span - 1) / 2));
        const end = Math.min(file.lines.length, start + span - 1);
        const s = this.support(file, terms, start, end);
        if (!s.ok(opts.minSupport)) continue;
        const distance = Math.abs(start - citation.startLine);
        if (!best || s.value > best.support || (s.value === best.support && distance < best.distance)) {
          // Trim edge lines that add no support, so the corrected citation is as tight as possible.
          let lo = start;
          let hi = end;
          while (lo < hi && this.support(file, terms, lo + 1, hi).value >= s.value) lo++;
          while (hi > lo && this.support(file, terms, lo, hi - 1).value >= s.value) hi--;
          best = { file, start: lo, end: hi, support: s.value, distance };
        }
      }
    }
    return best;
  }

  private static corrected(
    citation: Citation,
    vfs: VirtualFileSystem,
    found: { file: VirtualFile; start: number; end: number; support: number },
    claim?: string
  ): CitationVerification {
    const sameFile = vfs.resolvePath(citation.filePath) === found.file.path;
    return {
      citation,
      state: 'auto_corrected',
      originalLines: { start: citation.startLine, end: citation.endLine },
      correctedLines: { start: found.start, end: found.end },
      correctedFilePath: sameFile ? undefined : found.file.path.replace(/^\/+/, ''),
      actualContent: vfs.cat(found.file.path, found.start, found.end).content,
      reason: sameFile
        ? `Line numbers adjusted from L${citation.startLine}-L${citation.endLine} to L${found.start}-L${found.end} via VFS search`
        : `Citation moved to ${found.file.path}#L${found.start}-L${found.end}, where the claim is supported`,
      confidence: Math.min(0.95, 0.5 + found.support / 2),
      support: found.support,
      claim,
    };
  }

  private static unsupported(
    citation: Citation,
    original: { start: number; end: number },
    claim: string | undefined,
    reason: string
  ): CitationVerification {
    return { citation, state: 'hallucinated', originalLines: original, reason, confidence: 0.1, claim };
  }
}

/** Claim text without markdown/list noise, so list numbers don't count as figures. */
function clean(text: string): string {
  return text
    .replace(/^\s*(?:[-*\u2022]|\d+[.)])\s+/gm, ' ')
    .replace(/[*_`>#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
