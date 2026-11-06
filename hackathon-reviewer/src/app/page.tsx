import Link from 'next/link';
import { getAllEvaluations } from '@/lib/db';
import { Award, ShieldCheck, Terminal, ArrowUpRight, CheckCircle2, AlertTriangle, Cpu, Zap, FolderGit2 } from 'lucide-react';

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
      {/* Hero Section */}
      <div className="border border-zinc-800/80 bg-gradient-to-b from-zinc-900/60 to-zinc-950/80 rounded-xl p-6 sm:p-8 backdrop-blur-sm shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-950/60 border border-indigo-800/40 text-indigo-400 text-xs font-mono">
              <Cpu className="w-3.5 h-3.5" />
              Application 1 • Skeleton Crew Kiroween 2026
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Autonomous Multi-Repo Reviewer
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Eliminates judge fatigue and LLM hallucinations. Macro vector search discovers key logic, while in-memory VFS tools (<code className="text-zinc-300 font-mono text-xs">ls</code>, <code className="text-zinc-300 font-mono text-xs">grep</code>, <code className="text-zinc-300 font-mono text-xs">cat</code>) verify exact code lines before awarding points.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/evaluate"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
            >
              <Terminal className="w-4 h-4" />
              Evaluate New Repo
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-zinc-800/60 font-mono">
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-xs text-zinc-500 uppercase tracking-wider">Submissions</div>
            <div className="text-2xl font-bold text-white mt-1">{totalProjects}</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-xs text-zinc-500 uppercase tracking-wider">Avg Score</div>
            <div className="text-2xl font-bold text-indigo-400 mt-1">{avgScore}/100</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-xs text-zinc-500 uppercase tracking-wider">Citation Proofs</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">{verifiedCount}/{totalProjects} Verified</div>
          </div>
          <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
            <div className="text-xs text-zinc-500 uppercase tracking-wider">VFS Latency</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">&lt; 180ms</div>
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="border border-zinc-800/80 rounded-xl overflow-hidden bg-zinc-950/60 shadow-lg">
        <div className="px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
              Verifiable Leaderboard
            </h2>
          </div>
          <span className="text-xs text-zinc-500 font-mono">
            Sorted by Total Verified Score
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800/60 bg-zinc-900/40 text-zinc-400 font-mono uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 w-12 text-center">Rank</th>
                <th className="py-3 px-4">Repository & Author</th>
                <th className="py-3 px-4">Rubric Breakdown</th>
                <th className="py-3 px-4 text-center">Verification</th>
                <th className="py-3 px-4 text-right">Score</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {evaluations.map((project) => (
                <tr key={project.id} className="hover:bg-zinc-900/30 transition group">
                  <td className="py-4 px-4 text-center font-mono">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                        project.rank === 1
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : project.rank === 2
                          ? 'bg-zinc-400/20 text-zinc-300 border border-zinc-400/40'
                          : project.rank === 3
                          ? 'bg-amber-800/20 text-amber-500 border border-amber-800/40'
                          : 'bg-zinc-800/40 text-zinc-500'
                      }`}
                    >
                      {project.rank}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <div className="font-medium text-zinc-100 group-hover:text-indigo-300 transition flex items-center gap-2">
                      <FolderGit2 className="w-3.5 h-3.5 text-zinc-400" />
                      {project.name}
                    </div>
                    <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
                      @{project.author} • {project.description.slice(0, 60)}...
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      {project.rubrics.map((r) => (
                        <div key={r.id} className="text-center font-mono text-[10px]">
                          <div className="text-zinc-500 truncate w-14">{r.name.split(' ')[0]}</div>
                          <div className="text-zinc-300 font-bold mt-0.5">
                            {r.awardedPoints}/{r.maxPoints}
                          </div>
                        </div>
                      ))}
                    </div>
                  </td>

                  <td className="py-4 px-4 text-center">
                    {project.status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 text-[11px] font-mono">
                        <CheckCircle2 className="w-3 h-3" />
                        {project.verificationRate}% Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-950/60 border border-rose-800/50 text-rose-400 text-[11px] font-mono">
                        <AlertTriangle className="w-3 h-3" />
                        Flagged
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-4 text-right font-mono font-bold text-sm">
                    <span className={project.totalScore >= 80 ? 'text-indigo-400' : 'text-zinc-400'}>
                      {project.totalScore}
                    </span>
                    <span className="text-zinc-600 text-xs">/100</span>
                  </td>

                  <td className="py-4 px-4 text-right">
                    <Link
                      href={`/project/${project.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 text-xs font-mono transition"
                    >
                      Proof
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

