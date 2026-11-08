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
  ChevronDown,
  Check,
  SlidersHorizontal,
  ArrowUpDown,
} from 'lucide-react';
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
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ColoredButton } from '@/components/ui/colored-button';
import { cn } from '@/lib/utils';
import { ProjectEvaluation } from '@/lib/types';
import { useHackathon } from '@/contexts/hackathon-context';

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
  { value: 0, label: 'All scores', shortLabel: 'All scores' },
  { value: 25, label: 'Score ≥ 25', shortLabel: '≥ 25 pts' },
  { value: 30, label: 'Score ≥ 30', shortLabel: '≥ 30 pts' },
  { value: 35, label: 'Score ≥ 35', shortLabel: '≥ 35 pts' },
  { value: 40, label: 'Score ≥ 40', shortLabel: '≥ 40 pts' },
];

const SORT_OPTIONS = [
  { value: 'rank-asc' as const, label: 'Rank (Default)', shortLabel: 'Rank' },
  { value: 'score-desc' as const, label: 'Score: High → Low', shortLabel: 'Score ↓' },
  { value: 'score-asc' as const, label: 'Score: Low → High', shortLabel: 'Score ↑' },
  { value: 'name-asc' as const, label: 'Name: A → Z', shortLabel: 'Name A–Z' },
];

