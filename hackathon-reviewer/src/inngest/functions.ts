/**
 * Inngest Background Evaluation Functions (Inngest v4)
 * Handles durable, retried, rate-limited execution of repository evaluations
 */

import { inngest } from './client';
import { parseGitHubUrl, fetchGitHubRepository } from '@/lib/github';
import { runGrandFinalEvaluation } from '@/lib/grand-final-evaluator';
import { VirtualFileSystem, VectorStore } from '@core/rag-vfs-engine';
import { saveEvaluation } from '@/lib/db';
import { getSettings } from '@/lib/settings';

/**
 * 1. Single Repository Evaluation Function
 * Runs with concurrency: 1 to guarantee rate-limit safety against GitHub API
 */
export const evaluateRepositoryFunction = inngest.createFunction(
  {
    id: 'evaluate-repository',
    name: 'Evaluate GitHub Repository in VFS',
    trigger: { event: 'evaluation/repo.submitted' },
    concurrency: {
      limit: 1, // Rate limit concurrency per Inngest engine
    },
    retries: 2,
  },
  async ({ event, step }) => {
    const { repoUrl, githubToken: tokenOverride, queueId } = event.data;
    const settings = getSettings();
    const effectiveToken = tokenOverride || settings.githubToken;

    // Step 1: Parse and validate GitHub URL
    const parsed = await step.run('parse-repo-url', async () => {
      const result = parseGitHubUrl(repoUrl);
      if (!result) {
        throw new Error(`Invalid GitHub repository URL: ${repoUrl}`);
      }
      return result;
    });

    // Step 2: Fetch repository tree & contents from GitHub (or fixtures)
    const fetched = await step.run('fetch-github-files', async () => {
      const data = await fetchGitHubRepository(parsed, {
        githubToken: effectiveToken,
        maxFiles: settings.maxFilesToMount || 60,
      });

      const fileKeys = Object.keys(data.files);
      if (fileKeys.length === 0) {
        throw new Error(
          `Repository ${parsed.owner}/${parsed.repo} has no readable code files or could not be accessed.`
        );
      }

      return {
        owner: parsed.owner,
        repo: parsed.repo,
        fileCount: fileKeys.length,
        files: data.files,
        isFallback: data.isFallback,
      };
    });

    // Step 3: Mount in-memory VFS and execute VectorStore indexing & macro routing
    const evaluationResult = await step.run('mount-vfs-and-evaluate', async () => {
      // Initialize isolated Virtual File System in RAM
      const vfs = new VirtualFileSystem();
      vfs.mount('/', fetched.files);

      // Index source blocks into in-memory VectorStore
      const vectorStore = new VectorStore();
      await vectorStore.indexVFS(vfs);

      // Run deterministic Grand-Final rubric checks (Auth, Routes, Logic, Structure, Starter, Frontend)
      const res = await runGrandFinalEvaluation(vfs, vectorStore, {
        owner: fetched.owner,
        repo: fetched.repo,
        repoUrl,
      });

      return res;
    });

    // Step 4: Persist evaluation to disk database
    const saved = await step.run('persist-evaluation-scorecard', async () => {
      const record = await saveEvaluation(evaluationResult.evaluation);
      return {
        id: record.id,
        name: record.name,
        totalScore: record.totalScore,
        status: record.status,
        rank: record.rank,
      };
    });

    // Step 5: Trigger Webhook Notification if configured in settings
    if (settings.webhookUrl && settings.notifyOnCompletion) {
      await step.run('dispatch-webhook-notification', async () => {
        try {
          const payload = {
            event: 'evaluation.completed',
            evaluationId: saved.id,
            name: saved.name,
            repoUrl,
            totalScore: saved.totalScore,
            status: saved.status,
            rank: saved.rank,
            evaluatedAt: new Date().toISOString(),
          };

          await fetch(settings.webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          return { webhookSent: true, url: settings.webhookUrl };
        } catch (err: any) {
          console.warn('[Inngest] Webhook delivery failed:', err.message);
          return { webhookSent: false, error: err.message };
        }
      });
    }

    return {
      success: true,
      evaluationId: saved.id,
      score: saved.totalScore,
      rank: saved.rank,
      filesEvaluated: fetched.fileCount,
      queueId,
    };
  }
);

/**
 * 2. Batch Evaluation Fan-Out Function
 * Dispatches individual evaluate-repository events with rate-limiting
 */
export const batchEvaluateFunction = inngest.createFunction(
  {
    id: 'batch-evaluate-repositories',
    name: 'Batch Fan-out Repository Evaluations',
    trigger: { event: 'evaluation/batch.submitted' },
  },
  async ({ event, step }) => {
    const { urls, githubToken, requestedBy } = event.data;

    // Filter and sanitize URLs
    const sanitizedUrls = urls
      .map((u) => u.trim())
      .filter((u) => u.length > 0 && u.includes('github.com'));

    if (sanitizedUrls.length === 0) {
      return { success: false, message: 'No valid GitHub URLs provided.' };
    }

    // Step: Fan out individual events for each repository
    await step.run('fan-out-repo-events', async () => {
      const events = sanitizedUrls.map((repoUrl) => ({
        name: 'evaluation/repo.submitted' as const,
        data: {
          repoUrl,
          githubToken,
          requestedBy,
        },
      }));

      await inngest.send(events);
      return { dispatchedCount: events.length };
    });

    return {
      success: true,
      totalQueued: sanitizedUrls.length,
      repositories: sanitizedUrls,
    };
  }
);

/**
 * 3. Dedicated Webhook Dispatcher Function
 */
export const dispatchWebhookFunction = inngest.createFunction(
  {
    id: 'dispatch-evaluation-webhook',
    name: 'Dispatch Outgoing Webhook Notification',
    trigger: { event: 'evaluation/webhook.dispatch' },
    retries: 3,
  },
  async ({ event, step }) => {
    const { webhookUrl, evaluationId, repoName, repoUrl, totalScore, status, verificationRate } =
      event.data;

    if (!webhookUrl) {
      return { skipped: true, reason: 'No webhook URL provided' };
    }

    await step.run('send-webhook-payload', async () => {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'hackathon.evaluation.completed',
          evaluationId,
          repoName,
          repoUrl,
          totalScore,
          maxScore: 60,
          status,
          verificationRate,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        throw new Error(`Webhook endpoint returned HTTP ${res.status}`);
      }

      return { delivered: true, status: res.status };
    });

    return { success: true, evaluationId };
  }
);
