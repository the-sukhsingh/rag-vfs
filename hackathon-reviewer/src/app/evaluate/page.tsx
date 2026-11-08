'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Loader2,
  Trash2,
  Key,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface QueueItem {
  id: string;
  repoUrl: string;
  owner: string;
  repo: string;
  status: 'pending' | 'fetching' | 'evaluating' | 'completed' | 'failed';
  progress: number;
  currentStep: string;
  evaluationId?: string;
  error?: string;
  queuedAt: string;
}

const DEFAULT_SAMPLE_URLS = `https://github.com/preetjain2200/stellar-tickets
https://github.com/c3-drizzle-sqlite/raw-sql-hybrid
https://github.com/cinema-starter/c1-express-legacy`;

export default function EvaluatePage() {
  const router = useRouter();
  const [urlsInput, setUrlsInput] = useState<string>('');
  const [githubToken, setGithubToken] = useState<string>('');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isClearingQueue, setIsClearingQueue] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchQueue = async () => {
    try {
      const res = await fetch('/api/queue');
      const data = await res.json();
      if (data.success && data.queue) {
        setQueue(data.queue);
      }
    } catch {}
  };

  const handleClearQueue = async () => {
    setIsClearingQueue(true);
    try {
      await fetch('/api/queue', { method: 'DELETE' });
      fetchQueue();
    } catch {} finally {
      setIsClearingQueue(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(() => {
      fetchQueue();
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleStartBatch = async () => {
    setErrorMsg(null);
    const urls = urlsInput
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.length > 0);

    if (urls.length === 0) {
      setErrorMsg('Please enter at least one GitHub repository URL.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls, githubToken: githubToken || undefined }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error);
      }
      fetchQueue();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const matches = text.match(/https?:\/\/github\.com\/[a-zA-Z0-9_\-\.]+\/[a-zA-Z0-9_\-\.]+/gi);
      if (matches && matches.length > 0) {
        const unique = Array.from(new Set(matches)).join('\n');
        setUrlsInput(unique);
      } else {
        setUrlsInput(text);
      }
    };
    reader.readAsText(file);
  };

  const enteredCount = urlsInput
    .split('\n')
    .map((u) => u.trim())
    .filter((u) => u.length > 0).length;

  const activeProcessing = queue.find((q) => q.status === 'fetching' || q.status === 'evaluating');
  const completedItems = queue.filter((q) => q.status === 'completed');
  const pendingItems = queue.filter((q) => q.status === 'pending');

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-10">
      {/* Top Navigation & Utility Strip */}
      <div className="flex items-center justify-between gap-3 text-xs">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground font-mono transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Leaderboard</span>
        </Link>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Engine Ready
          </span>
          <span className="text-muted-foreground/60">·</span>
          <span className="text-muted-foreground">In-Memory VFS</span>
        </div>
      </div>

      {/* Page Header: Clean & Direct */}
      <header className="space-y-1.5 pb-6 border-b border-border/70">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Evaluation Studio
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Evaluate candidate GitHub repositories against deterministic Grand-Final AST rubrics.
        </p>
      </header>

      {/* Repository Input Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs">
          <label className="font-semibold text-foreground">
            Candidate Repositories
          </label>

          {/* Quick Action Helpers */}
          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => setUrlsInput(DEFAULT_SAMPLE_URLS)}
              className="text-xs text-[#1E66F5] hover:underline cursor-pointer"
            >
              Load samples
            </button>

            <span className="text-border/70">·</span>

            <label className="cursor-pointer text-xs text-muted-foreground hover:text-foreground transition-colors">
              <span>Import .txt / .csv</span>
              <input
                type="file"
                accept=".txt,.csv"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>

            {urlsInput && (
              <>
                <span className="text-border/70">·</span>
                <button
                  type="button"
                  onClick={() => setUrlsInput('')}
                  className="text-xs text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>

        {/* Clean Textarea */}
        <textarea
          value={urlsInput}
          onChange={(e) => setUrlsInput(e.target.value)}
          rows={5}
          placeholder={`https://github.com/organization/candidate-repo-1\nhttps://github.com/organization/candidate-repo-2`}
          className="w-full text-xs font-mono leading-relaxed p-3.5 rounded-xl border border-border/70 bg-card/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors shadow-2xs resize-y"
        />

        {/* GitHub Token Input */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Key className="size-3" />
            <span>GitHub Personal Access Token <span className="text-muted-foreground/70">(optional, for high API rate limits)</span></span>
          </div>
          <input
            type="password"
            value={githubToken}
            onChange={(e) => setGithubToken(e.target.value)}
            placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
            className="w-full sm:max-w-md text-xs font-mono h-8 px-3 rounded-lg border border-border/70 bg-card/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors shadow-2xs"
          />
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs font-mono">
            {errorMsg}
          </div>
        )}

        {/* Action Row */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            {enteredCount} {enteredCount === 1 ? 'repository' : 'repositories'} entered
          </span>

          <button
            type="button"
            onClick={handleStartBatch}
            disabled={isSubmitting || enteredCount === 0}
            className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-[#1E66F5] hover:bg-[#1556E8] text-white text-xs font-semibold shadow-2xs transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Queueing…</span>
              </>
            ) : (
              <>
                <Play className="size-3 fill-current" />
                <span>Start evaluation</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Rubric Criteria Strip */}
      <section className="pt-6 border-t border-border/60 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
          <span className="uppercase tracking-wider">Evaluation rubrics</span>
          <span>60 pts max (10 pts each)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
          <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20">
            <div className="font-semibold text-foreground text-[11px]">1. Auth</div>
            <div className="text-[10px] text-muted-foreground truncate">JWT & security</div>
          </div>
          <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20">
            <div className="font-semibold text-foreground text-[11px]">2. Routes</div>
            <div className="text-[10px] text-muted-foreground truncate">Protected guards</div>
          </div>
          <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20">
            <div className="font-semibold text-foreground text-[11px]">3. Logic</div>
            <div className="text-[10px] text-muted-foreground truncate">Concurrency locks</div>
          </div>
          <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20">
            <div className="font-semibold text-foreground text-[11px]">4. Structure</div>
            <div className="text-[10px] text-muted-foreground truncate">Modular layers</div>
          </div>
          <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20">
            <div className="font-semibold text-foreground text-[11px]">5. Starter</div>
            <div className="text-[10px] text-muted-foreground truncate">Compatibility</div>
          </div>
          <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20">
            <div className="font-semibold text-foreground text-[11px]">6. Frontend</div>
            <div className="text-[10px] text-muted-foreground truncate">Integration & UX</div>
          </div>
        </div>
      </section>

      {/* Live Batch Queue Monitor */}
      {queue.length > 0 && (
        <section className="pt-6 border-t border-border/60 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-sm font-semibold text-foreground">
                Evaluation Queue ({queue.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                {activeProcessing ? 'Processing sequentially…' : 'All queued evaluations complete'}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-muted-foreground tabular-nums">{pendingItems.length} queued</span>
              <span className="text-foreground font-medium tabular-nums">{completedItems.length} completed</span>
              <button
                type="button"
                onClick={handleClearQueue}
                disabled={isClearingQueue}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border/80 hover:bg-muted/40 text-muted-foreground hover:text-destructive text-xs transition-colors cursor-pointer disabled:opacity-50"
                title="Clear finished and pending queue items"
              >
                <Trash2 className="size-3" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Queue Items List */}
          <div className="divide-y divide-border/60 rounded-xl border border-border/70 bg-card/60 overflow-hidden shadow-2xs">
            {queue.map((item) => {
              const isActive = item.status === 'fetching' || item.status === 'evaluating';
              return (
                <div key={item.id} className="p-4 space-y-2 hover:bg-muted/15 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs sm:text-sm text-foreground">
                          {item.owner} / {item.repo}
                        </span>
                        {item.status === 'completed' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                            <CheckCircle2 className="size-3" /> Done
                          </span>
                        )}
                        {isActive && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-medium text-[#1E66F5] bg-[#1E66F5]/10 border border-[#1E66F5]/20">
                            <Loader2 className="size-3 animate-spin" /> Evaluating
                          </span>
                        )}
                        {item.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono text-muted-foreground bg-muted/40 border border-border/60">
                            <Clock className="size-3" /> Queued
                          </span>
                        )}
                        {item.status === 'failed' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono text-destructive bg-destructive/10 border border-destructive/20">
                            <AlertCircle className="size-3" /> Failed
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono text-muted-foreground truncate max-w-md">
                        {item.repoUrl}
                      </div>
                    </div>

                    {item.evaluationId && (
                      <Link href={`/project/${item.evaluationId}`}>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/80 hover:bg-muted/40 text-xs font-medium text-foreground transition-colors cursor-pointer"
                        >
                          <span>Scorecard</span>
                          <ArrowRight className="size-3 text-muted-foreground" />
                        </button>
                      </Link>
                    )}
                  </div>

                  {/* Progress info if active */}
                  {isActive && (
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground tabular-nums">
                        <span>{item.currentStep}</span>
                        <span>{item.progress}%</span>
                      </div>
                      <Progress
                        value={item.progress}
                        className="h-1 bg-muted"
                        indicatorClassName="bg-[#1E66F5]"
                      />
                    </div>
                  )}

                  {!isActive && item.currentStep && (
                    <div className="text-[11px] font-mono text-muted-foreground">
                      {item.currentStep}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
