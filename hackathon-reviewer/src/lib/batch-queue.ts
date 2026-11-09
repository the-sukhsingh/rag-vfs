/**
 * Production Batch Evaluation Queue Engine
 * Handles queued evaluation of GitHub repositories with rate-limit concurrency
 * State persisted directly in SQLite 'queue_items' table via Drizzle ORM
 */

import { eq, desc } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { parseGitHubUrl, fetchGitHubRepository } from './github';
import { runGrandFinalEvaluation } from './grand-final-evaluator';
import { VirtualFileSystem, VectorStore } from '@core/rag-vfs-engine';
import { saveEvaluation } from './db';
import { ProjectEvaluation } from './types';

export interface QueueItem {
  id: string;
  repoUrl: string;
  owner: string;
  repo: string;
  status: 'pending' | 'fetching' | 'evaluating' | 'completed' | 'failed';
  progress: number; // 0 - 100
  currentStep: string;
  evaluationId?: string;
  error?: string;
  queuedAt: string;
  startedAt?: string;
  completedAt?: string;
  hackathonId?: string;
}

function mapRowToQueueItem(row: typeof schema.queueItems.$inferSelect): QueueItem {
  return {
    id: row.id,
    repoUrl: row.repoUrl,
    owner: row.owner,
    repo: row.repo,
    status: row.status as QueueItem['status'],
    progress: row.progress,
    currentStep: row.currentStep,
    evaluationId: row.evaluationId || undefined,
    error: row.error || undefined,
    queuedAt: row.queuedAt,
    startedAt: row.startedAt || undefined,
    completedAt: row.completedAt || undefined,
    hackathonId: row.hackathonId,
  };
}

class BatchQueueManager {
  private isProcessing: boolean = false;
  private githubToken?: string;
  private isInitialized: boolean = false;

  private async ensureInit() {
    if (this.isInitialized) return;
    await ensureDatabaseInitialized();
    const db = getDb();

    // Reset interrupted active tasks to pending on restart
    await db
      .update(schema.queueItems)
      .set({
        status: 'pending',
        progress: 0,
        currentStep: 'Resumed pending evaluation',
      })
      .where(eq(schema.queueItems.status, 'fetching'));

    await db
      .update(schema.queueItems)
      .set({
        status: 'pending',
        progress: 0,
        currentStep: 'Resumed pending evaluation',
      })
      .where(eq(schema.queueItems.status, 'evaluating'));

    this.isInitialized = true;
    setTimeout(() => this.processNext(), 1000);
  }

  public setGitHubToken(token?: string) {
    this.githubToken = token;
  }

  public async getQueue(): Promise<QueueItem[]> {
    await this.ensureInit();
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.queueItems)
      .orderBy(desc(schema.queueItems.queuedAt));

