# 💀 Skeleton Crew Project: Hybrid RAG + Virtual File System (VFS) Engine

## 1. Executive Summary

**Project Name**: `RAG-VFS Core` (Hybrid Retrieval & Virtual File-System Agent Engine)  
**Track**: Skeleton Crew (Kiroween 2026)  

Standard Retrieval-Augmented Generation (RAG) struggles with structural context, multi-file code execution, and hallucinated citations. Conversely, pure Virtual File Systems (VFS) with terminal tools (`ls`, `cat`, `grep`) become token-expensive when scanning thousands of raw files sequentially.

**`RAG-VFS Core`** solves this by uniting **macro-level vector search** (RAG) with **micro-level file execution** (VFS). Vector embeddings quickly route queries to target files or subdirectories, while in-memory VFS tools (`ls`, `cat`, `grep`) allow the agent to inspect exact lines, verify code, and deliver 100% citation-backed answers with zero hallucinations.

---

## 2. Core Skeleton Architecture (`@core/rag-vfs-engine`)

The reusable foundation consists of four decoupled layers built into a lightweight TypeScript module:

1. **Virtual Workspace Sandbox**: Mounts raw repositories, markdown specs, or enterprise documents into an isolated in-memory file system.
2. **Macro Vector Indexer (RAG Tier)**: Performs fast semantic routing across large document trees to locate relevant folders or files in milliseconds.
3. **Micro Terminal Tool Primitives (VFS Tier)**:
   * `ls(path)`: Explores directory structures and returns filtered file maps.
   * `grep(pattern, directory)`: Runs ultra-fast regex searches across file trees to locate exact keyword lines.
   * `cat(filepath, start_line, end_line)`: Inspects specific line ranges without flooding context windows.
4. **Verification Harness**: An anti-hallucination guardrail that cross-references all agent-claimed line ranges and code snippets against the mounted VFS before returning output.

---

## 3. Application 1: Autonomous Multi-Repo Hackathon Reviewer

* **Target Audience**: Hackathon organizers, judges, and technical evaluators.
* **Problem**: Evaluating dozens of hackathon GitHub repositories manually takes days and leads to inconsistent scoring. Standard LLMs hallucinate features that don't exist in the code.
* **How It Uses the Core Engine**:
  * **RAG Tier**: Vector-searches project codebases to locate key modules (e.g., setup instructions, core logic, API endpoints).
  * **VFS Tier**: Uses `ls` to check repository file structures (e.g., verifying `/.kiro` specs or test folders), `grep` to detect unit tests or API implementations, and `cat` to verify actual source lines.
* **Output**: A deterministic, verifiable leaderboard with breakdown scorecards linking every awarded point directly to verified file line numbers.

---

## 4. Application 2: Web-Embeddable Managed Chatbot Platform

* **Target Audience**: Startups, developers, and enterprise teams needing instant, accurate customer/product support bots.
* **Problem**: Standard customer support chatbots frequently hallucinate product policies or give vague answers because vector chunks lose exact context.
* **How It Uses the Core Engine**:
  * **RAG Tier**: Provides lightning-fast macro retrieval across uploaded company docs, knowledge bases, and API specs for incoming web visitor questions.
  * **VFS Tier**: Mounts knowledge files in an admin-managed VFS workspace, allowing customer support agents or site admins to live-inspect (`cat`), search (`grep`), and update information blocks while guaranteeing zero-hallucination web-widget responses.
* **Output**: A simple embed script (`<script src="..."></script>`) and REST API/SDK allowing teams to integrate verified chatbots into websites, Slack, or Discord.

---

## 5. Technology Stack & Deliverables

* **Core Language**: TypeScript / Node.js
* **Vector Indexing**: Lightweight client/edge vector store (ONNX / WebAssembly embeddings)
* **File Processing**: In-memory VFS sandboxing
* **Framework Integrations**: Web Dashboard (Next.js / React), Embeddable Script Widget, REST API
* **Repository Standard**: Enforces `/.kiro` specs, steering docs, and agent hook configurations at root.