'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  FolderGit2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
  UploadCloud,
  Play,
  Trash2,
  Loader2,
  ShieldCheck,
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

  // If there are zero evaluations in the database, show clean production empty state
  if (initialEvaluations.length === 0) {
    return (
      <div className="p-8 sm:p-12 text-center space-y-6">
        <div className="w-12 h-12 rounded-xl bg-muted/60 border border-border/80 flex items-center justify-center mx-auto text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <FolderGit2 className="w-6 h-6" />
        </div>

        <div className="max-w-xl mx-auto space-y-2">
          <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
            No Repositories Evaluated Yet
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Upload candidate GitHub repositories to begin autonomous multi-repo judging. The evaluation engine mounts codebases into an in-memory Virtual File System (VFS), executes semantic macro-search, and deterministically scores each repository across the 6 Grand-Final rubrics (60 pts max).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/evaluate">
            <Button
              size="sm"
              className="h-9 px-4 text-xs font-medium gap-2 enabled:active:scale-[0.96] transition-transform duration-150 ease-out shadow-sm"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Upload GitHub Repos
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRunBenchmark}
            disabled={isStartingBenchmark}
            className="h-9 px-4 text-xs font-medium gap-2 text-muted-foreground hover:text-foreground enabled:active:scale-[0.96] transition-transform duration-150 ease-out"
          >
            {isStartingBenchmark ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Queueing Benchmark Track...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Evaluate Benchmark Track Repos
              </>
            )}
          </Button>
        </div>

        <div className="pt-6 border-t border-border/60 max-w-2xl mx-auto">
          <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-3 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Deterministic Grand-Final Evaluation Standard (60 pts max)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-left font-mono text-[11px]">
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
              <span className="font-semibold text-foreground">1. Auth (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Dual JWT, cookies, rotation</p>
            </div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
              <span className="font-semibold text-foreground">2. Routes (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">requireAuth, bearer guards</p>
            </div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
              <span className="font-semibold text-foreground">3. Logic (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Atomic locks, double-booking</p>
            </div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
              <span className="font-semibold text-foreground">4. Structure (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">TypeScript, 4-layer pattern</p>
            </div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
              <span className="font-semibold text-foreground">5. Starter Ext (10 pts)</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Legacy route preservation</p>
            </div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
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
      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 border-b border-border/70 bg-muted/20">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects or @author..."
            className="pl-9 h-8 text-xs font-mono bg-background border-border/80 focus-visible:ring-1"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto font-mono text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
            <Filter className="w-3 h-3" />
            <span>Filter:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-8 bg-background border border-border/80 rounded-md px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="all">All Statuses ({initialEvaluations.length})</option>
            <option value="verified">100% Verified Only</option>
            <option value="flagged">Flagged Only</option>
          </select>

          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="h-8 bg-background border border-border/80 rounded-md px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="0">All Scores (0–60)</option>
            <option value="35">Score ≥ 35</option>
            <option value="40">Score ≥ 40 (Top Tier)</option>
          </select>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            disabled={isClearing}
            title="Clear all stored evaluations"
            className="h-8 px-2 text-muted-foreground hover:text-destructive gap-1 text-[11px]"
          >
            {isClearing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
            Reset
          </Button>
        </div>
      </div>
            placeholder="Search projects or @author..."
            className="pl-9 h-8 text-xs font-mono bg-background border-border/80 focus-visible:ring-1"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto font-mono text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
            <Filter className="w-3 h-3" />
            <span>Filter:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-8 bg-background border border-border/80 rounded-md px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="all">All Statuses ({initialEvaluations.length})</option>
            <option value="verified">100% Verified Only</option>
            <option value="flagged">Flagged Only</option>
          </select>

          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="h-8 bg-background border border-border/80 rounded-md px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="0">All Scores (0–60)</option>
            <option value="35">Score ≥ 35</option>
            <option value="40">Score ≥ 40 (Top Tier)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/70">
              <TableHead className="w-14 text-center text-xs font-mono">Rank</TableHead>
              <TableHead className="min-w-[240px] text-xs">Contender & Project</TableHead>
              <TableHead className="min-w-[320px] text-xs font-mono">Rubric Breakdown (60 pts)</TableHead>
              <TableHead className="w-32 text-center text-xs font-mono">Proofs</TableHead>
              <TableHead className="w-24 text-right text-xs font-mono">Score</TableHead>
              <TableHead className="w-32 text-right text-xs">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground font-mono text-xs">
                  No submissions match the search filter.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((project) => (
                <TableRow
                  key={project.id}
                  className="hover:bg-muted/40 transition-colors duration-100 ease-out border-border/60"
                >
                  {/* Rank Column */}
                  <TableCell className="text-center font-mono">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-semibold ${
                        project.rank === 1
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                          : project.rank === 2
                          ? 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 border border-zinc-500/30'
                          : project.rank === 3
                          ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30'
                          : 'text-muted-foreground'
                      }`}
                    >
                      #{project.rank}
                    </span>
                  </TableCell>

                  {/* Contender & Project Column */}
                  <TableCell>
                    <div className="flex items-start gap-2.5">
                      <FolderGit2 className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                          <span>{project.name}</span>
                          <span className="font-mono text-[11px] font-normal text-muted-foreground">
                            @{project.author}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5 max-w-[280px]">
                          {project.description}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Rubric Breakdown Column */}
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-1 font-mono text-[10px]">
                      {project.rubrics.map((r) => (
                        <div
                          key={r.id}
                          className="px-1.5 py-0.5 rounded bg-muted/60 border border-border/60 text-muted-foreground flex items-center gap-1"
                          title={`${r.name}: ${r.awardedPoints}/${r.maxPoints}`}
                        >
                          <span className="text-[9px] uppercase tracking-wider">{r.name.split(' ')[0]}:</span>
                          <span className="font-bold text-foreground">{r.awardedPoints}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>

                  {/* Verification Column */}
                  <TableCell className="text-center">
                    {project.status === 'verified' ? (
                      <Badge variant="success" className="gap-1 py-0.5 text-[10px] font-mono">
                        <CheckCircle2 className="w-3 h-3" />
                        {project.verificationRate}% VFS
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="gap-1 py-0.5 text-[10px] font-mono">
                        <AlertTriangle className="w-3 h-3" />
                        Flagged
                      </Badge>
                    )}
                  </TableCell>

                  {/* Score Column */}
                  <TableCell className="text-right font-mono">
                    <div className="text-sm font-bold text-foreground">
                      {project.totalScore}
                      <span className="text-[10px] font-normal text-muted-foreground">/60</span>
                    </div>
                    <div className="w-16 ml-auto mt-1">
                      <Progress value={(project.totalScore / 60) * 100} className="h-1" />
                    </div>
                  </TableCell>

                  {/* Action Column */}
                  <TableCell className="text-right">
                    <Link href={`/project/${project.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2.5 text-xs font-medium gap-1 text-muted-foreground hover:text-foreground enabled:active:scale-[0.96] transition-transform duration-150 ease-out"
                      >
                        Scorecard
                        <ArrowRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
