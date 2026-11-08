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
} from 'lucide-react';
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

  // Quiet, informative empty state
  if (initialEvaluations.length === 0) {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-border/60">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Submissions Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Grand-Final track repositories ranked by deterministic AST verification
          </p>
        </div>

        <div className="rounded-xl border border-border/70 bg-card/40 p-8 sm:p-12 text-center space-y-5">
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-semibold text-foreground">
              No repositories evaluated yet
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Submit candidate repositories or evaluate the canonical benchmark track to generate verifiable AST scorecards.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleRunBenchmark}
              disabled={isStartingBenchmark}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-md bg-[#1E66F5] hover:bg-[#1556E8] text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {isStartingBenchmark ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Queueing benchmark…</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Evaluate benchmark track</span>
                </>
              )}
            </button>

            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-border/70 hover:bg-muted/40 text-xs font-medium text-foreground transition-colors"
              >
                <UploadCloud className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Upload repositories</span>
              </button>
            </Link>
          </div>

          <div className="pt-6 border-t border-border/50 max-w-xl mx-auto text-left">
            <div className="text-xs font-medium text-foreground mb-2">
              Grand-Final rubrics (10 pts each · 60 pts max)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground">
              <div>1. Authentication</div>
              <div>2. Route protection</div>
              <div>3. Booking logic</div>
              <div>4. Code structure</div>
              <div>5. Starter extension</div>
              <div>6. Frontend integration</div>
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
    <div className="space-y-4">
      {/* Calm, Direct Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-border/60">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Submissions Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Grand-Final track repositories ranked by deterministic AST verification
          </p>
        </div>
        <div className="text-xs font-mono text-muted-foreground tabular-nums">
          {initialEvaluations.length} evaluated · 60 pts max
        </div>
      </div>

      {/* Quiet Developer Toolbar: Search, plain status tabs, score selector, actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {/* Left: Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repositories…"
            className="pl-8 pr-7 h-8 text-xs bg-background border-border/70 text-foreground placeholder:text-muted-foreground/70 focus-visible:ring-1 rounded-md"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors"
              title="Clear search"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Right: Status tabs, score filter, actions */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs">
          {/* Status Tabs: Quiet segmented pill */}
          <div className="flex items-center rounded-lg border border-border/70 p-0.5 bg-muted/20">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-background text-foreground shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All <span className="text-[11px] font-mono opacity-70">({initialEvaluations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('verified')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'verified'
                  ? 'bg-background text-foreground shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Verified <span className="text-[11px] font-mono opacity-70">({verifiedCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('flagged')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'flagged'
                  ? 'bg-background text-foreground shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Flagged <span className="text-[11px] font-mono opacity-70">({flaggedCount})</span>
            </button>
          </div>

          {/* Score Selector */}
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            aria-label="Filter by minimum score"
            className="h-8 bg-background border border-border/70 rounded-md px-2 text-xs text-foreground focus:outline-none focus:border-border tabular-nums cursor-pointer"
          >
            <option value="0">All scores</option>
            <option value="35">Score ≥ 35</option>
            <option value="40">Score ≥ 40</option>
          </select>

          {/* Quick Benchmark Button */}
          <button
            type="button"
            onClick={handleRunBenchmark}
            disabled={isStartingBenchmark}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-border/70 hover:bg-muted/30 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            title="Evaluate benchmark repositories"
          >
            {isStartingBenchmark ? (
              <Loader2 className="w-3 h-3 animate-spin text-[#1E66F5]" />
            ) : (
              <Play className="w-3 h-3 text-[#1E66F5] fill-[#1E66F5]" />
            )}
            <span className="hidden sm:inline">Benchmark</span>
          </button>

          {/* Reset Action */}
          <button
            type="button"
            onClick={handleClearAll}
            disabled={isClearing}
            title="Clear stored evaluations"
            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-border/70 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 text-muted-foreground transition-colors cursor-pointer disabled:opacity-50"
          >
            {isClearing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Clean, Refined Table */}
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border/70 bg-muted/25 hover:bg-transparent">
              <TableHead className="w-12 text-center text-xs font-normal text-muted-foreground">
                #
              </TableHead>
              <TableHead className="min-w-[260px] text-xs font-normal text-muted-foreground">
                Repository
              </TableHead>
              <TableHead className="min-w-[220px] text-xs font-normal text-muted-foreground">
                Rubric breakdown
              </TableHead>
              <TableHead className="w-28 text-xs font-normal text-muted-foreground">
                Verification
              </TableHead>
              <TableHead className="w-20 text-right text-xs font-normal text-muted-foreground pr-3">
                Score
              </TableHead>
              <TableHead className="w-24 text-right text-xs font-normal text-muted-foreground pr-4">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-10 text-muted-foreground text-xs"
                >
                  No submissions match the current filter.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((project, index) => {
                const rankNum = project.rank ?? index + 1;
                const isLeader = rankNum === 1;

                return (
                  <TableRow
                    key={project.id}
                    className="border-b border-border/40 hover:bg-muted/15 transition-colors duration-100 group"
                  >
                    {/* Rank: Quiet tabular monospace number */}
                    <TableCell className="text-center font-mono text-xs tabular-nums">
                      {isLeader ? (
                        <span className="font-bold text-[#1E66F5]">#01</span>
                      ) : (
                        <span className="text-muted-foreground">
                          #{rankNum < 10 ? `0${rankNum}` : rankNum}
                        </span>
                      )}
                    </TableCell>

                    {/* Repository & Author: Pure typography */}
                    <TableCell className="py-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/project/${project.id}`}
                            className="font-medium text-sm text-foreground hover:text-[#1E66F5] transition-colors"
                          >
                            {project.name}
                          </Link>
                          <span className="text-xs text-muted-foreground font-mono">
                            @{project.author}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-[340px]">
                          {project.description}
                        </p>
                      </div>
                    </TableCell>

                    {/* Rubric Breakdown: Clean mono points with separator */}
                    <TableCell className="py-3">
                      <div
                        className="flex items-center gap-1 font-mono text-xs tabular-nums text-muted-foreground"
                        title="Rubric scores: Auth · Routes · Logic · Structure · Starter · Frontend (10 pts each)"
                      >
                        {project.rubrics.map((r, i) => (
                          <span
                            key={r.id}
                            title={`${r.name}: ${r.awardedPoints}/${r.maxPoints} pts`}
                            className={r.awardedPoints === 10 ? 'font-bold text-foreground' : ''}
                          >
                            {r.awardedPoints}
                            {i < project.rubrics.length - 1 && (
                              <span className="text-border ml-1">/</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </TableCell>

                    {/* AST Verification: Clean dot + text */}
                    <TableCell className="py-3">
                      {project.status === 'verified' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-foreground tabular-nums">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {project.verificationRate}% VFS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-600 dark:text-amber-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Flagged
                        </span>
                      )}
                    </TableCell>

                    {/* Total Score: Clean tabular figure */}
                    <TableCell className="text-right pr-3 py-3 font-mono tabular-nums">
                      <span className="text-sm font-semibold text-foreground">
                        {project.totalScore}
                      </span>
                      <span className="text-xs text-muted-foreground font-sans"> / 60</span>
                    </TableCell>

                    {/* Action: Quiet text link */}
                    <TableCell className="text-right pr-4 py-3">
                      <Link
                        href={`/project/${project.id}`}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
                      >
                        Scorecard
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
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
