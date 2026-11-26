# Requirements: line-verified citations

> Provenance: written during submission prep, from the shipped code in `rag-vfs-core/src/verification.ts` and its tests. It documents existing behavior. It was not the plan the feature was built from.

## Introduction
An answer from a model must carry citations that a reader can check. The harness reads each citation, compares the cited lines with the claim it supports, and either confirms it, corrects it, or flags it.

## Requirements

### 1. Parse citations
**User story:** As a developer, I want citations in free text turned into structured references, so that each one can be checked.
1. WHEN text contains `[file:10-25]`, `[file#L10-L25]`, `[file, lines 10-25]` or `[FILE: file | LINES: 10-25]` THEN the harness SHALL return the file path, start line and end line.
2. WHEN a range is reversed or starts below 1 THEN the harness SHALL normalize it so that `1 <= start <= end`.
3. WHEN a citation has no line range THEN it SHALL be accepted only if the file has a document or code extension, or names a mounted file.

### 2. Verify against the real file
**User story:** As a reader, I want a citation marked verified only when the cited lines support the claim.
1. WHEN the cited lines contain enough of the claim's content terms and all of its numbers THEN the state SHALL be `verified`.
2. WHEN the claim is a code snippet THEN it SHALL be matched against the file text instead of by terms.
3. WHEN the cited file is not mounted and no other file supports the claim THEN the state SHALL be `file_not_found`.
4. WHEN no lines support the claim anywhere THEN the state SHALL be `hallucinated`, and the harness SHALL NOT report it as verified.

### 3. Auto-correct
**User story:** As a reader, I want a wrong line range fixed when the right lines exist.
1. WHEN the cited lines do not support the claim but other lines in the same file do THEN the state SHALL be `auto_corrected` with `correctedLines` covering the supporting lines.
2. WHEN only another file supports the claim THEN `correctedFilePath` SHALL name it.
3. WHERE auto-correction is disabled THEN the harness SHALL report the problem without changing the citation.

### 4. Property-based checks
1. The parse round-trip, the `start <= end` invariant, and "unrelated claims and missing files never verify" SHALL be covered by `fast-check` properties in `properties.test.ts`.
