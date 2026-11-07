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
import { Button } from '@/components/ui/button';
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

  // Unslopped empty state: calm, informative, quiet
  if (initialEvaluations.length === 0) {
    return (
      <div className="p-8 sm:p-12 text-center space-y-6">
        <div className="max-w-md mx-auto space-y-2">
          <h2 className="text-lg font-medium text-foreground [text-wrap:balance]">
            No repositories evaluated
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed [text-wrap:pretty]">
            Submit candidate GitHub repositories to begin automated judging against the 6 Grand-Final rubrics (60 points maximum).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <Link href="/evaluate">
            <Button
              size="sm"
              className="h-8 px-3.5 text-xs font-normal gap-1.5 shadow-none"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Upload repositories
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRunBenchmark}
            disabled={isStartingBenchmark}
            className="h-8 px-3.5 text-xs font-normal gap-1.5 border-border"
          >
            {isStartingBenchmark ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Queueing benchmark…
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Evaluate benchmark track
              </>
            )}
          </Button>
        </div>

        <div className="pt-6 border-t border-border max-w-xl mx-auto text-left">
          <div className="text-xs font-medium text-foreground mb-2">
            Grand-Final evaluation rubrics (10 pts each)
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
      {/* Quiet Developer Toolbar: Search input, plain text status tabs, score filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-4 py-2.5 border-b border-border bg-secondary/30">
        {/* Left: Simple search with optical clear button */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repository or author…"
            className="pl-8 pr-7 h-8 text-xs bg-background border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-1 rounded-md"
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

        {/* Right: Plain text status filter & score selector */}
        <div className="flex items-center gap-3 text-xs">
          {/* Status Tabs: Quiet text buttons with active underline, NO chunky pills */}
          <div className="flex items-center gap-1 border-r border-border pr-3">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                statusFilter === 'all'
                  ? 'text-foreground font-medium bg-background border border-border/60 shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All <span className="tabular-nums text-[11px] text-muted-foreground/70">({initialEvaluations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('verified')}
              className={`px-2 py-1 rounded text-xs transition-colors flex items-center gap-1.5 ${
                statusFilter === 'verified'
                  ? 'text-foreground font-medium bg-background border border-border/60 shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
              Verified <span className="tabular-nums text-[11px] text-muted-foreground/70">({verifiedCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('flagged')}
              className={`px-2 py-1 rounded text-xs transition-colors flex items-center gap-1.5 ${
                statusFilter === 'flagged'
                  ? 'text-foreground font-medium bg-background border border-border/60 shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              Flagged <span className="tabular-nums text-[11px] text-muted-foreground/70">({flaggedCount})</span>
            </button>
          </div>

          {/* Score Selector: Quiet select dropdown */}
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="h-8 bg-background border border-border rounded-md px-2 text-xs text-foreground focus:outline-none focus:border-foreground/30 tabular-nums"
          >
            <option value="0">All scores (0–60)</option>
            <option value="35">Score ≥ 35</option>
            <option value="40">Score ≥ 40 (Top)</option>
          </select>

          {/* Reset Action */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            disabled={isClearing}
            title="Clear all stored evaluations"
            className="h-8 px-2 text-muted-foreground hover:text-destructive gap-1 text-xs"
          >
            {isClearing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
            Reset
          </Button>
        </div>
      </div>

      {/* Clean Table: Quiet hairlines, tabular figures, no loud capsule badges */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border bg-secondary/10">
              <TableHead className="w-14 text-center text-xs font-normal text-muted-foreground">
                Rank
              </TableHead>
              <TableHead className="min-w-[260px] text-xs font-normal text-muted-foreground">
                Repository
              </TableHead>
              <TableHead className="min-w-[280px] text-xs font-normal text-muted-foreground">
                Rubric breakdown
              </TableHead>
              <TableHead className="w-32 text-xs font-normal text-muted-foreground">
                Verification
              </TableHead>
              <TableHead className="w-24 text-right text-xs font-normal text-muted-foreground pr-4">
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
              filtered.map((project) => (
                <TableRow
                  key={project.id}
                  className="hover:bg-secondary/40 transition-colors duration-120 ease-out border-border/60"
                >
                  {/* Rank: Plain monospace number, no faux gold/silver boxes */}
                  <TableCell className="text-center font-mono text-xs tabular-nums text-muted-foreground">
                    #{project.rank}
                  </TableCell>

                  {/* Repository & Author: Pure typography */}
                  <TableCell>
                    <div className="py-0.5 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/project/${project.id}`}
                          className="font-medium text-sm text-foreground hover:underline"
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

                  {/* Rubric Breakdown: Clean sentence-case text, no 6 rainbow pill chips */}
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-muted-foreground">
                      {project.rubrics.map((r, i) => (
                        <span
                          key={r.id}
                          title={`${r.name}: ${r.awardedPoints}/${r.maxPoints} pts`}
                          className={r.awardedPoints === 10 ? 'text-foreground font-medium' : ''}
                        >
                          {r.awardedPoints}
                          {i < project.rubrics.length - 1 && <span className="text-border ml-2">/</span>}
                        </span>
                      ))}
                    </div>
                  </TableCell>

                  {/* Verification: Status dot + plain text, no capsule badge */}
                  <TableCell>
                    {project.status === 'verified' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-foreground font-mono tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
                        {project.verificationRate}% VFS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        Flagged
                      </span>
                    )}
                  </TableCell>

                  {/* Score: Tabular figure with /60 denominator */}
                  <TableCell className="text-right pr-4 font-mono tabular-nums">
                    <span className="text-sm font-medium text-foreground">
                      {project.totalScore}
                    </span>
                    <span className="text-xs text-muted-foreground"> / 60</span>
                  </TableCell>

                  {/* Action: Quiet text link */}
                  <TableCell className="text-right pr-4">
                    <Link
                      href={`/project/${project.id}`}
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
                    >
                      Scorecard
                      <ArrowRight className="w-3 h-3" />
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
