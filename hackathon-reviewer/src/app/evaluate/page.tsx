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
  ShieldCheck,
  FolderGit2,
  Key,
  Layers,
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
  const [urlsInput, setUrlsInput] = useState<string>(DEFAULT_SAMPLE_URLS);
  const [githubToken, setGithubToken] = useState<string>('');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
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
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Badge variant="indigo" className="gap-1 font-mono text-[10px]">
            <Sparkles className="w-3 h-3" />
            Organizer Workflow
          </Badge>
          <Badge variant="secondary" className="font-mono text-[10px]">
            Concurrency: 1 Repo / Batch
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1 flex items-center gap-2">
          <UploadCloud className="w-7 h-7 text-indigo-400" />
          Batch GitHub Repository Ingestion & Reviewer
        </h1>

        <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl leading-relaxed">
          Upload a list of candidate GitHub repositories. The engine fetches trees, mounts code into an isolated in-memory Virtual File System, executes semantic macro-routing, inspects source lines (<code className="text-zinc-300 font-mono">ls</code>, <code className="text-zinc-300 font-mono">grep</code>, <code className="text-zinc-300 font-mono">cat</code>), and cross-checks all claims with the anti-hallucination verification harness.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-zinc-800 shadow-xl">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-zinc-300" />
                Upload Repository URLs
              </CardTitle>
              <CardDescription className="text-xs">
                Paste one GitHub repository URL per line. Repositories will be processed sequentially (rate-limit: 1 at a time).
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                  GitHub URLs (1 per line)
                </label>
                <Textarea
                  value={urlsInput}
                  onChange={(e) => setUrlsInput(e.target.value)}
                  rows={6}
                  placeholder="https://github.com/organization/repo-1&#10;https://github.com/organization/repo-2"
                  className="font-mono text-xs leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-zinc-400" />
                  GitHub Personal Access Token (Optional)
                </label>
                <Input
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx (Prevents API rate limiting)"
                  className="font-mono text-xs"
                />
                <p className="text-[11px] text-zinc-500 font-mono">
                  If omitted, public endpoints and high-fidelity local mirrors are used automatically.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-mono">
                  {errorMsg}
                </div>
              )}
            </CardContent>

            <CardFooter className="border-t border-zinc-800/60 pt-4 flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 font-mono">
                {urlsInput.split('\n').filter((u) => u.trim()).length} repos ready
              </span>

              <Button
                variant="primary"
                onClick={handleStartBatch}
                disabled={isSubmitting}
                className="gap-2 font-semibold text-xs shadow-md shadow-indigo-600/30"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enqueuing...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Start Batch Evaluation
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Column: Rate Limit & Settings Info */}
        <div className="space-y-6">
          <Card className="border-zinc-800 bg-zinc-950/50 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono uppercase tracking-wider flex items-center gap-2 text-zinc-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Grand-Final Standard
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-zinc-400 leading-relaxed">
              <p>Each repository is evaluated across 6 core technical rubrics (max 60 points):</p>
              <ul className="space-y-1.5 font-mono text-[11px] list-disc list-inside text-zinc-300">
                <li>Authentication (10 pts)</li>
                <li>Protected Routes (10 pts)</li>
                <li>Booking Logic Correctness (10 pts)</li>
                <li>Code Structure (10 pts)</li>
                <li>Starter Extension (10 pts)</li>
                <li>Frontend Bonus (10 pts)</li>
              </ul>
              <div className="pt-2 border-t border-zinc-800/60 text-[11px] text-zinc-500 font-mono">
                All claims cross-referenced with exact file line numbers in VFS.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Live Batch Execution Monitor */}
      {queue.length > 0 && (
        <Card className="border-zinc-800 shadow-xl overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/40 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base flex items-center gap-2 font-mono">
                <Terminal className="w-4 h-4 text-indigo-400" />
                Live Batch Queue Monitor ({queue.length} Total)
              </CardTitle>
              <CardDescription className="text-xs font-mono">
                {activeProcessing ? 'Processing repository 1-by-1' : 'All queued tasks completed'}
              </CardDescription>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <Badge variant="secondary">
                {pendingItems.length} Pending
              </Badge>
              <Badge variant="success">
                {completedItems.length} Completed
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-800/60 font-mono text-xs">
            {queue.map((item) => {
              const isActive = item.status === 'fetching' || item.status === 'evaluating';
              return (
                <div key={item.id} className="p-5 space-y-3 hover:bg-zinc-900/30 transition">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-zinc-400" />
                      <span className="font-bold text-zinc-200">
                        {item.owner} / {item.repo}
                      </span>
                      <span className="text-zinc-500 text-[11px]">({item.repoUrl})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.status === 'completed' && (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Completed
                        </Badge>
                      )}
                      {isActive && (
                        <Badge variant="indigo" className="gap-1 animate-pulse">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Evaluating
                        </Badge>
                      )}
                      {item.status === 'pending' && (
                        <Badge variant="secondary" className="gap-1">
                          <Clock className="w-3 h-3" />
                          Queued
                        </Badge>
                      )}
                      {item.status === 'failed' && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Failed
                        </Badge>
                      )}

                      {item.evaluationId && (
                        <Link href={`/project/${item.evaluationId}`}>
                          <Button variant="secondary" size="sm" className="gap-1 text-xs">
                            View Scorecard
                            <ArrowRight className="w-3 h-3" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Progress bar and step */}
                  {isActive && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-zinc-400">
                        <span className="text-indigo-400">{item.currentStep}</span>
                        <span>{item.progress}%</span>
                      </div>
                      <Progress value={item.progress} className="h-1.5" />
                    </div>
                  )}

                  {!isActive && (
                    <div className="text-[11px] text-zinc-500">
                      {item.currentStep}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
