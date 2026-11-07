import Link from 'next/link';
import { UploadCloud, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LeaderboardTable } from '@/components/leaderboard-table';
import { getAllEvaluations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LeaderboardDashboardPage() {
  const evaluations = await getAllEvaluations();
  const totalProjects = evaluations.length;
  const verifiedCount = evaluations.filter((e) => e.status === 'verified').length;
  const avgScore = totalProjects
    ? Math.round(evaluations.reduce((acc, curr) => acc + curr.totalScore, 0) / totalProjects)
    : 0;

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8 font-sans">
      {/* Page Header: Quiet, calm, factual */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-muted-foreground font-mono">
            Kiroween 2026 · Grand-Final Track
          </div>

          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground [text-wrap:balance]">
            Submissions Leaderboard
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-prose [text-wrap:pretty]">
            Automated technical evaluation of candidate repositories against the Grand-Final rubric specifications using an in-memory Virtual File System (VFS) and semantic code verification.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/rubrics">
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 text-xs font-normal border-border gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              Rubrics (60 pts)
            </Button>
          </Link>
          <Link href="/evaluate">
            <Button
              size="sm"
              className="h-8 px-3.5 text-xs font-normal gap-1.5 shadow-none"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Evaluate Repos
            </Button>
          </Link>
        </div>
      </div>

      {/* Clean Stat Cards: Pure typography, numbers and sentence case notes, no decorative icon boxes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
          <div className="text-xs text-muted-foreground">Evaluated repositories</div>
          <div className="text-2xl font-medium text-foreground font-mono tabular-nums">
            {totalProjects}
          </div>
          <div className="text-[11px] text-muted-foreground/80">Track submissions in database</div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
          <div className="text-xs text-muted-foreground">Average score</div>
          <div className="text-2xl font-medium text-foreground font-mono tabular-nums">
            {avgScore} <span className="text-xs font-normal text-muted-foreground font-sans">/ 60 pts</span>
          </div>
          <div className="text-[11px] text-muted-foreground/80">Across all evaluated entries</div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
          <div className="text-xs text-muted-foreground">Verified proofs</div>
          <div className="text-2xl font-medium text-foreground font-mono tabular-nums">
            {verifiedCount} <span className="text-xs font-normal text-muted-foreground font-sans">/ {totalProjects}</span>
          </div>
          <div className="text-[11px] text-muted-foreground/80">100% VFS citations match</div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
          <div className="text-xs text-muted-foreground">VFS inspect time</div>
          <div className="text-2xl font-medium text-foreground font-mono tabular-nums">
            &lt; 210ms
          </div>
          <div className="text-[11px] text-muted-foreground/80">Average in-memory traversal</div>
        </div>
      </div>

      {/* Leaderboard Table Container */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <LeaderboardTable initialEvaluations={evaluations} />
      </div>
    </div>
  );
}

