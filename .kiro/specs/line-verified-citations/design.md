# Design: line-verified citations

> Provenance: written during submission prep from the shipped code. It describes what exists.

## Components
- `VirtualFileSystem` (`vfs.ts`): in-memory files. `mount`, `getFile`, `cat(path, start, end)`, `grep`, `resolvePath`.
- `VerificationHarness` (`verification.ts`):
  - `extractCitations(text, vfs?)` parses citation forms with one regular expression (square or CJK brackets, `:`/`#L`/`, lines` separators, `FILE:`/`VERIFIED:` prefixes).
  - `verifyCitation(citation, vfs, claimedSnippet?, claim?, options)` returns a `CitationVerification`.
  - `verifyAndBadgeOutput` rewrites a full answer, badging each citation with its state.
- `text.ts`: `contentTerms` (stemmed, accent-folded), `isNumberToken`, line index helpers.

## Decision flow for one citation
1. File missing: search other files for the claim terms. Found: `auto_corrected` with `correctedFilePath`. Not found: `file_not_found`.
2. Snippet given: match text inside the range, else locate the snippet in the file.
3. Claim given: compute support = share of content terms present in the cited lines. Numbers in the claim must all be present. Support at or above `minSupport` (0.34) means `verified`.
4. Otherwise search the file, then other files, for supporting lines. Found: `auto_corrected` with `correctedLines`. Not found: `hallucinated`.

## Options (defaults)
`minSupport 0.34`, `tolerance 2` lines, `autoCorrect true`, `searchOtherFiles true`.

## Testing
- Example suites: `core.test.ts`, `grounding.test.ts` (real documents, CRLF files, mangled file names).
- Properties: `properties.test.ts` with fixed seed 20260125. Vocabularies are disjoint so a claim either matches its line or clearly does not.
