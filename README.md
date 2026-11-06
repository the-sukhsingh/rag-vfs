# 💀 RAG-VFS Core: Hybrid Retrieval & Virtual File-System Agent Engine
**Track**: Skeleton Crew (Kiroween 2026)

---

## 1. Executive Summary

Standard Retrieval-Augmented Generation (RAG) struggles with structural context, multi-file code execution, and hallucinated citations. Conversely, pure Virtual File Systems (VFS) with terminal tools (`ls`, `cat`, `grep`) become token-expensive when scanning thousands of raw files sequentially.

**`RAG-VFS Core`** solves this by uniting **macro-level vector search** (RAG) with **micro-level file execution** (VFS). Vector embeddings quickly route queries to target files or subdirectories, while in-memory VFS tools (`ls`, `cat`, `grep`) allow the agent to inspect exact lines, verify code, and deliver 100% citation-backed answers with zero hallucinations.

---

## 2. Monorepo Structure

```
kiroween-2026/
├── rag-vfs-core/               # Shared Package: @core/rag-vfs-engine
│   ├── src/
│   │   ├── vfs.ts             # In-memory VFS (mount, ls, cat, grep, stat)
│   │   ├── embeddings.ts      # Hybrid 256d Subword Vectorizer + Gemini/Transformers
│   │   ├── vector-store.ts    # Code/Markdown-aware chunking & cosine routing
│   │   ├── verification.ts    # Two-Pass Auto-Correction Verification Harness
│   │   ├── agent-tools.ts     # Tool handlers for AI agents
│   │   └── __tests__/         # 100% passing automated test suite
├── hackathon-reviewer/         # Application 1: Autonomous Hackathon Reviewer
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx       # Verifiable Leaderboard
│   │   │   ├── evaluate/      # Live VFS tool execution stream & review runner
│   │   │   ├── project/[id]/  # Scorecards with clickable verified line proofs
│   │   │   └── rubrics/       # Deterministic rubric presets
│   │   └── lib/               # Reviewer engine & mock state database
├── embeddable-chatbot/         # Application 2: Managed Chatbot SaaS Platform
│   ├── public/widget.js       # Standalone 1-line vanilla JS embed snippet
│   └── src/
│       ├── app/
│       │   ├── page.tsx       # Multi-tenant SaaS dashboard & embed generator
│       │   ├── documents/     # Live Admin VFS Inspector (ls, cat, grep)
│       │   └── embed/         # Responsive iframe chat widget
│       └── lib/               # Tenant-isolated VFS workspaces
└── project_description.md     # Initial track specification
```

---

## 3. Core Engine Architecture (`@core/rag-vfs-engine`)

1. **Virtual Workspace Sandbox**: Mounts raw repositories, markdown specs, or enterprise documents into an isolated in-memory file system with zero disk I/O.
2. **Macro Vector Indexer (RAG Tier)**: Performs fast semantic routing across large document trees to locate relevant folders or files in milliseconds.
3. **Micro Terminal Tool Primitives (VFS Tier)**:
   * `ls(path, options)`: Explores directory structures and returns filtered file maps.
   * `grep(pattern, options)`: Runs ultra-fast regex line searches across file trees to locate exact keyword lines.
   * `cat(filepath, start_line, end_line)`: Inspects specific line ranges without flooding context windows.
   * `stat(path)`: Checks file existence, line counts, and metadata.
4. **Verification Harness**: Anti-hallucination guardrail that cross-references all agent-claimed line ranges and code snippets against the mounted VFS. Detects invalid line numbers, automatically re-runs micro-VFS tools to self-heal citations, and badges output with verified proof (`[VERIFIED: src/auth.ts#L10-L15]`).

---

## 4. Quick Start & Execution

### Prerequisites
* Node.js v20+ or v22+
* npm v10+

### Run Core Engine Unit Tests
```bash
npm run test:core
```
Output:
```
🧪 Starting RAG-VFS Core Test Suite...
🔹 Test 1: VirtualFileSystem (mount, ls, cat, grep, stat) -> PASSED
🔹 Test 2: VectorStore & Macro Semantic Routing -> PASSED
🔹 Test 3: Verification Harness & Two-Pass Auto-Correction -> PASSED
🔹 Test 4: Agent Tools Binding -> PASSED
🎉 ALL CORE ENGINE TESTS PASSED WITH 100% SUCCESS!
```

### Run Application 1: Hackathon Reviewer
```bash
npm run dev:reviewer
```
* Open [http://localhost:3000](http://localhost:3000)
* Features: Verifiable Leaderboard, Live Evaluation Runner, Clickable Line Proofs.

### Run Application 2: Embeddable Chatbot Platform
```bash
npm run dev:chatbot
```
* Open [http://localhost:3001](http://localhost:3001)
* Features: Multi-tenant SaaS dashboard, Live Admin VFS Inspector, 1-line script embed widget (`/widget.js`), and iframe widget (`/embed?workspaceId=acme-saas`).

---

## 5. Track Compliance

* **Skeleton Crew**: Contains the reusable core foundation package (`rag-vfs-core`) powering two distinct production applications (`hackathon-reviewer` and `embeddable-chatbot`).
* **Zero Hallucination Guarantee**: Every point awarded and every bot statement is backed by verifiable line ranges directly verified against the in-memory VFS.

