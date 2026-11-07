import Link from 'next/link';
import { UploadCloud, FolderGit2, Award, ShieldCheck, Zap, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LeaderboardTable } from '@/components/leaderboard-table';
import { getAllEvaluations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const evaluations = await getAllEvaluations();
  const totalProjects = evaluations.length;
  const verifiedCount = evaluations.filter((e) => e.status === 'verified').length;
  const avgScore = totalProjects
    ? Math.round(evaluations.reduce((acc, curr) => acc + curr.totalScore, 0) / totalProjects)
    : 0;

  return (
    <div className="space-y-8 font-sans">
      {/* Clean Developer Hero Section: Inter typography, tight tracking, clear hierarchy */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Badge variant="outline" className="font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase bg-secondary/80 border-border">
              Grand-Final Track
            </Badge>
            <span className="text-[11px] text-muted-foreground font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Deterministic VFS Anti-Hallucination
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight [text-wrap:balance]">
            Submissions Leaderboard
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed max-w-prose [text-wrap:pretty]">
            Autonomous multi-repo judge for Kiroween 2026. Repositories are mounted directly into in-memory virtual file systems, inspected with micro-terminal tools (<code className="font-mono text-xs bg-secondary border border-border px-1.5 py-0.5 rounded text-foreground">ls</code>, <code className="font-mono text-xs bg-secondary border border-border px-1.5 py-0.5 rounded text-foreground">grep</code>, <code className="font-mono text-xs bg-secondary border border-border px-1.5 py-0.5 rounded text-foreground">cat</code>), and cross-verified across 6 Grand-Final rubrics (60 pts max).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/rubrics">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-3.5 text-xs font-medium gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              Rubrics (60 pts)
            </Button>
          </Link>
          <Link href="/evaluate">
            <Button
              size="sm"
              className="h-9 pl-3.5 pr-4 text-xs font-medium gap-2 shadow-none"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Evaluate Repos
            </Button>
          </Link>
        </div>
      </div>

      {/* Clean Stat Cards with Micro-Icons & Tabular Numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Evaluated Repos</span>
            <div className="w-6 h-6 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FolderGit2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-foreground font-mono tabular-nums">
            {totalProjects} <span className="text-xs font-normal text-muted-foreground font-sans">Submissions</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Average Score</span>
            <div className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-foreground font-mono tabular-nums">
            {avgScore} <span className="text-xs font-normal text-muted-foreground font-sans">/ 60 pts</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Verified Proofs</span>
            <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
            {verifiedCount} <span className="text-xs font-normal text-muted-foreground font-sans">/ {totalProjects}</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">VFS Inspect Time</span>
            <div className="w-6 h-6 rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-foreground font-mono tabular-nums">
            &lt; 210ms <span className="text-xs font-normal text-muted-foreground font-sans">/ repo</span>
          </div>
        </div>
      </div>

      {/* Leaderboard Table Container */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <LeaderboardTable initialEvaluations={evaluations} />
      </div>
    </div>
  );
}
