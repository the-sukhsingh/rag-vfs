'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ArrowRight,
  UploadCloud,
  Play,
  Trash2,
  Loader2,
  X,
  BookOpen,
  GitBranch,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { ProjectEvaluation } from '@/lib/types';

interface LeaderboardTableProps {
  initialEvaluations: ProjectEvaluation[];
}

export function LeaderboardTable({ initialEvaluations }: LeaderboardTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'flagged'>('all');
  const [minScore, setMinScore] = useState<number>(0);
  const [isStartingBenchmark, setIsStartingBenchmark] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const handleRunBenchmark = async () => {
    setIsStartingBenchmark(true);
    try {
      const res = await fetch('/api/queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          urls: [
            'https://github.com/preetjain2200/stellar-tickets',
            'https://github.com/cinema-starter/c1-express-legacy',
            'https://github.com/c3-drizzle-sqlite/raw-sql-hybrid',
          ],
        }),
      });
      if (res.ok) {
        router.push('/evaluate');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsStartingBenchmark(false);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Are you sure you want to delete all evaluated projects from the database?')) {
      return;
    }
    setIsClearing(true);
    try {
      const res = await fetch('/api/evaluations', { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsClearing(false);
    }
  };

  const verifiedCount = useMemo(
    () => initialEvaluations.filter((p) => p.status === 'verified').length,
    [initialEvaluations]
  );
  const flaggedCount = initialEvaluations.length - verifiedCount;

  // Empty state aligned with Hero Section UI direction
  if (initialEvaluations.length === 0) {
    return (
      <div className="w-full">
        {/* Compact Integrated Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:px-6 border-b border-slate-200/90 dark:border-border/80 bg-white dark:bg-card">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border border-slate-200/90 dark:border-border/80 bg-slate-50 dark:bg-secondary/40 text-[11px] font-mono text-slate-600 dark:text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Kiroween 2026</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="text-[#1E66F5] font-semibold">Grand-Final Standings</span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Submissions Leaderboard
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href="/rubrics">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold border border-slate-200/90 dark:border-border/80 bg-white dark:bg-background hover:bg-slate-50 dark:hover:bg-secondary/60 text-slate-700 dark:text-slate-200 shadow-2xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                <span>Rubrics (60 pts)</span>
              </button>
            </Link>
            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-semibold bg-[#1E66F5] hover:bg-[#1556E8] text-white shadow-2xs transition-colors"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Evaluate Repos</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Empty Content */}
        <div className="p-8 sm:p-14 text-center space-y-8">
          <div className="max-w-xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-200/90 dark:border-border/80 bg-slate-50 dark:bg-card text-xs font-mono text-slate-600 dark:text-slate-300">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Benchmark Standings</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="text-[#1E66F5] font-semibold">Queue Initializer</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground [text-wrap:balance]">
              No repositories evaluated yet
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed [text-wrap:pretty]">
              Run the canonical 3-repo Grand-Final benchmark track or submit external candidate GitHub repositories to begin automated judging against the 6 Grand-Final rubrics (60 points maximum).
            </p>
          </div>

          {/* Tactile Resumely-style CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ColoredButton
              color="blue"
              size="lg"
              onClick={handleRunBenchmark}
              disabled={isStartingBenchmark}
              className="pl-5 pr-4"
            >
              {isStartingBenchmark ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  <span>Queueing Benchmark Track…</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current mr-1.5" />
                  <span>Evaluate Benchmark Track (3 Repos)</span>
                  <ChevronRight className="w-4 h-4 stroke-[2.2] ml-0.5" />
                </>
              )}
            </ColoredButton>

            <Link href="/evaluate">
              <ColoredButton
                color="neutral"
                size="lg"
                className="pl-5 pr-4"
              >
                <UploadCloud className="w-4 h-4 mr-1.5 text-slate-500" />
                <span>Submit Custom Repos</span>
                <ChevronRight className="w-4 h-4 stroke-[2] text-slate-400 ml-0.5" />
              </ColoredButton>
            </Link>
          </div>

          {/* Grand-Final Rubrics Mini-Cards Preview */}
          <div className="pt-8 border-t border-slate-200/80 dark:border-border/60 max-w-3xl mx-auto text-left space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-foreground">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#1E66F5]" />
                Grand-Final Evaluation Rubrics (10 pts each · 60 pts max)
              </span>
              <Link
                href="/rubrics"
                className="text-[#1E66F5] hover:underline font-mono text-[11px]"
              >
                View rubric formulas →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {[
                { id: '1', title: 'Authentication', desc: 'Dual JWT / Session cookies with bcrypt' },
                { id: '2', title: 'Route Protection', desc: 'Secure middleware & authorization gates' },
                { id: '3', title: 'Booking Logic', desc: 'Seat reservation, pricing & concurrency' },
                { id: '4', title: 'Code Structure', desc: 'Separation of concerns & type safety' },
                { id: '5', title: 'Starter Extension', desc: 'Clean evolution from baseline track' },
                { id: '6', title: 'Frontend Integration', desc: 'API contracts, reactive UI & error handling' },
              ].map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-slate-200/80 dark:border-border/70 bg-slate-50/70 dark:bg-card/50 p-3 space-y-1 hover:border-[#1E66F5]/40 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {r.id}. {r.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#1E66F5] font-semibold">
                      10 pts
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    {r.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filtered = initialEvaluations.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.author.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'verified' && p.status === 'verified') ||
      (statusFilter === 'flagged' && p.status !== 'verified');

    const matchesScore = p.totalScore >= minScore;

    return matchesSearch && matchesStatus && matchesScore;
  });

  return (
    <div className="w-full">
      {/* Compact Integrated Header matching Hero Section UI direction */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:px-6 border-b border-slate-200/90 dark:border-border/80 bg-white dark:bg-card">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border border-slate-200/90 dark:border-border/80 bg-slate-50 dark:bg-secondary/40 text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Kiroween 2026</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-[#1E66F5] font-semibold">Grand-Final Standings</span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Submissions Leaderboard
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/rubrics">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold border border-slate-200/90 dark:border-border/80 bg-white dark:bg-background hover:bg-slate-50 dark:hover:bg-secondary/60 text-slate-700 dark:text-slate-200 shadow-2xs transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>Rubrics (60 pts)</span>
            </button>
          </Link>
          <Link href="/evaluate">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-semibold bg-[#1E66F5] hover:bg-[#1556E8] text-white shadow-2xs transition-colors cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Evaluate Repos</span>
            </button>
          </Link>
        </div>
      </div>

      {/* Sleek Tactile Filter & Control Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 p-4 sm:p-5 border-b border-slate-200/90 dark:border-border/80 bg-slate-50/60 dark:bg-secondary/20">
        {/* Left: Search input with optical icon and clear button */}
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 dark:text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repository, author, or track…"
            className="pl-9 pr-8 h-9 text-xs bg-white dark:bg-background border-slate-200/90 dark:border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-[#1E66F5] rounded-full shadow-2xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded-full transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right: Tactile Filter Pills, Score Select & Reset Action */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs">
          {/* Status Tabs: Rounded tactile pills matching hero button aesthetic */}
          <div className="inline-flex items-center p-1 rounded-full bg-slate-200/60 dark:bg-card border border-slate-200/80 dark:border-border/80 shadow-2xs">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground'
              }`}
            >
              All{' '}
              <span className="tabular-nums font-mono text-[11px] opacity-75">
                ({initialEvaluations.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('verified')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'verified'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Verified{' '}
              <span className="tabular-nums font-mono text-[11px] opacity-75">
                ({verifiedCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('flagged')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'flagged'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Flagged{' '}
              <span className="tabular-nums font-mono text-[11px] opacity-75">
                ({flaggedCount})
              </span>
            </button>
          </div>

          {/* Minimum Score Filter */}
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            aria-label="Filter submissions by minimum score"
            className="h-9 bg-white dark:bg-background border border-slate-200/90 dark:border-border rounded-full px-3 text-xs text-foreground focus:outline-none focus:border-[#1E66F5] tabular-nums font-medium shadow-2xs cursor-pointer"
          >
            <option value="0">All Scores (0–60)</option>
            <option value="35">Score ≥ 35 pts</option>
            <option value="40">Score ≥ 40 (Top Tier)</option>
            <option value="50">Score ≥ 50 (Mastery)</option>
          </select>

          {/* Quick Benchmark Run Trigger */}
          <button
            type="button"
            onClick={handleRunBenchmark}
            disabled={isStartingBenchmark}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-border/80 bg-white dark:bg-background hover:border-[#1E66F5] text-slate-800 dark:text-foreground text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Enqueue canonical benchmark repositories for automated scoring"
          >
            {isStartingBenchmark ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1E66F5]" />
            ) : (
              <Play className="w-3.5 h-3.5 text-[#1E66F5] fill-[#1E66F5]" />
            )}
            <span className="hidden sm:inline">Run Benchmark</span>
          </button>

          {/* Clear / Reset Action */}
          <button
            type="button"
            onClick={handleClearAll}
            disabled={isClearing}
            title="Clear all stored evaluations from database"
            className="inline-flex items-center gap-1 h-9 px-2.5 rounded-full border border-transparent hover:border-rose-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400 text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {isClearing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span className="sr-only sm:not-sr-only text-[11px]">Reset</span>
          </button>
        </div>
      </div>

      {/* Clean, High-Contrast Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-slate-200/80 dark:border-border bg-slate-50/50 dark:bg-secondary/15">
              <TableHead className="w-16 text-center text-xs font-semibold text-slate-500 dark:text-muted-foreground uppercase tracking-wider">
                Rank
              </TableHead>
              <TableHead className="min-w-[280px] text-xs font-semibold text-slate-500 dark:text-muted-foreground uppercase tracking-wider">
                Repository &amp; Author
              </TableHead>
              <TableHead className="min-w-[240px] text-xs font-semibold text-slate-500 dark:text-muted-foreground uppercase tracking-wider">
                Rubrics (60 pts)
              </TableHead>
              <TableHead className="w-36 text-xs font-semibold text-slate-500 dark:text-muted-foreground uppercase tracking-wider">
                AST Verification
              </TableHead>
              <TableHead className="w-28 text-right text-xs font-semibold text-slate-500 dark:text-muted-foreground uppercase tracking-wider pr-4">
                Total Score
              </TableHead>
              <TableHead className="w-28 text-right text-xs font-semibold text-slate-500 dark:text-muted-foreground uppercase tracking-wider pr-6">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-slate-500 dark:text-muted-foreground text-xs"
                >
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                      No submissions match your current filter
                    </p>
                    <p className="text-[11px]">
                      Try clearing search terms or lowering the minimum score threshold.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((project, index) => {
                const rankNum = project.rank ?? index + 1;
                const isTop1 = rankNum === 1;
                const isTop2 = rankNum === 2;
                const isTop3 = rankNum === 3;

                return (
                  <TableRow
                    key={project.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-secondary/30 transition-colors duration-150 border-slate-100 dark:border-border/60 group"
                  >
                    {/* Rank: Distinct badges for podium positions */}
                    <TableCell className="text-center">
                      {isTop1 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#1E66F5] text-white font-mono font-extrabold text-xs shadow-xs">
                          #1
                        </span>
                      ) : isTop2 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono font-bold text-xs">
                          #2
                        </span>
                      ) : isTop3 ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 font-mono font-bold text-xs border border-amber-500/20">
                          #3
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-slate-500 dark:text-muted-foreground tabular-nums font-medium">
                          #{rankNum}
                        </span>
                      )}
                    </TableCell>

                    {/* Repository & Author */}
                    <TableCell>
                      <div className="py-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/project/${project.id}`}
                            className="font-bold text-sm text-slate-900 dark:text-foreground group-hover:text-[#1E66F5] transition-colors hover:underline"
                          >
                            {project.name}
                          </Link>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-secondary text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                            <GitBranch className="w-3 h-3 text-slate-400" />
                            @{project.author}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 max-w-[380px] leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                    </TableCell>

                    {/* Rubric Breakdown: 6-part scores */}
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {project.rubrics.map((r, i) => (
                            <span
                              key={r.id}
                              title={`${r.name}: ${r.awardedPoints}/${r.maxPoints} pts`}
                              className={`px-1 py-0.5 rounded text-[11px] ${
                                r.awardedPoints === 10
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-bold'
                                  : r.awardedPoints >= 7
                                  ? 'bg-slate-100 dark:bg-card text-slate-800 dark:text-slate-200 font-medium'
                                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                              }`}
                            >
                              {r.awardedPoints}
                              {i < project.rubrics.length - 1 && (
                                <span className="text-slate-300 dark:text-slate-600 ml-1">·</span>
                              )}
                            </span>
                          ))}
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-mono">
                          Auth · Routes · Logic · Structure · Starter · Front
                        </div>
                      </div>
                    </TableCell>

                    {/* AST Verification Badge */}
                    <TableCell>
                      {project.status === 'verified' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {project.verificationRate}% VFS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/40 shadow-2xs">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Flagged
                        </span>
                      )}
                    </TableCell>

                    {/* Total Score with mini progress gauge */}
                    <TableCell className="text-right pr-4 font-mono tabular-nums">
                      <div className="space-y-1">
                        <div className="text-base font-extrabold text-slate-900 dark:text-foreground">
                          {project.totalScore}{' '}
                          <span className="text-xs font-normal text-slate-500 dark:text-muted-foreground font-sans">
                            / 60
                          </span>
                        </div>
                        <div className="w-16 h-1.5 rounded-full bg-slate-100 dark:bg-card ml-auto overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              project.totalScore >= 50
                                ? 'bg-[#1E66F5]'
                                : project.totalScore >= 35
                                ? 'bg-sky-500'
                                : 'bg-amber-500'
                            }`}
                            style={{
                              width: `${Math.min(100, Math.round((project.totalScore / 60) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    {/* Action: Scorecard Button */}
                    <TableCell className="text-right pr-6">
                      <Link href={`/project/${project.id}`}>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card hover:border-[#1E66F5] hover:text-[#1E66F5] dark:hover:border-[#1E66F5] dark:hover:text-[#1E66F5] text-slate-800 dark:text-slate-200 shadow-2xs transition-all cursor-pointer group-hover:shadow-xs"
                        >
                          <span>Scorecard</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
