'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UploadCloud,
  Terminal,
  Play,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Key,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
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
https://github.com/cinema-starter/c1-express-legacy
https://github.com/c3-drizzle-sqlite/raw-sql-hybrid`;

export default function BatchIngestPage() {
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

  const activeProcessing = queue.find((q) => q.status === 'fetching' || q.status === 'evaluating');
  const completedItems = queue.filter((q) => q.status === 'completed');
  const pendingItems = queue.filter((q) => q.status === 'pending');

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8 font-sans">
      {/* Page Header: Quiet, calm */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1.5">
          <Link href="/leaderboard">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs font-mono text-muted-foreground hover:text-foreground gap-1.5 mb-2 -ml-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Leaderboard
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground leading-tight [text-wrap:balance]">
            Batch Repository Ingestion
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-prose [text-wrap:pretty]">
            Sequential repository evaluation against the Grand-Final rubric criteria using an in-memory Virtual File System (VFS).
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          <span className="flex items-center gap-1.5 text-[#4cc38a]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
            Inngest Engine Active
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">Rate limit: 1 repo/sec</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <CardTitle className="text-sm font-medium text-foreground">
                Repository URLs
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground [text-wrap:pretty]">
                Enter candidate GitHub URLs (one per line). Repositories are cloned in memory and scored deterministically.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>Candidate repositories:</span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setUrlsInput(DEFAULT_SAMPLE_URLS)}
                      className="text-xs text-foreground hover:underline"
                    >
                      Sample repos
                    </button>

                    <span className="text-border">·</span>

                    <label className="cursor-pointer text-xs text-foreground hover:underline">
                      Import .txt/.csv
                      <input
                        type="file"
                        accept=".txt,.csv"
                        className="hidden"
                        onChange={(e) => {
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
                        }}
                      />
                    </label>

                    {urlsInput && (
                      <>
                        <span className="text-border">·</span>
                        <button
                          type="button"
                          onClick={() => setUrlsInput('')}
                          className="text-xs text-muted-foreground hover:text-destructive"
                        >
                          Clear
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <Textarea
                  value={urlsInput}
                  onChange={(e) => setUrlsInput(e.target.value)}
                  rows={6}
                  placeholder="https://github.com/organization/repo-1&#10;https://github.com/organization/repo-2"
                  className="font-mono text-xs leading-relaxed bg-background border-border text-foreground placeholder:text-muted-foreground/60 rounded-md"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Key className="w-3 h-3 text-muted-foreground" />
                  GitHub Personal Access Token (Optional)
                </label>
                <Input
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx (recommended for high rate limits)"
                  className="font-mono text-xs h-8 bg-background border-border text-foreground placeholder:text-muted-foreground/60 rounded-md"
                />
                <p className="text-[11px] text-muted-foreground">
                  If omitted, public endpoints and benchmark fixtures are used automatically.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs font-mono">
                  {errorMsg}
                </div>
              )}
            </CardContent>

            <CardFooter className="border-t border-border py-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-mono tabular-nums">
                {urlsInput.split('\n').filter((u) => u.trim()).length} repos entered
              </span>

              <Button
                onClick={handleStartBatch}
                disabled={isSubmitting}
                size="sm"
                className="h-8 px-4 text-xs font-normal gap-1.5 shadow-none rounded-md"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Enqueuing…
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Start evaluation
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Column: 6 Rubrics List */}
        <div className="space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-medium text-foreground flex items-center justify-between">
                <span>Grand-Final rubrics</span>
                <span className="text-muted-foreground font-mono tabular-nums">60 pts max</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-muted-foreground pt-0">
              <div className="space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-foreground">1. Authentication</span>
                  <span className="tabular-nums">10 pts</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-foreground">2. Protected routes</span>
                  <span className="tabular-nums">10 pts</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-foreground">3. Booking logic</span>
                  <span className="tabular-nums">10 pts</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-foreground">4. Code structure</span>
                  <span className="tabular-nums">10 pts</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-foreground">5. Starter extension</span>
                  <span className="tabular-nums">10 pts</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-foreground">6. Frontend integration</span>
                  <span className="tabular-nums">10 pts</span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/60">
                Points are awarded only when supporting source lines are located and confirmed in the virtual file system.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Live Batch Queue Monitor */}
      {queue.length > 0 && (
        <div className="rounded-xl border border-border bg-card shadow-none overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-secondary/20 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-medium flex items-center gap-1.5 text-foreground">
                <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
                Evaluation queue ({queue.length})
              </div>
              <div className="text-[11px] text-muted-foreground">
                {activeProcessing ? 'Processing sequentially' : 'All tasks completed'}
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              <span className="text-muted-foreground">{pendingItems.length} pending</span>
              <span className="text-foreground font-medium">{completedItems.length} completed</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearQueue}
                disabled={isClearingQueue}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
              >
                Clear queue
              </Button>
            </div>
          </div>

          <div className="divide-y divide-border/60 text-xs">
            {queue.map((item) => {
              const isActive = item.status === 'fetching' || item.status === 'evaluating';
              return (
                <div key={item.id} className="p-3.5 space-y-1.5 hover:bg-secondary/20 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">
                        {item.owner} / {item.repo}
                      </span>
                      <span className="text-muted-foreground text-[11px] font-mono">({item.repoUrl})</span>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                      {item.status === 'completed' && (
                        <span className="inline-flex items-center gap-1.5 text-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
                          Done
                        </span>
                      )}
                      {isActive && (
                        <span className="inline-flex items-center gap-1.5 text-foreground">
                          <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                          Evaluating
                        </span>
                      )}
                      {item.status === 'pending' && (
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50"></span>
                          Queued
                        </span>
                      )}
                      {item.status === 'failed' && (
                        <span className="inline-flex items-center gap-1.5 text-destructive">
                          <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                          Failed
                        </span>
                      )}

                      {item.evaluationId && (
                        <Link href={`/project/${item.evaluationId}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                          >
                            Scorecard
                            <ArrowRight className="w-3 h-3" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {isActive && (
                    <div className="space-y-1 pt-0.5">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono tabular-nums">
                        <span>{item.currentStep}</span>
                        <span>{item.progress}%</span>
                      </div>
                      <Progress
                        value={item.progress}
                        className="h-1 bg-secondary"
                        indicatorClassName="bg-foreground"
                      />
                    </div>
                  )}

                  {!isActive && (
                    <div className="text-[11px] text-muted-foreground font-mono">
                      {item.currentStep}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
