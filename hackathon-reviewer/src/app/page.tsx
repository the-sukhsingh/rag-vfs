import Link from 'next/link';
import { UploadCloud, ShieldCheck, Cpu, ArrowUpRight } from 'lucide-react';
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
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border/60">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-[10px] font-normal tracking-wide text-muted-foreground uppercase">
              Grand-Final Track
            </Badge>
            <span className="text-[11px] text-muted-foreground font-mono">
              Deterministic VFS Anti-Hallucination
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Submissions Leaderboard
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
            Autonomous multi-repo judge. Repositories are mounted into in-memory virtual file systems, inspected with micro-terminal tools (<code className="font-mono text-xs">ls</code>, <code className="font-mono text-xs">grep</code>, <code className="font-mono text-xs">cat</code>), and cross-verified across 6 Grand-Final rubrics (60 pts max).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/rubrics">
            <Button variant="outline" size="sm" className="h-9 px-3 text-xs font-medium text-muted-foreground hover:text-foreground">
              Rubrics (60 pts)
            </Button>
          </Link>
          <Link href="/evaluate">
            <Button size="sm" className="h-9 px-3.5 text-xs font-medium gap-1.5 shadow-sm enabled:active:scale-[0.96] transition-transform duration-150 ease-out">
              <UploadCloud className="w-3.5 h-3.5" />
              Evaluate Repos
            </Button>
          </Link>
        </div>
      </div>

      {/* Subtle Summary Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Evaluated Repos</div>
          <div className="text-xl font-bold text-foreground mt-0.5 font-mono">{totalProjects} Submissions</div>
        </div>
        <div className="rounded-lg border border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Average Score</div>
          <div className="text-xl font-bold text-foreground mt-0.5 font-mono">{avgScore} <span className="text-xs font-normal text-muted-foreground">/ 60 pts</span></div>
        </div>
        <div className="rounded-lg border border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Verified Proofs</div>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 font-mono">{verifiedCount} / {totalProjects}</div>
        </div>
        <div className="rounded-lg border border-border/80 bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">VFS Inspect Time</div>
          <div className="text-xl font-bold text-foreground mt-0.5 font-mono">&lt; 210ms <span className="text-xs font-normal text-muted-foreground">/ repo</span></div>
        </div>
      </div>

      {/* Leaderboard Table Container */}
      <div className="rounded-xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
        <LeaderboardTable initialEvaluations={evaluations} />
      </div>
    </div>
  );
}
