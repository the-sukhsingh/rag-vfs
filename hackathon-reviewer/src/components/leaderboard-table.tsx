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

  // Resend empty state: clean, confident, editorial type, white CTA, code-window cards
  if (initialEvaluations.length === 0) {
    return (
      <div className="p-8 sm:p-14 text-center space-y-8">
        <div className="w-12 h-12 rounded-xl bg-[#101012] border border-white/[0.08] flex items-center justify-center mx-auto text-[#888e90]">
          <FolderGit2 className="w-5 h-5 text-[#fcfdff]" />
        </div>

        <div className="max-w-xl mx-auto space-y-2.5">
          <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight text-[#fcfdff]">
            No Repositories Evaluated Yet
          </h2>
          <p className="text-xs sm:text-sm text-[#888e90] leading-relaxed">
            Upload candidate GitHub repositories to begin autonomous multi-repo judging. The evaluation engine mounts codebases into an in-memory Virtual File System (VFS), executes semantic macro-search, and deterministically scores each repository across the 6 Grand-Final rubrics (60 pts max).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/evaluate">
            <Button
              size="sm"
              className="h-9 px-4 text-xs font-medium gap-2 bg-[#fcfdff] text-[#000000] hover:bg-[#f1f7fe] active:scale-[0.98] transition-all shadow-none"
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
            className="h-9 px-4 text-xs font-medium gap-2 border-white/[0.14] text-[#fcfdff] hover:bg-white/[0.05] active:scale-[0.98] transition-all"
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

        <div className="pt-8 border-t border-white/[0.06] max-w-2xl mx-auto">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#888e90] mb-3.5 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#11ff99]" />
            Deterministic Grand-Final Evaluation Standard (60 pts max)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left font-mono text-[11px]">
            <div className="p-3 rounded-lg bg-[#06060a] border border-white/[0.08]">
              <span className="font-semibold text-[#fcfdff]">1. Auth (10 pts)</span>
              <p className="text-[10px] text-[#888e90] mt-0.5">Dual JWT, cookies, rotation</p>
            </div>
            <div className="p-3 rounded-lg bg-[#06060a] border border-white/[0.08]">
              <span className="font-semibold text-[#fcfdff]">2. Routes (10 pts)</span>
              <p className="text-[10px] text-[#888e90] mt-0.5">requireAuth, bearer guards</p>
            </div>
            <div className="p-3 rounded-lg bg-[#06060a] border border-white/[0.08]">
              <span className="font-semibold text-[#fcfdff]">3. Logic (10 pts)</span>
              <p className="text-[10px] text-[#888e90] mt-0.5">Atomic locks, double-booking</p>
            </div>
            <div className="p-3 rounded-lg bg-[#06060a] border border-white/[0.08]">
              <span className="font-semibold text-[#fcfdff]">4. Structure (10 pts)</span>
              <p className="text-[10px] text-[#888e90] mt-0.5">TypeScript, 4-layer pattern</p>
            </div>
            <div className="p-3 rounded-lg bg-[#06060a] border border-white/[0.08]">
              <span className="font-semibold text-[#fcfdff]">5. Starter Ext (10 pts)</span>
              <p className="text-[10px] text-[#888e90] mt-0.5">Legacy route preservation</p>
            </div>
            <div className="p-3 rounded-lg bg-[#06060a] border border-white/[0.08]">
              <span className="font-semibold text-[#fcfdff]">6. Frontend (10 pts)</span>
              <p className="text-[10px] text-[#888e90] mt-0.5">Seat grid SPA, silent refresh</p>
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
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 border-b border-white/[0.06] bg-[#06060a]/70">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-[#888e90] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects or @author..."
            className="pl-9 h-8 text-xs font-mono bg-[#0a0a0c] border-white/[0.10] text-[#fcfdff] placeholder:text-[#888e90]/60 focus-visible:ring-1 focus-visible:ring-white/20"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto font-mono text-xs">
          <div className="flex items-center gap-1.5 text-[#888e90] text-[11px]">
            <Filter className="w-3 h-3" />
            <span>Filter:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-8 bg-[#0a0a0c] border border-white/[0.10] rounded-lg px-2.5 text-xs text-[#fcfdff] focus:outline-none focus:border-white/30"
          >
            <option value="all">All Statuses ({initialEvaluations.length})</option>
            <option value="verified">100% Verified Only</option>
            <option value="flagged">Flagged Only</option>
          </select>

          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="h-8 bg-[#0a0a0c] border border-white/[0.10] rounded-lg px-2.5 text-xs text-[#fcfdff] focus:outline-none focus:border-white/30"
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
            className="h-8 px-2 text-[#888e90] hover:text-[#ff2047] gap-1 text-[11px] hover:bg-white/[0.05]"
          >
            {isClearing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
            Reset
          </Button>
        </div>
      </div>

      {/* Resend Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-white/[0.06]">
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
                <TableCell colSpan={6} className="text-center py-12 text-[#888e90] font-mono text-xs">
                  No submissions match the search filter.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((project) => (
                <TableRow
                  key={project.id}
                  className="hover:bg-[#101012]/80 transition-colors duration-150 ease-out border-white/[0.04]"
                >
                  {/* Rank Column */}
                  <TableCell className="text-center font-mono">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-medium ${
                        project.rank === 1
                          ? 'bg-[#ffc53d]/15 text-[#ffc53d] border border-[#ffc53d]/30'
                          : project.rank === 2
                          ? 'bg-zinc-400/15 text-zinc-300 border border-zinc-400/30'
                          : project.rank === 3
                          ? 'bg-[#ff801f]/15 text-[#ff801f] border border-[#ff801f]/30'
                          : 'text-[#888e90]'
                      }`}
                    >
                      #{project.rank}
                    </span>
                  </TableCell>

                  {/* Contender & Project Column */}
                  <TableCell>
                    <div className="flex items-start gap-2.5">
                      <FolderGit2 className="w-4 h-4 text-[#888e90] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-sm text-[#fcfdff] flex items-center gap-2">
                          <span>{project.name}</span>
                          <span className="font-mono text-[11px] font-normal text-[#888e90]">
                            @{project.author}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#888e90] line-clamp-1 mt-0.5 max-w-[280px]">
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
                          className="px-1.5 py-0.5 rounded bg-[#101012] border border-white/[0.06] text-[#888e90] flex items-center gap-1"
                          title={`${r.name}: ${r.awardedPoints}/${r.maxPoints}`}
                        >
                          <span className="text-[9px] uppercase tracking-wider text-[#888e90]/80">{r.name.split(' ')[0]}:</span>
                          <span className="font-medium text-[#fcfdff]">{r.awardedPoints}</span>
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
                    <div className="text-sm font-bold text-[#fcfdff]">
                      {project.totalScore}
                      <span className="text-[10px] font-normal text-[#888e90]">/60</span>
                    </div>
                    <div className="w-16 ml-auto mt-1">
                      <Progress
                        value={(project.totalScore / 60) * 100}
                        className="h-1 bg-[#101012]"
                        indicatorClassName={project.status === 'verified' ? 'bg-[#11ff99]' : 'bg-[#fcfdff]'}
                      />
                    </div>
                  </TableCell>

                  {/* Action Column */}
                  <TableCell className="text-right">
                    <Link href={`/project/${project.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2.5 text-xs font-medium gap-1 text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05]"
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
