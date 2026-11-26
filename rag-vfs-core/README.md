# rag-vfs-core

Hybrid retrieval, in-memory virtual file system, and line-verified citation harness for grounded LLM applications.

## Features

- **VirtualFileSystem**: In-memory virtual filesystem supporting `mount`, `ls`, `cat`, `grep`, `stat`, and tolerant path resolution.
- **Keyword & Vector Search**: BM25/IDF-style keyword retrieval (`searchKeywords`) and semantic chunk indexing (`VectorStore`) with pluggable `EmbeddingProvider`s (`DeterministicLocalEmbeddingProvider`, `XenovaEmbeddingProvider`, `GeminiEmbeddingProvider`).
- **VerificationHarness**: Parses `[file:start-end]` citations, verifies claims against mounted lines, auto-corrects misaligned line ranges or re-attributes files, and flags unsupported claims.
- **Agent Tool Handlers**: Ready-to-bind tool handlers (`createAgentToolHandlers`) exposing `vfs_ls`, `vfs_cat`, `vfs_grep`, `vfs_stat`, `rag_search`, and `verify_report`.

## Usage

```ts
import {
  VirtualFileSystem,
  VectorStore,
  VerificationHarness,
  DeterministicLocalEmbeddingProvider,
} from 'rag-vfs-core';

const vfs = new VirtualFileSystem();
vfs.mount('/docs', {
  'policy.md': 'Pro plan costs $49/month.\nRefunds are available within 14 days.',
});

const store = new VectorStore(new DeterministicLocalEmbeddingProvider());
await store.indexVFS(vfs);
const hits = await store.search('monthly price');

const report = VerificationHarness.verifyAndBadgeOutput(
  'The Pro plan is $49/month [docs/policy.md:1-1].',
  vfs
);
console.log(report.allVerified, report.badgedText);
```

## License

MIT
