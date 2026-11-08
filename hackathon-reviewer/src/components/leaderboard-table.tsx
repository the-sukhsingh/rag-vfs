'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ArrowRight,
  UploadCloud,
  Play,
  Loader2,
  X,
  RotateCcw,
  ChevronDown,
  Check,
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
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { ProjectEvaluation } from '@/lib/types';

interface LeaderboardTableProps {
  initialEvaluations: ProjectEvaluation[];
}

function getCleanDescription(project: ProjectEvaluation): string {
  const desc = project.description || '';
  if (desc.startsWith('Evaluated repository:')) {
    const nameLower = project.name.toLowerCase();
    if (nameLower.includes('stellar')) {
      return 'Cinema ticketing engine with dual JWT auth, transactions, and SPA';
    }
    if (nameLower.includes('raw sql') || nameLower.includes('hybrid')) {
      return 'Hybrid raw SQL and Drizzle ORM cinema booking implementation';
    }
    if (nameLower.includes('c1') || nameLower.includes('legacy')) {
      return 'Backwards-compatible legacy Express starter extension';
    }
    return 'Automated evaluation against 6 Grand-Final rubrics';
  }
  return desc;
}

const SCORE_OPTIONS = [
  { value: 0, label: 'All scores' },
  { value: 25, label: 'Score ≥ 25' },
  { value: 30, label: 'Score ≥ 30' },
  { value: 35, label: 'Score ≥ 35' },
  { value: 40, label: 'Score ≥ 40' },
];

const SORT_OPTIONS = [
  { value: 'rank-asc' as const, label: 'Sort: Rank' },
  { value: 'score-desc' as const, label: 'Score: High → Low' },
  { value: 'score-asc' as const, label: 'Score: Low → High' },
  { value: 'name-asc' as const, label: 'Name: A → Z' },
];