export function LeaderboardTable({ initialEvaluations }: LeaderboardTableProps) {
  const router = useRouter();
  const { activeHackathon } = useHackathon();
  const [evaluations, setEvaluations] = useState<ProjectEvaluation[]>(initialEvaluations);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'flagged'>('all');
  const [minScore, setMinScore] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'rank-asc' | 'score-desc' | 'score-asc' | 'name-asc'>('rank-asc');
  const [isStartingBenchmark, setIsStartingBenchmark] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Sync state with server props or hackathon switch
  useEffect(() => {
    setEvaluations(initialEvaluations);
  }, [initialEvaluations]);

  // Fetch evaluations when active hackathon changes
  useEffect(() => {
    if (!activeHackathon?.id) return;
    const fetchForHackathon = async () => {
      try {
        const evRes = await fetch(`/api/evaluations?hackathonId=${encodeURIComponent(activeHackathon.id)}`);
        if (evRes.ok) {
          const json = await evRes.json();
          if (json.success && Array.isArray(json.evaluations)) {
            setEvaluations(json.evaluations);
          }
        }
      } catch {}
    };
    fetchForHackathon();
  }, [activeHackathon?.id]);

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
          hackathonId: activeHackathon.id,
        }),
      });

      if (res.ok) {
        const evRes = await fetch(`/api/evaluations?hackathonId=${encodeURIComponent(activeHackathon.id)}`);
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

  // Filter states
  const isScoreFiltered = minScore > 0;
  const isSortCustom = sortBy !== 'rank-asc';

  const scoreMatchingCount = useMemo(
    () => evaluations.filter((p) => p.totalScore >= minScore).length,
    [evaluations, minScore]
  );

  // Current score label
  const currentScoreLabel = useMemo(() => {
    const match = SCORE_OPTIONS.find((o) => o.value === minScore);
    return match ? match.label : 'All scores';
  }, [minScore]);

  // Current sort labels
  const currentSortItem = useMemo(() => {
    return SORT_OPTIONS.find((o) => o.value === sortBy) ?? SORT_OPTIONS[0];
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
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-[#1E66F5] dark:text-blue-400 font-mono text-[11px] font-semibold border border-blue-200/60 dark:border-blue-900/40">
              {activeHackathon.name}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Submissions Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {activeHackathon.description || 'Repositories ranked by deterministic AST verification'}
          </p>
        </div>
        <div className="text-xs font-mono text-muted-foreground tabular-nums">
          {filteredAndSorted.length} of {evaluations.length} {evaluations.length === 1 ? 'submission' : 'submissions'} · 60 pts max
        </div>
      </div>

      {/* Interactive Filter Strip (Resumely Design Pattern) */}
      <div className="relative z-30 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Search pill input & Segmented Status pill */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Search Pill Input */}
          <div className="relative w-full sm:w-64">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search repositories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-8 pr-7 py-2 rounded-full bg-card/80 border border-border/70 focus:outline-none focus:ring-1 focus:ring-foreground/25 focus:border-foreground/30 text-foreground placeholder:text-muted-foreground/60 transition-colors shadow-2xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded-full transition-colors cursor-pointer"
                title="Clear search"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Segmented Status Control */}
          <div className="inline-flex items-center p-0.5 bg-muted/40 rounded-full border border-border/60 backdrop-blur-sm self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer select-none inline-flex items-center gap-1.5',
                statusFilter === 'all'
                  ? 'bg-background text-foreground shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <span>All</span>
              <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.2 rounded-full bg-muted/60">
                {evaluations.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('verified')}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer select-none inline-flex items-center gap-1.5',
                statusFilter === 'verified'
                  ? 'bg-background text-foreground shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span>Verified</span>
              <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.2 rounded-full bg-muted/60">
                {verifiedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('flagged')}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer select-none inline-flex items-center gap-1.5',
                statusFilter === 'flagged'
                  ? 'bg-background text-foreground shadow-2xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <span className="size-1.5 rounded-full bg-amber-500" />
              <span>Flagged</span>
              <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.2 rounded-full bg-muted/60">
                {flaggedCount}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Resumely-style Score filter pill, Sort pill, and Benchmark action */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Score Filter Dropdown Pill */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  'inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer select-none border outline-none focus-visible:ring-1 focus-visible:ring-foreground/20 active:scale-[0.98]',
                  isScoreFiltered
                    ? 'border-foreground/30 bg-muted/70 text-foreground ring-1 ring-foreground/10 shadow-2xs'
                    : 'border-border/70 bg-card/80 text-muted-foreground hover:text-foreground hover:bg-muted/40 shadow-2xs'
                )}
                title="Filter by score threshold"
              >
                <SlidersHorizontal className={cn('size-3 shrink-0 ', isScoreFiltered ? 'text-foreground' : 'text-muted-foreground')} />
                <span>{isScoreFiltered ? `≥ ${minScore} pts` : 'All scores'}</span>
                {isScoreFiltered ? (
                  <>
                    <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.2 rounded-full bg-muted/60">
                      {scoreMatchingCount}
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMinScore(0);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.stopPropagation();
                          setMinScore(0);
                        }
                      }}
                      className="size-3.5 rounded-full hover:bg-foreground/10 inline-flex items-center justify-center -mr-0.5 ml-0.5 transition-colors cursor-pointer"
                      title="Clear score filter"
                    >
                      <X className="size-2.5 text-muted-foreground hover:text-foreground" />
                    </span>
                  </>
                ) : (
                  <ChevronDown className="size-3 text-muted-foreground/70 ml-0.5 shrink-0" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-52 p-1.5 rounded-xl border-border/60 bg-popover/95 backdrop-blur-xl shadow-lg z-50 overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="flex items-center justify-between px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground border-b border-border/40 mb-1">
                <span>Filter by Score</span>
                {isScoreFiltered && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMinScore(0);
                    }}
                    className="text-[#1E66F5] hover:underline lowercase text-[10px] cursor-pointer"
                  >
                    reset
                  </button>
                )}
              </div>

              {SCORE_OPTIONS.map((opt) => {
                const isSelected = minScore === opt.value;
                const count = opt.value === 0 ? evaluations.length : evaluations.filter((p) => p.totalScore >= opt.value).length;
                return (
                  <DropdownMenuItem
                    key={opt.value}
                    onClick={() => setMinScore(opt.value)}
                    className={cn(
                      'flex items-center justify-between px-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors',
                      isSelected ? 'bg-muted/70 font-medium text-foreground' : 'hover:bg-muted/40 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'size-2 rounded-full shrink-0',
                          opt.value === 0
                            ? 'border border-muted-foreground/40 bg-muted/30'
                            : 'bg-[#1E66F5]'
                        )}
                      />
                      <span>{opt.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{count}</span>
                      <span className="size-3.5 flex items-center justify-center shrink-0">
                        {isSelected && <Check className="size-3.5 text-foreground shrink-0" />}
                      </span>
                    </div>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Sort Dropdown Pill */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  'inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer select-none border outline-none focus-visible:ring-1 focus-visible:ring-foreground/20 active:scale-[0.98]',
                  isSortCustom
                    ? 'border-foreground/30 bg-muted/70 text-foreground ring-1 ring-foreground/10 shadow-2xs'
                    : 'border-border/70 bg-card/80 text-muted-foreground hover:text-foreground hover:bg-muted/40 shadow-2xs'
                )}
                title="Sort submissions"
              >
                <ArrowUpDown className={cn('size-3 shrink-0', isSortCustom ? 'text-foreground' : 'text-muted-foreground')} />
                <span>{currentSortItem.shortLabel}</span>
                {isSortCustom ? (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSortBy('rank-asc');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        setSortBy('rank-asc');
                      }
                    }}
                    className="size-3.5 rounded-full hover:bg-foreground/10 inline-flex items-center justify-center -mr-0.5 ml-0.5 transition-colors cursor-pointer"
                    title="Reset sort"
                  >
                    <X className="size-2.5 text-muted-foreground hover:text-foreground" />
                  </span>
                ) : (
                  <ChevronDown className="size-3 text-muted-foreground/70 ml-0.5 shrink-0" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-52 p-1.5 rounded-xl border-border/60 bg-popover/95 backdrop-blur-xl shadow-lg z-50 overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="flex items-center justify-between px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground border-b border-border/40 mb-1">
                <span>Sort by</span>
                {isSortCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSortBy('rank-asc');
                    }}
                    className="text-[#1E66F5] hover:underline lowercase text-[10px] cursor-pointer"
                  >
                    reset
                  </button>
                )}
              </div>

              {SORT_OPTIONS.map((opt) => {
                const isSelected = sortBy === opt.value;
                return (
                  <DropdownMenuItem
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={cn(
                      'flex items-center justify-between px-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors',
                      isSelected ? 'bg-muted/70 font-medium text-foreground' : 'hover:bg-muted/40 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span>{opt.label}</span>
                    <span className="size-3.5 flex items-center justify-center shrink-0">
                      {isSelected && <Check className="size-3.5 text-foreground shrink-0" />}
                    </span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Benchmark Action Button */}
          <ColoredButton
            color="blue"
            size="sm"
            onClick={handleRunBenchmark}
            disabled={isStartingBenchmark}
            className="h-8 px-4 rounded-full font-semibold gap-1.5 shadow-2xs active:scale-[0.97]"
            title="Evaluate benchmark repositories"
          >
            {isStartingBenchmark ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Play className="size-3 fill-current" />
            )}
            <span>{feedbackMsg || 'Benchmark'}</span>
          </ColoredButton>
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
              <TableHead className="min-w-[240px] text-xs font-medium text-muted-foreground">
                Rubric breakdown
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
                  colSpan={5}
                  className="text-center py-12 text-muted-foreground text-xs space-y-2"
                >
                  <p className="font-medium text-foreground">No submissions match the current filter.</p>
                  <p className="text-[11px] text-muted-foreground/80">Try clearing search terms or resetting the score threshold.</p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#1E66F5] hover:underline cursor-pointer"
                    >
                      <X className="size-3" /> Clear active filters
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
