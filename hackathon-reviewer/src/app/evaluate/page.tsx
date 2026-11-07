'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UploadCloud,
  Terminal,
  Play,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  FolderGit2,
  Key,
  FileText,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
    <div className="max-w-5xl mx-auto space-y-8 font-sans">
      {/* Resend Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1.5">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs font-mono text-muted-foreground hover:text-foreground gap-1.5 mb-2 -ml-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" />
              Leaderboard
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight [text-wrap:balance]">
            Batch Repository Ingestion
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-prose [text-wrap:pretty]">
            Autonomous evaluation with deterministic Virtual File System (VFS) proof checks. Repositories are processed sequentially to guarantee reproducible scoring.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          <Badge variant="outline" className="text-[10px] font-normal text-muted-foreground border-border bg-secondary/80">
            Rate limit: 1 repo/sec
          </Badge>
          <Badge variant="outline" className="text-[10px] font-normal text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
            Zero Hallucination
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3.5">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <FolderGit2 className="w-4 h-4 text-muted-foreground stroke-[1.75]" />
                Target GitHub Repositories
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground [text-wrap:pretty]">
                Enter candidate GitHub URLs (one per line). The engine mounts source trees and runs multi-rubric verification.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                {/* Clean Button Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                  <span>Repository List:</span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setUrlsInput(DEFAULT_SAMPLE_URLS)}
                      className="h-6 px-2 text-[10px] font-mono gap-1 text-foreground"
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      Sample Track Repos
                    </Button>

                    <label className="cursor-pointer">
                      <div className="h-6 px-2 text-[10px] font-mono flex items-center gap-1 rounded-md border border-border bg-secondary/80 hover:bg-secondary text-foreground transition-colors">
                        <UploadCloud className="w-2.5 h-2.5" />
                        Import .txt/.csv
                      </div>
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
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setUrlsInput('')}
                        className="h-6 px-1.5 text-[10px] font-mono text-muted-foreground hover:text-destructive"
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>

                <Textarea
                  value={urlsInput}
                  onChange={(e) => setUrlsInput(e.target.value)}
                  rows={6}
                  placeholder="https://github.com/organization/repo-1&#10;https://github.com/organization/repo-2"
                  className="font-mono text-xs leading-relaxed bg-muted/20 border-border text-foreground placeholder:text-muted-foreground/60 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
                  <Key className="w-3 h-3 text-muted-foreground" />
                  GitHub Personal Access Token (Optional)
                </label>
                <Input
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx (recommended for private repos / high rate limits)"
                  className="font-mono text-xs h-9 bg-background border-border text-foreground placeholder:text-muted-foreground/60 rounded-lg"
                />
                <p className="text-[10px] text-muted-foreground font-mono">
                  If omitted, public GitHub API endpoints and benchmark fallbacks are used automatically.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/25 text-destructive text-xs font-mono">
                  {errorMsg}
                </div>
              )}
            </CardContent>

            <CardFooter className="border-t border-border py-3 flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground font-mono tabular-nums">
                {urlsInput.split('\n').filter((u) => u.trim()).length} repos prepared
              </span>

              <Button
                onClick={handleStartBatch}
                disabled={isSubmitting}
                size="sm"
                className="h-9 pl-3.5 pr-4 text-xs font-medium gap-2 shadow-none rounded-lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Enqueuing…
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Start Evaluation
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Column: 6 Grand-Final Rubrics Info Card */}
        <div className="space-y-6">
          <Card className="border-border bg-card shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-mono uppercase tracking-wider flex items-center justify-between text-foreground">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Grand-Final Rubrics
                </span>
                <span className="text-muted-foreground tabular-nums">60 pts Max</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-muted-foreground leading-relaxed pt-0">
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="p-2 rounded-lg bg-secondary/50 border border-border flex items-center justify-between">
                  <span className="font-semibold text-foreground">1. Auth Service</span>
                  <Badge variant="outline" className="text-[10px] tabular-nums">10 pts</Badge>
                </div>
                <div className="p-2 rounded-lg bg-secondary/50 border border-border flex items-center justify-between">
                  <span className="font-semibold text-foreground">2. Route Guards</span>
                  <Badge variant="outline" className="text-[10px] tabular-nums">10 pts</Badge>
                </div>
                <div className="p-2 rounded-lg bg-secondary/50 border border-border flex items-center justify-between">
                  <span className="font-semibold text-foreground">3. Booking Logic</span>
                  <Badge variant="outline" className="text-[10px] tabular-nums">10 pts</Badge>
                </div>
                <div className="p-2 rounded-lg bg-secondary/50 border border-border flex items-center justify-between">
                  <span className="font-semibold text-foreground">4. Code Architecture</span>
                  <Badge variant="outline" className="text-[10px] tabular-nums">10 pts</Badge>
                </div>
                <div className="p-2 rounded-lg bg-secondary/50 border border-border flex items-center justify-between">
                  <span className="font-semibold text-foreground">5. Starter Extension</span>
                  <Badge variant="outline" className="text-[10px] tabular-nums">10 pts</Badge>
                </div>
                <div className="p-2 rounded-lg bg-secondary/50 border border-border flex items-center justify-between">
                  <span className="font-semibold text-foreground">6. Frontend UI Bonus</span>
                  <Badge variant="outline" className="text-[10px] tabular-nums">10 pts</Badge>
                </div>
              </div>
              <div className="pt-2 border-t border-border text-[10px] text-muted-foreground font-mono">
                Evaluations quote and verify actual source lines directly from the in-memory Virtual File System.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Live Batch Queue Monitor */}
      {queue.length > 0 && (
        <div className="rounded-xl border border-border bg-card shadow-none overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border bg-muted/20 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold flex items-center gap-2 text-foreground font-mono tabular-nums">
                <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
                Evaluation Queue ({queue.length})
              </div>
              <div className="text-[11px] font-mono text-muted-foreground">
                {activeProcessing ? 'Processing sequentially (rate-limit: 1)' : 'All queued tasks completed'}
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <Badge variant="outline" className="text-[10px] border-border text-muted-foreground tabular-nums">
                {pendingItems.length} Pending
              </Badge>
              <Badge variant="success" className="text-[10px] tabular-nums">
                {completedItems.length} Completed
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearQueue}
                disabled={isClearingQueue}
                className="h-7 px-2.5 text-[11px] text-muted-foreground hover:text-destructive"
                title="Clear finished or failed queue items"
              >
                Clear Queue
              </Button>
            </div>
          </div>

          <div className="divide-y divide-border/60 font-mono text-xs">
            {queue.map((item) => {
              const isActive = item.status === 'fetching' || item.status === 'evaluating';
              return (
                <div key={item.id} className="p-4 space-y-2 hover:bg-muted/30 transition-colors duration-150 ease-out">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-muted-foreground shrink-0 stroke-[1.75]" />
                      <span className="font-semibold text-foreground">
                        {item.owner} / {item.repo}
                      </span>
                      <span className="text-muted-foreground text-[10px]">({item.repoUrl})</span>
                    </div>

                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      {item.status === 'completed' && (
                        <Badge variant="success" className="gap-1 text-[10px]">
                          <CheckCircle2 className="w-3 h-3 stroke-[2]" />
                          Done
                        </Badge>
                      )}
                      {isActive && (
                        <Badge variant="indigo" className="gap-1 text-[10px]">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Evaluating
                        </Badge>
                      )}
                      {item.status === 'pending' && (
                        <Badge variant="secondary" className="gap-1 text-[10px]">
                          <Clock className="w-3 h-3" />
                          Queued
                        </Badge>
                      )}
                      {item.status === 'failed' && (
                        <Badge variant="destructive" className="gap-1 text-[10px]">
                          <AlertCircle className="w-3 h-3 stroke-[2]" />
                          Failed
                        </Badge>
                      )}

                      {item.evaluationId && (
                        <Link href={`/project/${item.evaluationId}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2.5 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
                          >
                            Scorecard
                            <ArrowRight className="w-3 h-3" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {isActive && (
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
                        <span className="text-foreground">{item.currentStep}</span>
                        <span>{item.progress}%</span>
                      </div>
                      <Progress
                        value={item.progress}
                        className="h-1 bg-secondary"
                        indicatorClassName="bg-blue-600 dark:bg-[#3b9eff]"
                      />
                    </div>
                  )}

                  {!isActive && (
                    <div className="text-[10px] text-muted-foreground">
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