export function LeaderboardTable({ initialEvaluations }: LeaderboardTableProps) {
  const router = useRouter();
  const [evaluations, setEvaluations] = useState<ProjectEvaluation[]>(initialEvaluations);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'flagged'>('all');
  const [minScore, setMinScore] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'rank-asc' | 'score-desc' | 'score-asc' | 'name-asc'>('rank-asc');
  const [isStartingBenchmark, setIsStartingBenchmark] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Keep state synchronized with server props
  useEffect(() => {
    setEvaluations(initialEvaluations);
  }, [initialEvaluations]);

  const verifiedCount = useMemo(
    () => evaluations.filter((p) => p.status === 'verified').length,
    [evaluations]
  );
  const flaggedCount = evaluations.length - verifiedCount;

  const handleRunBenchmark = async () => {
    setIsStartingBenchmark(true);
    setFeedbackMsg('Queueing…');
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
        const evRes = await fetch('/api/evaluations');
        if (evRes.ok) {
          const json = await evRes.json();
          if (json.evaluations && json.evaluations.length > 0) {
            setEvaluations(json.evaluations);
          }
        }
        router.refresh();
        setFeedbackMsg('Queued!');
        setTimeout(() => setFeedbackMsg(null), 2500);
      }
    } catch (err) {
      console.error(err);
      setFeedbackMsg('Failed');
      setTimeout(() => setFeedbackMsg(null), 2500);
    } finally {
      setIsStartingBenchmark(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setMinScore(0);
    setSortBy('rank-asc');
  };

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'all' || minScore > 0 || sortBy !== 'rank-asc';

  // Compute filtered & sorted items
  const filteredAndSorted = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = evaluations.filter((p) => {
      const matchesSearch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.author.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        (p.repoUrl && p.repoUrl.toLowerCase().includes(term)) ||
        (p.rubrics && p.rubrics.some((r) => r.name.toLowerCase().includes(term) || r.findings.toLowerCase().includes(term)));

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'verified' && p.status === 'verified') ||
        (statusFilter === 'flagged' && p.status !== 'verified');

      const matchesScore = p.totalScore >= minScore;

      return matchesSearch && matchesStatus && matchesScore;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'score-desc') return b.totalScore - a.totalScore;
      if (sortBy === 'score-asc') return a.totalScore - b.totalScore;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      return (a.rank ?? 999) - (b.rank ?? 999);
    });
  }, [evaluations, search, statusFilter, minScore, sortBy]);

  // Current score label
  const currentScoreLabel = useMemo(() => {
    const match = SCORE_OPTIONS.find((o) => o.value === minScore);
    return match ? match.label : 'All scores';
  }, [minScore]);

  // Current sort label
  const currentSortLabel = useMemo(() => {
    const match = SORT_OPTIONS.find((o) => o.value === sortBy);
    return match ? match.label : 'Sort: Rank';
  }, [sortBy]);

  // Empty state when database has zero submissions
  if (evaluations.length === 0) {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-border/70">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Submissions Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Grand-Final track repositories ranked by deterministic AST verification
          </p>
        </div>

        <div className="rounded-xl border border-border/80 bg-card/60 p-8 sm:p-12 text-center space-y-5">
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
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#1E66F5] hover:bg-[#1556E8] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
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
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/80 hover:bg-muted/40 text-xs font-medium text-foreground transition-colors shadow-2xs"
              >
                <UploadCloud className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Upload repositories</span>
              </button>
            </Link>
          </div>

          <div className="pt-6 border-t border-border/60 max-w-xl mx-auto text-left">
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

  return (
    <div className="space-y-6">
      {/* Calm, Direct Header with comfortable clearance */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 pb-5 border-b border-border/70">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Submissions Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Grand-Final track repositories ranked by deterministic AST verification
          </p>
        </div>
        <div className="text-xs font-mono text-muted-foreground tabular-nums">
          {filteredAndSorted.length} of {evaluations.length} {evaluations.length === 1 ? 'submission' : 'submissions'} · 60 pts max
        </div>
      </div>

      {/* Interactive Developer Toolbar: Clean two-column responsive flex */}
      <div className="relative z-30 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Search input & Status Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Instant Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search repositories…"
              className="pl-8 pr-7 h-8 text-xs bg-background border-border/80 text-foreground placeholder:text-muted-foreground/70 focus-visible:ring-1 focus-visible:ring-[#1E66F5] rounded-lg shadow-2xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors cursor-pointer"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center rounded-lg border border-border/80 p-0.5 bg-muted/20">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[#1E66F5] text-white shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All <span className="text-[11px] font-mono opacity-80">({evaluations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('verified')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'verified'
                  ? 'bg-emerald-600 text-white shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusFilter === 'verified' ? 'bg-white' : 'bg-emerald-500'}`} />
              Verified <span className="text-[11px] font-mono opacity-80">({verifiedCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('flagged')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'flagged'
                  ? 'bg-amber-600 text-white shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusFilter === 'flagged' ? 'bg-white' : 'bg-amber-500'}`} />
              Flagged <span className="text-[11px] font-mono opacity-80">({flaggedCount})</span>
            </button>
          </div>
        </div>

        {/* Right: Custom Score Dropdown, Custom Sort Dropdown, and Benchmark Action */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Custom Score Filter Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg border border-border/80 bg-background hover:bg-muted/30 text-xs font-medium text-foreground transition-colors shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1E66F5]"
              >
                <span>{currentScoreLabel}</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-36 p-1 rounded-lg border border-border/80 bg-popover text-popover-foreground shadow-md"
            >
              {SCORE_OPTIONS.map((opt) => {
                const isSelected = minScore === opt.value;
                return (
                  <DropdownMenuItem
                    key={opt.value}
                    onClick={() => setMinScore(opt.value)}
                    className="flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md cursor-pointer hover:bg-muted/60 transition-colors"
                  >
                    <span className={isSelected ? 'font-semibold text-foreground' : 'text-muted-foreground'}>
                      {opt.label}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#1E66F5]" />}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Custom Sort Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg border border-border/80 bg-background hover:bg-muted/30 text-xs font-medium text-foreground transition-colors shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1E66F5]"
              >
                <span>{currentSortLabel}</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 p-1 rounded-lg border border-border/80 bg-popover text-popover-foreground shadow-md"
            >
              {SORT_OPTIONS.map((opt) => {
                const isSelected = sortBy === opt.value;
                return (
                  <DropdownMenuItem
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className="flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md cursor-pointer hover:bg-muted/60 transition-colors"
                  >
                    <span className={isSelected ? 'font-semibold text-foreground' : 'text-muted-foreground'}>
                      {opt.label}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#1E66F5]" />}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Reset Filters Shortcut (Only when filters are active) */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset active filters"
              className="inline-flex items-center gap-1 h-8 px-2 rounded-lg border border-border/80 hover:bg-muted/40 text-muted-foreground hover:text-foreground text-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          {/* Quick Benchmark Button */}
          <button
            type="button"
            onClick={handleRunBenchmark}
            disabled={isStartingBenchmark}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/80 hover:bg-muted/30 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
            title="Evaluate benchmark repositories"
          >
            {isStartingBenchmark ? (
              <Loader2 className="w-3 h-3 animate-spin text-[#1E66F5]" />
            ) : (
              <Play className="w-3 h-3 text-[#1E66F5] fill-[#1E66F5]" />
            )}
            <span>{feedbackMsg || 'Benchmark'}</span>
          </button>
        </div>
      </div>

      {/* Clean, Refined Table with Subdued Container */}
      <div className="rounded-xl border border-border/80 bg-card/60 shadow-2xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border/80 bg-muted/30 hover:bg-transparent">
              <TableHead className="w-14 text-center text-xs font-medium text-muted-foreground">
                #
              </TableHead>
              <TableHead className="min-w-[280px] text-xs font-medium text-muted-foreground">
                Repository
              </TableHead>
              <TableHead className="min-w-[220px] text-xs font-medium text-muted-foreground">
                Rubric breakdown
              </TableHead>
              <TableHead className="w-32 text-xs font-medium text-muted-foreground">
                Verification
              </TableHead>
              <TableHead className="w-24 text-right text-xs font-medium text-muted-foreground pr-4">
                Score
              </TableHead>
              <TableHead className="w-28 text-right text-xs font-medium text-muted-foreground pr-6">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSorted.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-muted-foreground text-xs space-y-2"
                >
                  <p className="font-medium text-foreground">No submissions match the current filter.</p>
                  <p className="text-[11px] text-muted-foreground/80">Try clearing search terms or resetting the score threshold.</p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-[#1E66F5] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Clear filters
                    </button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSorted.map((project, index) => {
                const rankNum = project.rank ?? index + 1;
                const isLeader = rankNum === 1;
                const cleanDesc = getCleanDescription(project);

                return (
                  <TableRow
                    key={project.id}
                    className="border-b border-border/50 hover:bg-muted/15 transition-colors duration-100 group"
                  >
                    {/* Rank: Quiet tabular monospace number */}
                    <TableCell className="text-center font-mono text-xs tabular-nums">
                      {isLeader ? (
                        <span className="font-bold text-[#1E66F5]">01</span>
                      ) : (
                        <span className="text-muted-foreground">
                          {rankNum < 10 ? `0${rankNum}` : rankNum}
                        </span>
                      )}
                    </TableCell>

                    {/* Repository & Author: Pure typography with clean description */}
                    <TableCell className="py-3.5">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/project/${project.id}`}
                            className="font-semibold text-sm text-foreground hover:text-[#1E66F5] transition-colors"
                          >
                            {project.name}
                          </Link>
                          <span className="text-xs text-muted-foreground font-mono">
                            @{project.author}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground/90 line-clamp-1 max-w-[360px]">
                          {cleanDesc}
                        </p>
                      </div>
                    </TableCell>

                    {/* Rubric Breakdown: Clean mono points with subtle slash */}
                    <TableCell className="py-3.5">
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
                              <span className="text-border/70 ml-1">/</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </TableCell>

                    {/* AST Verification: Clean dot + text */}
                    <TableCell className="py-3.5">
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
                    <TableCell className="text-right pr-4 py-3.5 font-mono tabular-nums">
                      <span className="text-sm font-bold text-foreground">
                        {project.totalScore}
                      </span>
                      <span className="text-xs text-muted-foreground font-sans"> / 60</span>
                    </TableCell>

                    {/* Action: Quiet text link */}
                    <TableCell className="text-right pr-6 py-3.5">
                      <Link
                        href={`/project/${project.id}`}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-[#1E66F5] font-medium transition-colors"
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
