# Tasks: line-verified citations

> Status reflects the repository today. Items marked "added in submission prep" were done after the feature shipped.

- [x] 1. In-memory file system with `mount`, `cat`, `grep`, `resolvePath` (`vfs.ts`)
- [x] 2. Citation parser covering bracket forms and line-range separators (`extractCitations`)
- [x] 3. Term-based claim support with number checks (`text.ts`, `verifyCitation`)
- [x] 4. Auto-correction inside the file, then across files
- [x] 5. Answer badging (`verifyAndBadgeOutput`)
- [x] 6. Example test suites with real documents and CRLF input
- [x] 7. Property-based tests with `fast-check` (added in submission prep)
  - [x] 7.1 Parse round-trip and `1 <= start <= end`
  - [x] 7.2 Verbatim lines verify; unrelated claims and missing files never verify
  - [x] 7.3 Wrong range is corrected to lines that contain the claim
