'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  FolderGit2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  UploadCloud,
  Play,
  Trash2,
  Loader2,
  ShieldCheck,
  X,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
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

  // Clean empty state per Resend and better-ui
  if (initialEvaluations.length === 0) {
    return (
      <div className="p-8 sm:p-14 text-center space-y-8">
        <div className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center mx-auto text-muted-foreground shadow-sm">
          <FolderGit2 className="w-5 h-5 text-foreground stroke-[1.75]" />
        </div>

        <div className="max-w-xl mx-auto space-y-2.5">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground [text-wrap:balance]">
            No Repositories Evaluated Yet
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-prose mx-auto [text-wrap:pretty]">
            Upload candidate GitHub repositories to begin autonomous multi-repo judging. The evaluation engine mounts codebases into an in-memory Virtual File System (VFS), executes semantic macro-search, and deterministically scores each repository across the 6 Grand-Final rubrics (60 pts max).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/evaluate">
            <Button
              size="sm"
              className="h-9 pl-3.5 pr-4 text-xs font-medium gap-2 shadow-none"
            >
              <UploadCloud className="w-3.5 h-3.5 stroke-[1.75]" />
              Upload GitHub Repos
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRunBenchmark}
            disabled={isStartingBenchmark}
            className="h-9 px-4 text-xs font-medium gap-2"
          >
            {isStartingBenchmark ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Queueing Benchmark Track…
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Evaluate Benchmark Track Repos
              </>
            )}
          </Button>
        </div>

        <div className="pt-8 border-t border-border max-w-2xl mx-auto">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-3.5 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.75]" />
            Deterministic Grand-Final Evaluation Standard (60 pts max)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left font-mono text-[11px]">
            <div className="p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="font-semibold text-foreground">1. Auth (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Dual JWT, cookies, rotation</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="font-semibold text-foreground">2. Routes (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">requireAuth, bearer guards</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="font-semibold text-foreground">3. Logic (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Atomic locks, double-booking</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="font-semibold text-foreground">4. Structure (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">TypeScript, 4-layer pattern</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="font-semibold text-foreground">5. Starter Ext (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Legacy route preservation</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary/50 border border-border">
              <span className="font-semibold text-foreground">6. Frontend (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Seat grid SPA, silent refresh</p>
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
    <div>
      {/* Modern Developer Filter Bar: Segmented controls, clear search, fast pill filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-3.5 sm:px-5 sm:py-3 border-b border-border bg-muted/20">
        {/* Left: Search input with optical alignment and clear button */}
        <div className="relative w-full lg:w-72">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.75]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects, @authors…"
            className="pl-9 pr-8 h-8 text-xs font-mono bg-background border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-1"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors"
              title="Clear search"
            >
              <X className="w-3 h-3 stroke-[2]" />
            </button>
          )}
        </div>

        {/* Center/Right: Segmented Status Pills & Score Filters */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Segmented Status Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-secondary/80 border border-border text-xs font-mono">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                statusFilter === 'all'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All{' '}
              <span className="ml-1 text-[10px] text-muted-foreground tabular-nums">
                ({initialEvaluations.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('verified')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                statusFilter === 'verified'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Verified{' '}
              <span className="text-[10px] text-muted-foreground tabular-nums">
                ({verifiedCount})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('flagged')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                statusFilter === 'flagged'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              Flagged{' '}
              <span className="text-[10px] text-muted-foreground tabular-nums">
                ({flaggedCount})
              </span>
            </button>
          </div>

          {/* Min Score Filter Pills */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-secondary/80 border border-border text-xs font-mono">
            <button
              type="button"
              onClick={() => setMinScore(0)}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-colors ${
                minScore === 0
                  ? 'bg-background text-foreground font-medium shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Score: Any
            </button>
            <button
              type="button"
              onClick={() => setMinScore(35)}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-colors tabular-nums ${
                minScore === 35
                  ? 'bg-background text-foreground font-medium shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              ≥ 35
            </button>
            <button
              type="button"
              onClick={() => setMinScore(40)}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-colors tabular-nums ${
                minScore === 40
                  ? 'bg-background text-foreground font-medium shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              ≥ 40 (Top)
            </button>
          </div>

          {/* Clear / Reset Action */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            disabled={isClearing}
            title="Clear all stored evaluations from database"
            className="h-8 px-2.5 text-muted-foreground hover:text-destructive gap-1.5 text-[11px] font-mono ml-auto lg:ml-0"
          >
            {isClearing ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Trash2 className="w-3 h-3 stroke-[1.75]" />
            )}
            Reset
          </Button>
        </div>
      </div>

      {/* Clean Resend Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border bg-muted/10">
              <TableHead className="w-16 text-center text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Rank
              </TableHead>
              <TableHead className="min-w-[260px] text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Contender &amp; Repository
              </TableHead>
              <TableHead className="min-w-[340px] text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Rubric Breakdown (60 pts)
              </TableHead>
              <TableHead className="w-32 text-center text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                VFS Verification
              </TableHead>
              <TableHead className="w-28 text-right text-[11px] font-mono uppercase tracking-wider text-muted-foreground pr-6">
                Total Score
              </TableHead>
              <TableHead className="w-32 text-right text-[11px] font-mono uppercase tracking-wider text-muted-foreground pr-4">
                Inspection
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-muted-foreground font-mono text-xs"
                >
                  No submissions match the current search or filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((project) => {
                // Monogram avatar initials
                const initials = (project.name || project.author || 'P')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase();

                return (
                  <TableRow
                    key={project.id}
                    className="hover:bg-muted/40 transition-colors duration-150 ease-out border-border/80 group"
                  >
                    {/* Rank Column with Podium Badging */}
                    <TableCell className="text-center font-mono tabular-nums">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-semibold ${
                          project.rank === 1
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 shadow-xs'
                            : project.rank === 2
                            ? 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/25'
                            : project.rank === 3
                            ? 'bg-amber-700/10 text-amber-800 dark:text-amber-500 border border-amber-700/25'
                            : 'text-muted-foreground font-normal'
                        }`}
                      >
                        #{project.rank}
                      </span>
                    </TableCell>

                    {/* Contender & Project Column */}
                    <TableCell>
                      <div className="flex items-start gap-3 py-1">
                        <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center shrink-0 font-mono text-xs font-semibold text-foreground group-hover:border-foreground/30 transition-colors">
                          {initials}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/project/${project.id}`}
                              className="font-semibold text-sm text-foreground hover:underline truncate"
                            >
                              {project.name}
                            </Link>
                            <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                              @{project.author}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground line-clamp-1 max-w-[320px] [text-wrap:pretty]">
                            {project.description}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Rubric Breakdown Column with Micro-Chips */}
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] tabular-nums">
                        {project.rubrics.map((r) => {
                          const isMax = r.awardedPoints >= 10;
                          const isLow = r.awardedPoints < 5;
                          return (
                            <div
                              key={r.id}
                              className={`px-1.5 py-0.5 rounded-md border flex items-center gap-1 transition-colors ${
                                isMax
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-medium'
                                  : isLow
                                  ? 'bg-destructive/10 border-destructive/20 text-destructive'
                                  : 'bg-secondary/70 border-border text-foreground/80'
                              }`}
                              title={`${r.name}: ${r.awardedPoints}/${r.maxPoints} pts`}
                            >
                              <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
                                {r.name.split(' ')[0]}:
                              </span>
                              <span className="font-semibold">{r.awardedPoints}</span>
                            </div>
                          );
                        })}
                      </div>
                    </TableCell>

                    {/* Verification Rate Badge */}
                    <TableCell className="text-center font-mono tabular-nums">
                      {project.status === 'verified' ? (
                        <Badge
                          variant="success"
                          className="gap-1 py-0.5 px-2 text-[11px] font-mono tabular-nums whitespace-nowrap shadow-none"
                        >
                          <ShieldCheck className="w-3 h-3 stroke-[2]" />
                          {project.verificationRate}% VFS
                        </Badge>
                      ) : (
                        <Badge
                          variant="destructive"
                          className="gap-1 py-0.5 px-2 text-[11px] font-mono whitespace-nowrap shadow-none"
                        >
                          <AlertTriangle className="w-3 h-3 stroke-[2]" />
                          Flagged
                        </Badge>
                      )}
                    </TableCell>

                    {/* Score Column */}
                    <TableCell className="text-right font-mono tabular-nums pr-6">
                      <div className="text-sm font-bold text-foreground">
                        {project.totalScore}
                        <span className="text-[11px] font-normal text-muted-foreground">
                          /60
                        </span>
                      </div>
                      <div className="w-16 ml-auto mt-1">
                        <Progress
                          value={(project.totalScore / 60) * 100}
                          className="h-1 bg-secondary"
                          indicatorClassName={
                            project.status === 'verified'
                              ? 'bg-emerald-500 dark:bg-emerald-400'
                              : 'bg-foreground'
                          }
                        />
                      </div>
                    </TableCell>

                    {/* Action Column */}
                    <TableCell className="text-right pr-4">
                      <Link href={`/project/${project.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2.5 text-xs font-medium gap-1 text-muted-foreground hover:text-foreground group/btn"
                        >
                          Scorecard
                          <ArrowRight className="w-3 h-3 transition-transform duration-150 ease-out group-hover/btn:translate-x-0.5" />
                        </Button>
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
