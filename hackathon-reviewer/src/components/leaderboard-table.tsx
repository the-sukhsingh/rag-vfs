'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Search,
  FolderGit2,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Filter,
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
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'flagged'>('all');
  const [minScore, setMinScore] = useState<number>(0);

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
      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3 border-b border-border bg-muted/30">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by contender (@handle) or project..."
            className="pl-9 h-8 text-xs font-mono bg-background border-input"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto font-mono text-xs">
          <span className="text-muted-foreground text-[11px] uppercase flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-background border border-input rounded px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="all">All Statuses ({initialEvaluations.length})</option>
            <option value="verified">100% Verified Only</option>
            <option value="flagged">Flagged Only</option>
          </select>

          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="bg-background border border-input rounded px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="0">All Scores (0-60)</option>
            <option value="35">Score &gt;= 35</option>
            <option value="40">Score &gt;= 40 (Top Tier)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16 text-center">Rank</TableHead>
            <TableHead className="min-w-[260px]">Contender & Project</TableHead>
            <TableHead className="min-w-[340px]">Rubric Score Breakdown (60 pts)</TableHead>
            <TableHead className="text-center w-36">Verification</TableHead>
            <TableHead className="text-right w-28">Total</TableHead>
            <TableHead className="text-right w-36">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground font-mono text-xs">
                No evaluated projects match your search criteria.
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((project) => (
              <TableRow key={project.id} className="group">
                <TableCell className="text-center font-mono">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                      project.rank === 1
                        ? 'bg-amber-500/20 text-amber-500 border border-amber-500/50 shadow-sm shadow-amber-500/20'
                        : project.rank === 2
                        ? 'bg-slate-500/20 text-slate-500 border border-slate-500/50'
                        : project.rank === 3
                        ? 'bg-amber-800/20 text-amber-600 border border-amber-800/50'
                        : 'bg-muted text-muted-foreground border border-border'
                    }`}
                  >
                    #{project.rank}
                  </span>
                </TableCell>

                <TableCell>
                  <div className="font-medium text-foreground group-hover:text-indigo-500 transition flex items-center gap-2">
                    <FolderGit2 className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="font-semibold text-sm">{project.name}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono mt-0.5 flex items-center gap-2">
                    <span className="text-foreground font-medium">@{project.author}</span>
                    <span>•</span>
                    <span className="truncate max-w-[280px]">{project.description}</span>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="grid grid-cols-6 gap-1 text-center font-mono text-[10px]">
                    {project.rubrics.map((r) => (
                      <div key={r.id} className="bg-muted/50 p-1.5 rounded border border-border">
                        <div className="text-muted-foreground uppercase truncate" title={r.name}>
                          {r.name.split(' ')[0]}
                        </div>
                        <div className="text-foreground font-bold mt-0.5">
                          {r.awardedPoints}
                        </div>
                      </div>
                    ))}
                  </div>
                </TableCell>

                <TableCell className="text-center">
                  {project.status === 'verified' ? (
                    <Badge variant="success" className="gap-1 py-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      {project.verificationRate}% Verified
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="gap-1 py-0.5">
                      <AlertTriangle className="w-3 h-3" />
                      Flagged
                    </Badge>
                  )}
                </TableCell>

                <TableCell className="text-right font-mono">
                  <div className="text-base font-extrabold text-indigo-500">
                    {project.totalScore}
                    <span className="text-muted-foreground text-xs font-normal">/60</span>
                  </div>
                  <div className="w-20 ml-auto mt-1">
                    <Progress value={(project.totalScore / 60) * 100} className="h-1" />
                  </div>
                </TableCell>

                <TableCell className="text-right">
                  <Link href={`/project/${project.id}`}>
                    <Button variant="secondary" size="sm" className="gap-1 text-xs font-mono">
                      Inspect Proofs
                      <ArrowUpRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

