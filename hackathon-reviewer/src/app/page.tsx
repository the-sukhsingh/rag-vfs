import Link from 'next/link';
import { getAllEvaluations } from '@/lib/db';
import {
  Award,
  UploadCloud,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  FolderGit2,
  Sparkles,
  ShieldCheck,
  Search,
  ExternalLink,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const evaluations = await getAllEvaluations();

  const totalProjects = evaluations.length;
  const verifiedCount = evaluations.filter((e) => e.status === 'verified').length;
  const avgScore = Math.round(
    evaluations.reduce((acc, curr) => acc + curr.totalScore, 0) / (totalProjects || 1)
  );

  return (
    <div className="space-y-8">
      {/* Hero Card */}
      <Card className="border-zinc-800/80 bg-gradient-to-b from-zinc-900/60 to-zinc-950/80 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="indigo" className="gap-1.5 py-0.5">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Grand-Final Evaluation Track
              </Badge>
              <Badge variant="secondary" className="font-mono">
                Rate-Limit Batch Engine: 1/sec
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Autonomous Multi-Repo Hackathon Reviewer
            </h1>

            <p className="text-xs sm:text-sm text-zinc-400 max-w-3xl leading-relaxed">
              Eliminates judge fatigue and hallucinations. Upload a batch of GitHub repositories to automatically run macro vector search and micro in-memory VFS tools (<code className="text-zinc-300 font-mono text-xs">ls</code>, <code className="text-zinc-300 font-mono text-xs">grep</code>, <code className="text-zinc-300 font-mono text-xs">cat</code>), generating 100% citation-backed scorecards across 6 Grand-Final rubrics (60 pts).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/evaluate">
              <Button variant="primary" size="lg" className="gap-2 font-semibold text-xs shadow-lg shadow-indigo-600/20">
                <UploadCloud className="w-4 h-4" />
                Upload Repo Batch
              </Button>
            </Link>
          </div>
        </div>

        {/* Aggregate Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-zinc-800/60 font-mono">
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Evaluated Repos</div>
            <div className="text-2xl font-bold text-white mt-1">{totalProjects} Projects</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Average Score</div>
            <div className="text-2xl font-bold text-indigo-400 mt-1">{avgScore}/60 pts</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Verified Proofs</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">{verifiedCount}/{totalProjects} Verified</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">VFS Inspection Speed</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">&lt; 210ms / repo</div>
          </div>
        </div>
      </Card>

      {/* Leaderboard Table Card */}
      <Card className="border-zinc-800/80 shadow-lg overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-zinc-800/80 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              Grand-Final Leaderboard Rankings
            </CardTitle>
            <CardDescription className="font-mono text-[11px]">
              Sorted deterministically by total awarded score across all 6 technical rubrics (Max: 60)
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/evaluate">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs font-mono">
                <UploadCloud className="w-3.5 h-3.5 text-indigo-400" />
                Add More Repos
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="p-0">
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
              {evaluations.map((project) => (
                <TableRow key={project.id} className="group">
                  <TableCell className="text-center font-mono">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                        project.rank === 1
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-sm shadow-amber-500/20'
                          : project.rank === 2
                          ? 'bg-zinc-400/20 text-zinc-300 border border-zinc-400/50'
                          : project.rank === 3
                          ? 'bg-amber-800/20 text-amber-500 border border-amber-800/50'
                          : 'bg-zinc-800/40 text-zinc-400 border border-zinc-700/40'
                      }`}
                    >
                      #{project.rank}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="font-medium text-zinc-100 group-hover:text-indigo-300 transition flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-zinc-400 shrink-0" />
                      <span className="font-semibold text-sm">{project.name}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400 font-mono mt-0.5 flex items-center gap-2">
                      <span className="text-zinc-300 font-bold">@{project.author}</span>
                      <span>•</span>
                      <span className="truncate max-w-[280px]">{project.description}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="grid grid-cols-6 gap-1 text-center font-mono text-[10px]">
                      {project.rubrics.map((r) => (
                        <div key={r.id} className="bg-zinc-900/60 p-1.5 rounded border border-zinc-800/60">
                          <div className="text-zinc-500 uppercase truncate" title={r.name}>
                            {r.name.split(' ')[0]}
                          </div>
                          <div className="text-zinc-200 font-bold mt-0.5">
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
                    <div className="text-base font-extrabold text-indigo-400">
                      {project.totalScore}
                      <span className="text-zinc-500 text-xs font-normal">/60</span>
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
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
