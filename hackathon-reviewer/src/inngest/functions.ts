import { inngest } from './client';
import { getSettings } from '@/lib/settings';
import { fetchGitHubRepository, parseGitHubUrl } from '@/lib/github';
import { runGrandFinalEvaluation } from '@/lib/grand-final-evaluator';
import { VirtualFileSystem, VectorStore } from '@core/rag-vfs-engine';
import { saveEvaluation } from '@/lib/db';
import { getDb, schema } from '@/db';
import { eq } from 'drizzle-orm';
import type { ProjectEvaluation } from '@/lib/types';

/**
 * Single Repository VFS Evaluation Function
 * Runs with concurrency: 1 to guarantee rate-limit safety against GitHub API
 */
export const evaluateRepositoryFunction = inngest.createFunction(
  {
    id: 'evaluate-repository',
    name: 'Evaluate GitHub Repository in VFS',
    triggers: [{ event: 'evaluation/repo.submitted' }],
    concurrency: {
      limit: 1, // Rate limit concurrency per Inngest engine
    },
    retries: 2,
  },
  async ({ event, step }: { event: any; step: any }) => {
    const { repoUrl, queueId, branch, githubToken } = event.data || {};
    const settings = await getSettings();

    // Step 1: Parse repository identifier
    const parsed = await step.run('parse-repo-url', async () => {
      const cleaned = (repoUrl || '').replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
      const parts = cleaned.split('/');
      const owner = parts[0] || 'community';
      const repo = parts[1] || 'hackathon-project';
      return { owner, repo, fullName: `${owner}/${repo}` };
    });

    // Step 2: Fetch from GitHub, mount into VFS, and run deterministic evaluation
    const evaluationResult: ProjectEvaluation = await step.run(
      'mount-vfs-and-evaluate',
      async () => {
        const parsedUrl = parseGitHubUrl(repoUrl);
        if (!parsedUrl) {
          throw new Error(`Invalid GitHub repository URL: ${repoUrl}`);
        }

        const effectiveToken = githubToken || event.data?.githubToken || settings.githubToken;
        const fetched = await fetchGitHubRepository(parsedUrl, {
          githubToken: effectiveToken,
          maxFiles: settings.maxFilesToMount || 60,
        });

        const vfs = new VirtualFileSystem();
        vfs.mount('/', fetched.files);

        const vectorStore = new VectorStore();
        await vectorStore.indexVFS(vfs);

        const result = await runGrandFinalEvaluation(vfs, vectorStore, {
          owner: parsedUrl.owner,
          repo: parsedUrl.repo,
          repoUrl: parsedUrl.fullUrl,
        });

        return result.evaluation;
      }
    );

    // Step 3: Persist Evaluation Scorecard to Database & Update Queue status
    const saved = await step.run('persist-scorecard-db', async () => {
      await saveEvaluation(evaluationResult);

      try {
        const db = getDb();
        const parsedUrl = parseGitHubUrl(repoUrl);
        if (parsedUrl) {
          await db
            .update(schema.queueItems)
            .set({
              status: 'completed',
              progress: 100,
              currentStep: 'Evaluation completed successfully',
              evaluationId: evaluationResult.id,
              completedAt: new Date().toISOString(),
            })
            .where(eq(schema.queueItems.repoUrl, parsedUrl.fullUrl));
        }
      } catch (qErr) {
        console.warn('[Inngest] Failed to update queue item status:', qErr);
      }

      return {
        id: evaluationResult.id,
        name: evaluationResult.name,
        totalScore: evaluationResult.totalScore,
        verificationRate: evaluationResult.verificationRate,
      };
    });

    // Step 4: Trigger Webhook Dispatch if configured
    if (settings.webhookUrl) {
      await step.sendEvent('dispatch-webhook-notification', {
        name: 'evaluation/webhook.dispatch',
        data: {
          webhookUrl: settings.webhookUrl,
          evaluationId: saved.id,
          repoName: saved.name,
          repoUrl,
          totalScore: saved.totalScore,
          status: 'COMPLETED',
          verificationRate: saved.verificationRate,
        },
      });
    }

    return {
      success: true,
      queueId,
      evaluationId: saved.id,
      name: saved.name,
      totalScore: saved.totalScore,
      verificationRate: saved.verificationRate,
    };
  }
);

/**
 * Batch Evaluation Orchestration Function
 * Accepts a batch of repository URLs and fans them out into individual evaluation events
 */
export const batchEvaluateRepositoriesFunction = inngest.createFunction(
  {
    id: 'batch-evaluate-repositories',
    name: 'Batch Fan-out Evaluation Jobs',
    triggers: [{ event: 'evaluation/batch.submitted' }],
    retries: 1,
  },
  async ({ event, step }: { event: any; step: any }) => {
    const {
      repoUrls,
      urls: incomingUrls,
      submittedBy,
      requestedBy,
      batchId,
      githubToken,
    } = event.data || {};

    const rawUrls = incomingUrls || repoUrls || [];

    if (!Array.isArray(rawUrls) || rawUrls.length === 0) {
      return { status: 'SKIPPED', reason: 'No URLs provided in batch' };
    }

    const validUrls = (rawUrls as string[])
      .map((u: string) => (typeof u === 'string' ? u.trim() : ''))
      .filter((u: string) => u.length > 0);

    if (validUrls.length === 0) {
      return { status: 'SKIPPED', reason: 'No valid URLs provided in batch' };
    }

    // Step: Fan out individual events for each repository
    await step.run('fan-out-repo-events', async () => {
      const events = validUrls.map((repoUrl: string, idx: number) => ({
        name: 'evaluation/repo.submitted',
        data: {
          repoUrl,
          batchId,
          batchIndex: idx,
          totalInBatch: validUrls.length,
          githubToken,
          requestedBy: requestedBy || submittedBy || 'api-queue',
        },
      }));

      for (const ev of events) {
        await inngest.send(ev as any);
      }

      return { fannedOutCount: events.length };
    });

    return {
      status: 'QUEUED',
      totalSubmitted: validUrls.length,
    };
  }
);

/**
 * Outgoing Webhook Dispatcher Function
 * Posts scorecard results to an external judge webhook with retries
 */
export const dispatchWebhookFunction = inngest.createFunction(
  {
    id: 'dispatch-evaluation-webhook',
    name: 'Dispatch Outgoing Webhook Notification',
    triggers: [{ event: 'evaluation/webhook.dispatch' }],
    retries: 3,
  },
  async ({ event, step }: { event: any; step: any }) => {
    const {
      webhookUrl,
      evaluationId,
      repoName,
      repoUrl,
      totalScore,
      status,
      verificationRate,
    } = event.data || {};

    if (!webhookUrl) {
      return { skipped: true, reason: 'No webhook URL specified' };
    }

    const payload = {
      event: 'evaluation.completed',
      timestamp: new Date().toISOString(),
      evaluation: {
        id: evaluationId,
        repoName,
        repoUrl,
        totalScore,
        verificationRate,
        status,
      },
    };

    const response = await step.run('post-webhook-payload', async () => {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Kiroween-Reviewer-Inngest/1.0',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(
          `Webhook endpoint responded with HTTP ${res.status}: ${res.statusText}`
        );
      }

      return {
        status: res.status,
        deliveredAt: new Date().toISOString(),
      };
    });

    return {
      delivered: true,
      webhookUrl,
      response,
    };
  }
);
