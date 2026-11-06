/**
 * Verification & Auto-Correction Harness
 * Anti-hallucination guardrail cross-referencing agent-claimed citations against mounted VFS
 */

import { VirtualFileSystem } from './vfs.ts';
import type {
  Citation,
  CitationVerification,
  VerificationReport,
  VerificationState,
} from './types.ts';

export class VerificationHarness {
  /**
   * Regex patterns for citations:
   * 1. [FILE: src/index.ts | LINES: 10-25]
   * 2. [src/index.ts:10-25]
   * 3. [src/index.ts#L10-L25]
   * 4. [VERIFIED: src/index.ts#L10-L25]
   */
  private static citationRegex =
    /\[(?:FILE:\s*|VERIFIED:\s*|AUTO-CORRECTED:\s*)?([a-zA-Z0-9_\-./]+\.[a-zA-Z0-9]+)(?:[:#]L?(\d+)(?:-L?(\d+))?|\s*\|\s*LINES:\s*(\d+)-(\d+))?\]/gi;

  /**
   * Parses all citations embedded in text
   */
  public static extractCitations(text: string): Citation[] {
    const citations: Citation[] = [];
    const matches = Array.from(text.matchAll(this.citationRegex));

    for (const match of matches) {
      const raw = match[0];
      const filePath = match[1];
      let startLine = 1;
      let endLine = 1;

      if (match[2]) {
        startLine = parseInt(match[2], 10);
        endLine = match[3] ? parseInt(match[3], 10) : startLine;
      } else if (match[4]) {
        startLine = parseInt(match[4], 10);
        endLine = parseInt(match[5], 10);
      }

      citations.push({
        raw,
        filePath,
        startLine,
        endLine,
      });
    }

    return citations;
  }

  /**
   * Verifies a citation against the VirtualFileSystem with two-pass auto-correction
   */
  public static verifyCitation(
    citation: Citation,
    vfs: VirtualFileSystem,
    claimedSnippet?: string
  ): CitationVerification {
    const normalizedPath = vfs.normalizePath(citation.filePath);

    // Check file existence
    if (!vfs.exists(normalizedPath)) {
      // Try searching for file basename if full path had leading prefix differences
      const baseName = normalizedPath.split('/').pop();
      const allFiles = vfs.getAllFiles();
      const candidate = allFiles.find(
        (f) => f.name.toLowerCase() === baseName?.toLowerCase()
      );

      if (!candidate) {
        return {
          citation,
          state: 'file_not_found',
          originalLines: { start: citation.startLine, end: citation.endLine },
          reason: `File '${citation.filePath}' does not exist in workspace`,
          confidence: 0,
        };
      }
    }

    // Pass 1: Direct verification
    try {
      const catResult = vfs.cat(normalizedPath, citation.startLine, citation.endLine);
      const actualContent = catResult.content;

      if (claimedSnippet && claimedSnippet.trim()) {
        const cleanClaim = claimedSnippet.replace(/\s+/g, ' ').trim().toLowerCase();
        const cleanActual = actualContent.replace(/\s+/g, ' ').trim().toLowerCase();

        // Exact or fuzzy substring match in claimed range
        if (
          cleanActual.length > 0 &&
          (cleanActual.includes(cleanClaim) || cleanClaim.includes(cleanActual))
        ) {
          return {
            citation,
            state: 'verified',
            originalLines: { start: citation.startLine, end: citation.endLine },
            actualContent,
            confidence: 1.0,
          };
        }
      } else if (catResult.content.trim().length > 0) {
        // Range exists and has content
        return {
          citation,
          state: 'verified',
          originalLines: { start: citation.startLine, end: citation.endLine },
          actualContent,
          confidence: 0.9,
        };
      }
    } catch {
      // Proceed to Pass 2 auto-correction
    }

    // Pass 2: Auto-correction via micro-VFS grep
    if (claimedSnippet && claimedSnippet.trim()) {
      // Pick distinctive keywords (identifiers/symbols >= 4 chars)
      const tokens = claimedSnippet
        .split(/\s+/)
        .map((t) => t.replace(/[^a-zA-Z0-9_$]/g, ''))
        .filter((t) => t.length >= 4);

      if (tokens.length > 0) {
        const primaryKeyword = tokens[0];
        try {
          const grepResult = vfs.grep(primaryKeyword, {
            path: normalizedPath,
            maxResults: 5,
          });

          if (grepResult.matches.length > 0) {
            const bestMatch = grepResult.matches[0];
            const claimedLineCount = Math.max(1, citation.endLine - citation.startLine + 1);
            const correctedStart = bestMatch.line;
            const correctedEnd = correctedStart + claimedLineCount - 1;

            const correctedCat = vfs.cat(normalizedPath, correctedStart, correctedEnd);

            return {
              citation,
              state: 'auto_corrected',
              originalLines: { start: citation.startLine, end: citation.endLine },
              correctedLines: { start: correctedStart, end: correctedEnd },
              actualContent: correctedCat.content,
              reason: `Line numbers adjusted from L${citation.startLine}-L${citation.endLine} to L${correctedStart}-L${correctedEnd} via VFS grep search`,
              confidence: 0.95,
            };
          }
        } catch {
          // Grep failed
        }
      }
    }

    // Snippet was not found in file -> Hallucinated citation
    return {
      citation,
      state: 'hallucinated',
      originalLines: { start: citation.startLine, end: citation.endLine },
      reason: `Claimed code snippet does not match file contents at ${citation.filePath}`,
      confidence: 0.1,
    };
  }

  /**
   * Verifies all citations in markdown text, performs two-pass auto-correction,
   * badges each citation, and computes an anti-hallucination score
   */
  public static verifyAndBadgeOutput(
    markdownText: string,
    vfs: VirtualFileSystem
  ): VerificationReport {
    const citations = this.extractCitations(markdownText);
    const verifications: CitationVerification[] = [];

    let badgedText = markdownText;
    let verifiedCount = 0;
    let autoCorrectedCount = 0;
    let hallucinatedCount = 0;

    for (const citation of citations) {
      // Check if there is an adjacent code block right after the citation
      const escapedRaw = citation.raw.replace(/[[\]]/g, '\\$&');
      const snippetRegex = new RegExp(
        escapedRaw + '[:\\s\\-]*\\n*```(?:[a-zA-Z0-9_-]+)?\\n([\\s\\S]*?)```',
        'i'
      );
      const snippetMatch = markdownText.match(snippetRegex);
      const claimedSnippet = snippetMatch ? snippetMatch[1] : undefined;

      const verification = this.verifyCitation(citation, vfs, claimedSnippet);
      verifications.push(verification);

      let replacementBadge = '';
      if (verification.state === 'verified') {
        verifiedCount++;
        replacementBadge = `[VERIFIED: ${citation.filePath}#L${citation.startLine}-L${citation.endLine}]`;
      } else if (verification.state === 'auto_corrected') {
        autoCorrectedCount++;
        const c = verification.correctedLines!;
        replacementBadge = `[VERIFIED (Auto-Corrected): ${citation.filePath}#L${c.start}-L${c.end}]`;
      } else {
        hallucinatedCount++;
        replacementBadge = `[UNVERIFIED: ${citation.filePath} - ${verification.reason || 'Not in codebase'}]`;
      }

      badgedText = badgedText.replace(citation.raw, replacementBadge);
    }

    const total = citations.length;
    const score =
      total === 0
        ? 100
        : Math.round(((verifiedCount + autoCorrectedCount) / total) * 100);

    return {
      originalText: markdownText,
      badgedText,
      citations: verifications,
      totalCitations: total,
      verifiedCount,
      autoCorrectedCount,
      hallucinatedCount,
      score,
      allVerified: hallucinatedCount === 0,
    };
  }
}