    return rows.map(mapRowToQueueItem);
  }

  public async getQueueItem(id: string): Promise<QueueItem | undefined> {
    await this.ensureInit();
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.queueItems)
      .where(eq(schema.queueItems.id, id))
      .limit(1);

    return row ? mapRowToQueueItem(row) : undefined;
  }

  public async enqueueUrls(urls: string[], githubToken?: string, hackathonId?: string): Promise<QueueItem[]> {
    await this.ensureInit();
    const db = getDb();

    if (githubToken) {
      this.githubToken = githubToken;
    }

    const added: QueueItem[] = [];

    for (const rawUrl of urls) {
      const clean = rawUrl.trim();
      if (!clean) continue;

      const parsed = parseGitHubUrl(clean);
      if (!parsed) continue;

      const existing = await db
        .select()
        .from(schema.queueItems)
        .where(eq(schema.queueItems.repoUrl, parsed.fullUrl))
        .limit(1);

      if (existing.length > 0 && existing[0].status !== 'failed') {
        continue;
      }

      const item: QueueItem = {
        id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        repoUrl: parsed.fullUrl,
        owner: parsed.owner,
        repo: parsed.repo,
        status: 'pending',
        progress: 0,
        currentStep: 'Queued for evaluation',
        queuedAt: new Date().toISOString(),
        hackathonId: hackathonId || 'kiroween-grand-final',
      };

      await db.insert(schema.queueItems).values({
        id: item.id,
        repoUrl: item.repoUrl,
        owner: item.owner,
        repo: item.repo,
        hackathonId: item.hackathonId || 'kiroween-grand-final',
        status: item.status,
        progress: item.progress,
        currentStep: item.currentStep,
        queuedAt: item.queuedAt,
      });

      added.push(item);
    }

    this.processNext();
    return added;
  }

  private async processNext() {
    if (this.isProcessing) return;
    await this.ensureInit();
    const db = getDb();

    const [nextRow] = await db
      .select()
      .from(schema.queueItems)
      .where(eq(schema.queueItems.status, 'pending'))
      .limit(1);

    if (!nextRow) return;

    const nextItem = mapRowToQueueItem(nextRow);
    this.isProcessing = true;

    try {
      await db
        .update(schema.queueItems)
        .set({
          status: 'fetching',
          startedAt: new Date().toISOString(),
          progress: 15,
          currentStep: 'Connecting to GitHub & fetching repository tree...',
        })
        .where(eq(schema.queueItems.id, nextItem.id));

      const parsed = parseGitHubUrl(nextItem.repoUrl)!;

      // Fetch repository files from GitHub
      const fetched = await fetchGitHubRepository(parsed, {
        githubToken: this.githubToken,
        maxFiles: 60,
      });

      const files = fetched.files;
      const fileCount = Object.keys(files).length;

      if (fileCount === 0) {
        throw new Error('Repository is empty or no readable code files could be retrieved.');
      }

      await db
        .update(schema.queueItems)
        .set({
          status: 'evaluating',
          progress: 40,
          currentStep: `Mounted ${fileCount} files into in-memory VFS...`,
        })
        .where(eq(schema.queueItems.id, nextItem.id));

      // Mount into isolated in-memory VFS
      const vfs = new VirtualFileSystem();
      vfs.mount('/', files);

      await db
        .update(schema.queueItems)
        .set({
          progress: 65,
          currentStep: 'Indexing code blocks into VectorStore for macro routing...',
        })
        .where(eq(schema.queueItems.id, nextItem.id));

      const vectorStore = new VectorStore();
      await vectorStore.indexVFS(vfs);

      await db
        .update(schema.queueItems)
        .set({
          progress: 85,
          currentStep: 'Running deterministic rubric verification across AST & VFS...',
        })
        .where(eq(schema.queueItems.id, nextItem.id));

      const result = await runGrandFinalEvaluation(vfs, vectorStore, {
        owner: parsed.owner,
        repo: parsed.repo,
        repoUrl: nextItem.repoUrl,
      });

      // Persist real evaluation to SQLite database with hackathon affiliation
      result.evaluation.hackathonId = nextItem.hackathonId || 'kiroween-grand-final';
      await saveEvaluation(result.evaluation);

      const maxScore = result.evaluation.rubrics?.reduce((s, r) => s + (Number(r.maxPoints) || 0), 0) || 60;
      await db
        .update(schema.queueItems)
        .set({
          status: 'completed',
          progress: 100,
          currentStep: `Completed. Score: ${result.evaluation.totalScore}/${maxScore} (${result.evaluation.verificationRate}% Verified)`,
          evaluationId: result.evaluation.id,
          completedAt: new Date().toISOString(),
        })
        .where(eq(schema.queueItems.id, nextItem.id));
    } catch (err: any) {
      await db
        .update(schema.queueItems)
        .set({
          status: 'failed',
          error: err.message || 'Unknown evaluation failure',
          currentStep: `Failed: ${err.message}`,
        })
        .where(eq(schema.queueItems.id, nextItem.id));
    } finally {
      this.isProcessing = false;
      // Continue next in queue
      setTimeout(() => this.processNext(), 200);
    }
  }

  public async clearQueue(): Promise<void> {
    await this.ensureInit();
    const db = getDb();
    await db.delete(schema.queueItems);
  }
}

// Global singleton for Next.js dev server and multi-route consistency
const globalForQueue = globalThis as unknown as {
  __batchQueue?: BatchQueueManager;
};

export const batchQueue =
  globalForQueue.__batchQueue || (globalForQueue.__batchQueue = new BatchQueueManager());
