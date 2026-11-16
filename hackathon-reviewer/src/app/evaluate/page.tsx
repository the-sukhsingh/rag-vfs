'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Loader2,
  Key,
  UploadCloud,
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { ColoredButton } from '@/components/ui/colored-button';
import { useHackathon } from '@/contexts/hackathon-context';
import { SubmitProjectForm } from '@/components/open-innovation/submit-form';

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

export default function EvaluatePage() {
  const { activeHackathon } = useHackathon();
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
        body: JSON.stringify({
          urls,
          githubToken: githubToken || undefined,
          hackathonId: activeHackathon.id,
        }),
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

  if (activeHackathon.mode === 'open-innovation') {
    return <SubmitProjectForm hackathon={activeHackathon} />;
  }

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      <div className="pb-4 ">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Evaluate Engine
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Submit Github repos to be evaluated by the engine
        </p>
      </div>
      {/* Main Input Area: Quiet, Clean, and Direct */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between text-xs">
          <label className="font-semibold text-foreground">
            Repositories to evaluate
          </label>

          {/* Quick shortcuts */}
          <div className="flex items-center gap-2.5 text-xs">
            <label className="cursor-pointer text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 px-2.5 py-1 rounded-full hover:bg-muted/60 transition-[color,background-color,transform] duration-150 ease-out-emil active:scale-95">
              <UploadCloud className="size-3" />
              <span>Import file</span>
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
                  className="text-xs text-muted-foreground hover:text-destructive transition-colors duration-150 ease-out-emil cursor-pointer active:scale-95"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>

        {/* Textarea */}
        <textarea
          value={urlsInput}
          onChange={(e) => setUrlsInput(e.target.value)}
          rows={5}
          placeholder={`https://github.com/organization/candidate-repo-1\nhttps://github.com/organization/candidate-repo-2`}
          className="w-full text-xs font-mono leading-relaxed p-3.5 rounded-xl border border-border/70 bg-card/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors shadow-2xs resize-y"
        />

        {/* GitHub Token Input */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Key className="size-3" />
            <span>GitHub Personal Access Token <span className="text-muted-foreground/60">(optional, for high API limits)</span></span>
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
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs font-mono animate-in fade-in-0 duration-150">
            {errorMsg}
          </div>
        )}

        {/* Action Row */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            {enteredCount} {enteredCount === 1 ? 'repository' : 'repositories'} entered
          </span>

          <ColoredButton
            color="blue"
            size="sm"
            onClick={handleStartBatch}
            disabled={isSubmitting || enteredCount === 0}
            className="h-8 px-4 font-semibold gap-1.5 shadow-2xs"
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
          </ColoredButton>
        </div>
      </section>

      {/* Live Evaluation Queue (Clean & Minimal) */}
      {queue.length > 0 && (
        <section className="pt-6 border-t border-border/70 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Evaluation queue
              </h2>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                ({queue.length})
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-muted-foreground tabular-nums">{pendingItems.length} queued</span>
              <span className="text-foreground font-medium tabular-nums">{completedItems.length} completed</span>
              <button
                type="button"
                onClick={handleClearQueue}
                disabled={isClearingQueue}
                className="text-muted-foreground hover:text-destructive text-xs transition-colors cursor-pointer disabled:opacity-50"
                title="Clear queue"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Clean Queue List */}
          <div className="rounded-xl border border-border/70 bg-card/60 divide-y divide-border/50 overflow-hidden shadow-2xs">
            {queue.map((item) => {
              const isActive = item.status === 'fetching' || item.status === 'evaluating';
              return (
                <div key={item.id} className="p-3.5 space-y-1.5 hover:bg-muted/15 transition-colors duration-150 ease-out-emil animate-in fade-in-0 duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-medium text-xs sm:text-sm text-foreground">
                        {item.owner} / {item.repo}
                      </span>

                      {item.status === 'completed' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          Done
                        </span>
                      )}
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#1E66F5]">
                          <Loader2 className="size-2.5 animate-spin" />
                          Evaluating
                        </span>
                      )}
                      {item.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                          <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                          Queued
                        </span>
                      )}
                      {item.status === 'failed' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-destructive">
                          <span className="size-1.5 rounded-full bg-destructive" />
                          Failed
                        </span>
                      )}
                    </div>

                    {item.evaluationId && (
                      <Link
                        href={`/project/${item.evaluationId}`}
                        className="group inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-[#1E66F5] font-medium transition-colors duration-150 ease-out-emil"
                      >
                        <span>Scorecard</span>
                        <ArrowRight className="size-3 transition-transform duration-150 ease-out-emil group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </div>

                  {isActive && (
                    <div className="space-y-1 pt-0.5">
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
                    <div className="text-[11px] font-mono text-muted-foreground/80 truncate">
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
