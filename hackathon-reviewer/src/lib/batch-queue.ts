/**
 * Production Batch Evaluation Queue Engine
 * Handles queued evaluation of GitHub repositories with rate-limit concurrency (rate limit: 1)
 * State persisted to .data/queue.json
 */

import fs from 'fs';
import path from 'path';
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

const DATA_DIR = path.join(process.cwd(), '.data');
const QUEUE_FILE = path.join(DATA_DIR, 'queue.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadQueueFromDisk(): QueueItem[] {
  try {
    ensureDataDir();
    if (fs.existsSync(QUEUE_FILE)) {
      const raw = fs.readFileSync(QUEUE_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        return data;
      }
    }
  } catch (err) {
    console.warn('[Queue] Failed to read queue from disk:', err);
  }
  return [];
}

function writeQueueToDisk(queue: QueueItem[]): void {
  try {
    ensureDataDir();
    const tempFile = `${QUEUE_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(queue, null, 2), 'utf-8');
    fs.renameSync(tempFile, QUEUE_FILE);
  } catch (err) {
    console.error('[Queue] Failed to write queue to disk:', err);
  }
}

class BatchQueueManager {
  private queue: QueueItem[] = [];
  private isProcessing: boolean = false;
  private githubToken?: string;

  constructor() {
    this.queue = loadQueueFromDisk();
    // Resume any pending tasks
    if (this.queue.some((q) => q.status === 'pending' || q.status === 'fetching' || q.status === 'evaluating')) {
      // Reset interrupted active tasks to pending on restart
      this.queue.forEach((q) => {
        if (q.status === 'fetching' || q.status === 'evaluating') {
          q.status = 'pending';
          q.progress = 0;
          q.currentStep = 'Resumed pending evaluation';
        }
      });
      writeQueueToDisk(this.queue);
      setTimeout(() => this.processNext(), 1000);
    }
  }

  public setGitHubToken(token?: string) {
    this.githubToken = token;
  }

  public getQueue(): QueueItem[] {
    return [...this.queue];
  }

  public getQueueItem(id: string): QueueItem | undefined {
    return this.queue.find((q) => q.id === id);
  }

  public enqueueUrls(urls: string[], githubToken?: string, hackathonId?: string): QueueItem[] {
    if (githubToken) {
      this.githubToken = githubToken;
    }

    const added: QueueItem[] = [];

    for (const rawUrl of urls) {
      const clean = rawUrl.trim();
      if (!clean) continue;

      const parsed = parseGitHubUrl(clean);
      if (!parsed) continue;

      const existing = this.queue.find(
        (q) => q.owner.toLowerCase() === parsed.owner.toLowerCase() && q.repo.toLowerCase() === parsed.repo.toLowerCase()
      );

      if (existing && existing.status !== 'failed') {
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

      this.queue.push(item);
      added.push(item);
    }

    writeQueueToDisk(this.queue);
    this.processNext();
    return added;
  }

  private async processNext() {
    if (this.isProcessing) return;

    const nextItem = this.queue.find((q) => q.status === 'pending');
    if (!nextItem) return;

    this.isProcessing = true;
    nextItem.status = 'fetching';
    nextItem.startedAt = new Date().toISOString();
    nextItem.progress = 15;
    nextItem.currentStep = 'Connecting to GitHub & fetching repository tree...';
    writeQueueToDisk(this.queue);

    const parsed = parseGitHubUrl(nextItem.repoUrl)!;

    try {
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

      nextItem.status = 'evaluating';
      nextItem.progress = 40;
      nextItem.currentStep = `Mounted ${fileCount} files into in-memory VFS...`;
      writeQueueToDisk(this.queue);

      // Mount into isolated in-memory VFS
      const vfs = new VirtualFileSystem();
      vfs.mount('/', files);

      nextItem.progress = 65;
      nextItem.currentStep = 'Indexing code blocks into VectorStore for macro routing...';
      writeQueueToDisk(this.queue);

      const vectorStore = new VectorStore();
      await vectorStore.indexVFS(vfs);

      nextItem.progress = 85;
      nextItem.currentStep = 'Running Grand-Final rubric checks (Auth, Routes, Logic, Starter Extension, Frontend)...';
      writeQueueToDisk(this.queue);

      const result = await runGrandFinalEvaluation(vfs, vectorStore, {
        owner: parsed.owner,
        repo: parsed.repo,
        repoUrl: nextItem.repoUrl,
      });

      // Persist real evaluation to DB with hackathon affiliation
      result.evaluation.hackathonId = nextItem.hackathonId || 'kiroween-grand-final';
      await saveEvaluation(result.evaluation);

      nextItem.status = 'completed';
      nextItem.progress = 100;
      nextItem.currentStep = `Completed. Score: ${result.evaluation.totalScore}/60 (${result.evaluation.verificationRate}% Verified)`;
      nextItem.evaluationId = result.evaluation.id;
      nextItem.completedAt = new Date().toISOString();
      writeQueueToDisk(this.queue);
    } catch (err: any) {
      nextItem.status = 'failed';
      nextItem.error = err.message || 'Unknown evaluation failure';
      nextItem.currentStep = `Failed: ${err.message}`;
      writeQueueToDisk(this.queue);
    } finally {
      this.isProcessing = false;
      // Continue next in queue (rate limit: 1 at a time)
      setTimeout(() => this.processNext(), 200);
    }
  }

  public clearQueue() {
    this.queue = [];
    writeQueueToDisk([]);
  }
}

// Global singleton for Next.js dev server and multi-route consistency
const globalForQueue = globalThis as unknown as {
  __batchQueue?: BatchQueueManager;
};

export const batchQueue =
  globalForQueue.__batchQueue || (globalForQueue.__batchQueue = new BatchQueueManager());
