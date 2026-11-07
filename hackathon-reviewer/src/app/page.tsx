import Link from 'next/link';
import { UploadCloud } from 'lucide-react';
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
      {/* Clean Developer Hero Section: Geist typography, tight tracking, clear hierarchy */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Badge variant="outline" className="font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase bg-secondary/60">
              Grand-Final Track
            </Badge>
            <span className="text-[11px] text-muted-foreground font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Deterministic VFS Anti-Hallucination
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-foreground leading-[1.1] [text-wrap:balance]">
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
              className="h-9 px-3.5 text-xs font-medium"
            >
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

      {/* Clean Stat Cards: 12px rounded, tabular-nums on values, zero drop shadow */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Evaluated Repos</div>
          <div className="text-xl sm:text-2xl font-semibold text-foreground mt-1 font-mono tabular-nums">{totalProjects} <span className="text-xs font-normal text-muted-foreground">Submissions</span></div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Average Score</div>
          <div className="text-xl sm:text-2xl font-semibold text-foreground mt-1 font-mono tabular-nums">{avgScore} <span className="text-xs font-normal text-muted-foreground">/ 60 pts</span></div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Verified Proofs</div>
          <div className="text-xl sm:text-2xl font-semibold text-emerald-600 dark:text-emerald-400 mt-1 font-mono tabular-nums">{verifiedCount} / {totalProjects}</div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 transition-[border-color] duration-150 ease-out hover:border-foreground/20">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">VFS Inspect Time</div>
          <div className="text-xl sm:text-2xl font-semibold text-foreground mt-1 font-mono tabular-nums">&lt; 210ms <span className="text-xs font-normal text-muted-foreground">/ repo</span></div>
        </div>
      </div>

      {/* Leaderboard Table Container */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <LeaderboardTable initialEvaluations={evaluations} />
      </div>
    </div>
  );
}
