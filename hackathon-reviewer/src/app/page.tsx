'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Award,
  UploadCloud,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  FolderGit2,
  Sparkles,
  ShieldCheck,
  Search,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LeaderboardTable } from '@/components/leaderboard-table';
import { ProjectEvaluation } from '@/lib/types';

export default function LeaderboardPage() {
  const [evaluations, setEvaluations] = useState<ProjectEvaluation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/evaluations')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.evaluations) {
          setEvaluations(data.evaluations);
        }
      })
      .catch((err) => {
        console.error('Failed to load evaluations:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalProjects = evaluations.length;
  const verifiedCount = evaluations.filter((e) => e.status === 'verified').length;
  const avgScore = Math.round(
    evaluations.reduce((acc, curr) => acc + curr.totalScore, 0) / (totalProjects || 1)
  );

  return (
    <div className="space-y-8">
      {/* Hero Card */}
      <Card className="border-zinc-800/80 bg-gradient-to-b from-zinc-900/60 to-zinc-950/80 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="indigo" className="gap-1.5 py-0.5">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Grand-Final Evaluation Track
              </Badge>
              <Badge variant="secondary" className="font-mono">
                Rate-Limit Batch Engine: 1/sec
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Autonomous Multi-Repo Hackathon Reviewer
            </h1>

            <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl leading-relaxed">
              Eliminates judge fatigue and hallucinations. Upload a batch of GitHub repositories to automatically run macro vector search and micro in-memory VFS tools (<code className="text-zinc-300 font-mono text-xs">ls</code>, <code className="text-zinc-300 font-mono text-xs">grep</code>, <code className="text-zinc-300 font-mono text-xs">cat</code>), generating 100% citation-backed scorecards across 6 Grand-Final rubrics (60 pts).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/evaluate">
              <Button variant="primary" size="lg" className="gap-2 font-semibold text-xs shadow-lg shadow-indigo-600/20">
                <UploadCloud className="w-4 h-4" />
                Upload Repo Batch
              </Button>
            </Link>
          </div>
        </div>

        {/* Aggregate Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-zinc-800/60 font-mono">
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Evaluated Repos</div>
            <div className="text-2xl font-bold text-white mt-1">{totalProjects} Projects</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Average Score</div>
            <div className="text-2xl font-bold text-indigo-400 mt-1">{avgScore}/60 pts</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Verified Proofs</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">{verifiedCount}/{totalProjects} Verified</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">VFS Inspection Speed</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">&lt; 210ms / repo</div>
          </div>
        </div>
      </Card>

      {/* Leaderboard Table Card */}
      <Card className="border-zinc-800/80 shadow-lg overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-zinc-800/80 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              Grand-Final Leaderboard Rankings
            </CardTitle>
            <CardDescription className="font-mono text-[11px]">
              Sorted deterministically by total awarded score across all 6 technical rubrics (Max: 60)
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/evaluate">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs font-mono">
                <UploadCloud className="w-3.5 h-3.5 text-indigo-400" />
                Add More Repos
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-400 font-mono text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
              Loading leaderboard rankings...
            </div>
          ) : (
            <LeaderboardTable initialEvaluations={evaluations} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
