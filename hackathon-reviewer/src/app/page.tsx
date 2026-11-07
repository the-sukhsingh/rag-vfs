import Link from 'next/link';
import { UploadCloud, ShieldCheck, Play, ArrowRight } from 'lucide-react';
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
    <div className="space-y-8">
      {/* Resend Hero Section: Editorial Serif headline, atmospheric depth, white CTA */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/[0.06]">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Badge variant="outline" className="font-mono text-[10px] font-medium tracking-wider text-[#888e90] uppercase border-white/[0.12] bg-[#101012]/60">
              Grand-Final Track
            </Badge>
            <span className="text-[11px] text-[#888e90] font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#11ff99]"></span>
              Deterministic VFS Anti-Hallucination
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#fcfdff] leading-[1.08]">
            Submissions Leaderboard
          </h1>

          <p className="text-sm text-[#888e90] leading-relaxed">
            Autonomous multi-repo judge for Kiroween 2026. Repositories are mounted directly into in-memory virtual file systems, inspected with micro-terminal tools (<code className="font-mono text-xs bg-[#101012] border border-white/[0.08] px-1.5 py-0.5 rounded text-[#fcfdff]">ls</code>, <code className="font-mono text-xs bg-[#101012] border border-white/[0.08] px-1.5 py-0.5 rounded text-[#fcfdff]">grep</code>, <code className="font-mono text-xs bg-[#101012] border border-white/[0.08] px-1.5 py-0.5 rounded text-[#fcfdff]">cat</code>), and cross-verified across 6 Grand-Final rubrics (60 pts max).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/rubrics">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-3.5 text-xs font-medium text-[#fcfdff] border-white/[0.14] hover:bg-white/[0.05]"
            >
              Rubrics (60 pts)
            </Button>
          </Link>
          <Link href="/evaluate">
            <Button
              size="sm"
              className="h-9 px-4 text-xs font-medium gap-2 bg-[#fcfdff] text-[#000000] hover:bg-[#f1f7fe] active:scale-[0.98] transition-all shadow-none"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Evaluate Repos
            </Button>
          </Link>
        </div>
      </div>

      {/* Resend Stat Cards: 12px rounded, #0a0a0c surface, translucent 1px hairlines, zero drop shadow */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-white/[0.08] bg-[#0a0a0c] p-4 transition-colors hover:border-white/[0.14]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#888e90]">Evaluated Repos</div>
          <div className="text-xl sm:text-2xl font-bold text-[#fcfdff] mt-1 font-mono">{totalProjects} <span className="text-xs font-normal text-[#888e90]">Submissions</span></div>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0a0a0c] p-4 transition-colors hover:border-white/[0.14]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#888e90]">Average Score</div>
          <div className="text-xl sm:text-2xl font-bold text-[#fcfdff] mt-1 font-mono">{avgScore} <span className="text-xs font-normal text-[#888e90]">/ 60 pts</span></div>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0a0a0c] p-4 transition-colors hover:border-white/[0.14]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#888e90]">Verified Proofs</div>
          <div className="text-xl sm:text-2xl font-bold text-[#11ff99] mt-1 font-mono">{verifiedCount} / {totalProjects}</div>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0a0a0c] p-4 transition-colors hover:border-white/[0.14]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#888e90]">VFS Inspect Time</div>
          <div className="text-xl sm:text-2xl font-bold text-[#fcfdff] mt-1 font-mono">&lt; 210ms <span className="text-xs font-normal text-[#888e90]">/ repo</span></div>
        </div>
      </div>

      {/* Leaderboard Table Container */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0a0a0c] overflow-hidden">
        <LeaderboardTable initialEvaluations={evaluations} />
      </div>
    </div>
  );
}
