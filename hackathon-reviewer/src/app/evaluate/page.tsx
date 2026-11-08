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
  Sparkles,
} from 'lucide-react';
import { DottedGuide } from '@/components/ui/dotted-guide';
import { ColoredButton } from '@/components/ui/colored-button';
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

const RUBRICS_MATRIX = [
  { num: 1, title: 'Authentication', desc: 'Password complexity, dual JWT with type claims, httpOnly cookies, token rotation, and anti-enumeration.' },
  { num: 2, title: 'Protected Routes', desc: 'Guarded endpoints with requireAuth middleware, bearer token validation, and public route isolation.' },
  { num: 3, title: 'Booking Logic', desc: 'Atomic concurrency locks with database transactions, double-booking prevention, and inventory guarantees.' },
  { num: 4, title: 'Code Structure', desc: 'Multi-layer modular pattern (routes -> controller -> service -> repo), typed errors, and clean response envelopes.' },
  { num: 5, title: 'Starter Extension', desc: 'Preservation and backwards-compatibility of original starter endpoints versus breaking rewrites.' },
  { num: 6, title: 'Frontend Integration', desc: 'Interactive SPA client, auth state synchronization, responsive grid, and real-time reservation UX.' },
];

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
    <div className="relative z-10 w-full min-h-screen max-w-6xl mx-auto px-6 sm:px-8 pt-32 pb-24 font-sans space-y-12">
      {/* Left Vertical SVG Dotted Guide framing matching homepage */}
      <DottedGuide
        orientation="vertical"
        dotSize={2}
        gap={8}
        fade="top"
        className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
      />

      {/* Right Vertical SVG Dotted Guide framing matching homepage */}
      <DottedGuide
        orientation="vertical"
        dotSize={2}
        gap={8}
        fade="top"
        className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
      />

      {/* Top Navigation & Utility Strip */}
      <div className="flex items-center justify-between gap-3 text-xs">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-slate-500 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground font-mono transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Return to Leaderboard</span>
        </Link>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Inngest Engine Ready
          </span>
          <span className="text-slate-300 dark:text-neutral-700">·</span>
          <span className="text-slate-500 font-medium">In-Memory VFS</span>
        </div>
      </div>

      {/* Page Header: Direct & Bold */}
      <header className="space-y-3 pb-6">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-[#1E66F5] uppercase tracking-wider">
            Deterministic AST Reviewer
          </span>
          <span className="text-slate-300 dark:text-neutral-700">·</span>
          <span className="text-xs font-mono text-slate-500">60 Points Max</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-tight">
          Batch Repository{" "}
          <span className="bg-[#1E66F5] text-white px-2.5 py-0.5 rounded-md font-extrabold inline-block shadow-xs">
            Evaluation Studio
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Mount candidate repositories into an in-memory Virtual File System (VFS) to extract verifiable AST line citations with zero LLM hallucinations.
        </p>
      </header>

      {/* Studio Window Card (Matches VfsIngestCard & Process Section Design) */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card shadow-xs overflow-hidden">
        {/* Studio Window Titlebar */}
        <div className="h-10 px-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between bg-slate-50/80 dark:bg-neutral-900/80 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-[#1E66F5] text-white flex items-center justify-center font-bold text-[9px]">
              E
            </div>
            <span className="font-semibold text-slate-900 dark:text-foreground text-xs font-mono">
              VFS Evaluation Studio
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-[#1E66F5] font-semibold">
              v2.4 Ready
            </span>
          </div>

          {/* Quick shortcuts */}
          <div className="flex items-center gap-3 text-xs font-mono">
            <button
              type="button"
              onClick={() => setUrlsInput(DEFAULT_SAMPLE_URLS)}
              className="text-[#1E66F5] font-semibold hover:underline cursor-pointer"
            >
              Load Samples
            </button>

            <span className="text-slate-200 dark:text-neutral-700">·</span>

            <label className="cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground transition-colors">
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
                <span className="text-slate-200 dark:text-neutral-700">·</span>
                <button
                  type="button"
                  onClick={() => setUrlsInput('')}
                  className="text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>

        {/* Studio Workspace Content */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>Candidate GitHub Repositories (one URL per line)</span>
              <span className="text-[11px] font-mono text-slate-500">
                {enteredCount} {enteredCount === 1 ? 'repository' : 'repositories'}
              </span>
            </label>

            <textarea
              value={urlsInput}
              onChange={(e) => setUrlsInput(e.target.value)}
              rows={5}
              placeholder={`https://github.com/organization/repo-1\nhttps://github.com/organization/repo-2`}
              className="w-full text-xs font-mono leading-relaxed p-3.5 rounded-xl border border-slate-200/90 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-950/50 text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] focus:border-[#1E66F5] transition-colors resize-y"
            />
          </div>

          {/* GitHub Token Field */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-mono">
              <Key className="size-3 text-[#1E66F5]" />
              <span>GitHub Personal Access Token (Optional)</span>
            </label>
            <input
              type="password"
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx (recommended for high rate limits)"
              className="w-full sm:max-w-md text-xs font-mono h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-950/50 text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] focus:border-[#1E66F5] transition-colors"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-mono">
              {errorMsg}
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-mono">
              Rate limit: 1 repo / sec · In-memory sandbox
            </span>

            <ColoredButton
              color="blue"
              size="sm"
              onClick={handleStartBatch}
              disabled={isSubmitting || enteredCount === 0}
              className="h-8 px-4 rounded-lg font-semibold gap-1.5 shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Queueing…</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5 fill-current" />
                  <span>Start Evaluation</span>
                </>
              )}
            </ColoredButton>
          </div>
        </div>
      </section>

      {/* Horizontal Dotted Path Divider */}
      <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

      {/* Grand-Final Rubrics Deck (Matches StandingsSection Card Style) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Grand-Final Rubrics Matrix
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Deterministic evaluation rules · 10 points max per track (60 pts total)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {RUBRICS_MATRIX.map((r) => (
            <div
              key={r.num}
              className="group rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-4 space-y-2 transition-all duration-150 shadow-xs hover:border-[#1E66F5]"
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-[#1E66F5]">{r.num}. {r.title}</span>
                <span className="text-xs font-semibold text-slate-900 dark:text-foreground tabular-nums">
                  10 pts
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                {r.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Batch Queue Monitor */}
      {queue.length > 0 && (
        <>
          {/* Horizontal Dotted Path Divider */}
          <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                    Live Evaluation Queue
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#1E66F5]/10 text-[#1E66F5]">
                    {queue.length}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {activeProcessing ? 'AST verification running in memory…' : 'All queued evaluations complete'}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-slate-500 tabular-nums">{pendingItems.length} queued</span>
                <span className="text-slate-900 dark:text-foreground font-semibold tabular-nums">{completedItems.length} completed</span>
                <button
                  type="button"
                  onClick={handleClearQueue}
                  disabled={isClearingQueue}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-600 dark:text-slate-400 hover:text-rose-600 text-xs transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
                  title="Clear queue"
                >
                  <Trash2 className="size-3" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Queue Items */}
            <div className="rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card shadow-xs overflow-hidden divide-y divide-slate-100 dark:divide-neutral-800">
              {queue.map((item) => {
                const isActive = item.status === 'fetching' || item.status === 'evaluating';
                return (
                  <div key={item.id} className="p-4 space-y-2 hover:bg-slate-50/50 dark:hover:bg-neutral-900/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-foreground">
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
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono text-slate-500 bg-slate-100 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700">
                              <Clock className="size-3" /> Queued
                            </span>
                          )}
                          {item.status === 'failed' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono text-rose-600 bg-rose-500/10 border border-rose-500/20">
                              <AlertCircle className="size-3" /> Failed
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-slate-500 truncate max-w-md">
                          {item.repoUrl}
                        </div>
                      </div>

                      {item.evaluationId && (
                        <Link href={`/project/${item.evaluationId}`}>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-xs font-semibold text-slate-900 dark:text-foreground transition-colors cursor-pointer shadow-xs"
                          >
                            <span>Scorecard</span>
                            <ArrowRight className="size-3 text-slate-400" />
                          </button>
                        </Link>
                      )}
                    </div>

                    {/* Progress bar if active */}
                    {isActive && (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                          <span>{item.currentStep}</span>
                          <span>{item.progress}%</span>
                        </div>
                        <Progress
                          value={item.progress}
                          className="h-1 bg-slate-100 dark:bg-neutral-800"
                          indicatorClassName="bg-[#1E66F5]"
                        />
                      </div>
                    )}

                    {!isActive && item.currentStep && (
                      <div className="text-[11px] font-mono text-slate-500">
                        {item.currentStep}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
