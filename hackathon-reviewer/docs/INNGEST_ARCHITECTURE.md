# Inngest Background Evaluation Engine Architecture

## Overview
The **Kiroween Hackathon Reviewer** uses [Inngest](https://www.inngest.com) as its durable execution and background workflow engine. Inngest provides serverless queue orchestration, step-level idempotency, automatic retries for transient GitHub API failures, rate-limiting concurrency controls, and webhook fan-out without managing Redis or Kafka workers.

---

## 1. Event Schemas

The Inngest client (`src/inngest/client.ts`) is strongly typed with the following event definitions:

### `evaluation/repo.submitted`
Triggered when an individual repository is queued or fanned out from a batch.
```typescript
{
  name: 'evaluation/repo.submitted';
  data: {
    repoUrl: string;
    branch?: string;
    batchId?: string;
    submittedBy?: string;
    settings?: {
      githubToken?: string;
      customPrompt?: string;
      weights?: Record<string, number>;
    };
  };
}
```

### `evaluation/batch.submitted`
Triggered when multiple repositories are ingested together (e.g. via text paste or CSV import).
```typescript
{
  name: 'evaluation/batch.submitted';
  data: {
    batchId: string;
    repoUrls: string[];
    submittedBy?: string;
  };
}
```

### `evaluation/webhook.dispatch`
Triggered after evaluation completes to notify third-party integrations (judging portals, Slack, Discord).
```typescript
{
  name: 'evaluation/webhook.dispatch';
  data: {
    webhookUrl: string;
    projectId: string;
    repoUrl: string;
    totalScore: number;
    passed: boolean;
    verificationRate: number;
    timestamp: string;
  };
}
```

---

## 2. Inngest Step Functions

Located in `src/inngest/functions.ts`:

### 1. `evaluate-repository`
- **Concurrency**: `limit: 1` — ensures evaluations are executed sequentially (1 repo/sec) to avoid GitHub API secondary rate limits.
- **Retries**: `retries: 2` with exponential backoff on transient network drops or GitHub API 5xx errors.
- **Durable Steps**:
  1. `step.run('mount-vfs-and-evaluate')`: Clones the repository tree into the in-memory Virtual File System (`VirtualFileSystem`), runs the deterministic AST parser (`vfs_grep`, `vfs_cat`), and applies the 6 Grand-Final rubrics.
  2. `step.run('persist-scorecard-db')`: Saves the verified scorecard and line citations directly to disk database (`.data/projects.json`).
  3. `step.sendEvent('dispatch-webhook')`: If a webhook endpoint is configured in `/settings`, emits `evaluation/webhook.dispatch`.

### 2. `batch-evaluate-repositories`
- Fans out multi-repo submissions into individual `evaluation/repo.submitted` events with `step.sendEvent()`.

### 3. `dispatch-evaluation-webhook`
- Dispatches signed HTTP POST payloads to external webhook endpoints with automatic retries and HMAC headers.

---

## 3. App Router Serve Route (`/api/inngest`)

Exported from `src/app/api/inngest/route.ts`:
- Supports `GET`, `POST`, and `PUT` methods via `serve({ client: inngest, functions: [...] })`.
- Runs in zero-config `isDev: true` mode locally without requiring an Inngest cloud account or signing keys.
- When deployed to production, automatically activates signature verification when `INNGEST_SIGNING_KEY` and `INNGEST_EVENT_KEY` are provided.

---

## 4. Local Development Workflow

To view live function traces, replay runs, and inspect step payloads locally:

```bash
# 1. Start the Next.js application
cd hackathon-reviewer
npm run dev

# 2. In a separate terminal, launch the Inngest Dev Server
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

Open `http://localhost:8288` to access the Inngest Dev Dashboard.

---

## 5. Resilient Dual-Dispatch Architecture

The evaluation queue (`src/app/api/queue/route.ts`) implements a fail-safe dual-dispatch pattern:
1. When a batch is submitted, it pushes to the local memory/disk queue for immediate real-time browser polling.
2. It simultaneously dispatches the typed event to Inngest via `inngest.send()`.
3. If the local Inngest Dev CLI is not running, the dispatch error is safely caught and logged, ensuring zero dropped submissions during development or offline testing.

