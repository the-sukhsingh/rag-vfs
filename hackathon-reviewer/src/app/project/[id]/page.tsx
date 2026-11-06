import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getEvaluationById } from '@/lib/db';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FolderGit2,
  FileCode2,
  Terminal,
  ExternalLink,
  Award,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ProjectScorecardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getEvaluationById(id);

  if (!project) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Back Button & Actions */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Leaderboard
        </Link>

        <a
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 text-xs font-mono transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          GitHub Repository
        </a>
      </div>

      {/* Project Hero Header */}
      <div className="border border-zinc-800/80 rounded-xl p-6 sm:p-8 bg-zinc-950/70 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-indigo-950 text-indigo-400 border border-indigo-800">
                Rank #{project.rank}
              </span>
              <span className="text-xs text-zinc-500 font-mono">
                Evaluated: {new Date(project.evaluatedAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
              <FolderGit2 className="w-6 h-6 text-indigo-400" />
              {project.name}
            </h1>

            <p className="text-xs text-zinc-400 font-mono">
              Contender: <span className="text-zinc-200">@{project.author}</span> • {project.description}
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80">
            <div className="text-right">
              <div className="text-xs text-zinc-500 font-mono uppercase">Verified Score</div>
              <div className="text-3xl font-extrabold text-indigo-400 font-mono">
                {project.totalScore}
                <span className="text-zinc-600 text-sm">/100</span>
              </div>
            </div>

            <div className="h-10 w-px bg-zinc-800"></div>

            <div>
              {project.status === 'verified' ? (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 font-mono text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  {project.verificationRate}% Verified
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-400 font-mono text-xs">
                  <AlertTriangle className="w-4 h-4" />
                  Flagged (Low Proof)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="mt-6 pt-6 border-t border-zinc-800/60 text-xs text-zinc-300 leading-relaxed bg-zinc-900/30 p-3.5 rounded-lg border border-zinc-800/40">
          <strong className="text-indigo-300 font-mono">Executive Summary: </strong>
          {project.executiveSummary}
        </div>
      </div>

      {/* Rubric Score Breakdown & Line Proofs */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          Deterministic Rubric Scorecards & Verified Line Citations
        </h2>

        <div className="grid grid-cols-1 gap-4">
          {project.rubrics.map((rubric) => (
            <div
              key={rubric.id}
              className="border border-zinc-800/80 rounded-xl p-5 bg-zinc-950/50 space-y-4 shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-100">{rubric.name}</h3>
                  <p className="text-xs text-zinc-400">{rubric.description}</p>
                </div>

                <div className="font-mono text-right">
                  <span className="text-base font-bold text-indigo-400">{rubric.awardedPoints}</span>
                  <span className="text-zinc-600 text-xs">/{rubric.maxPoints} pts</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${(rubric.awardedPoints / rubric.maxPoints) * 100}%` }}
                ></div>
              </div>

              {/* Findings */}
              <div className="text-xs text-zinc-300 bg-zinc-900/30 p-2.5 rounded border border-zinc-800/40">
                <span className="text-zinc-500 font-mono">Finding: </span>
                {rubric.findings}
              </div>

              {/* Verified Line Proofs */}
              {rubric.citations.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
                    Verified Source Line Proofs
                  </div>

                  {rubric.citations.map((cite, idx) => (
                    <div
                      key={idx}
                      className="border border-zinc-800/90 rounded-lg overflow-hidden bg-zinc-900/70 font-mono text-xs"
                    >
                      <div className="px-3 py-1.5 bg-zinc-900 border-b border-zinc-800/80 flex items-center justify-between text-[11px]">
                        <span className="text-indigo-300 flex items-center gap-1">
                          📄 {cite.file}#L{cite.startLine}-L{cite.endLine}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] border border-emerald-800/60 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          VERIFIED IN VFS
                        </span>
                      </div>

                      <pre className="p-3 text-[11px] text-zinc-300 overflow-x-auto leading-relaxed bg-[#06070a]">
                        <code>{cite.snippet}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Audit Tool Execution Logs */}
      <div className="border border-zinc-800/80 rounded-xl overflow-hidden bg-zinc-950 font-mono text-xs shadow-lg">
        <div className="px-4 py-3 bg-zinc-900/60 border-b border-zinc-800 flex items-center justify-between text-zinc-300">
          <span className="flex items-center gap-2 font-semibold">
            <Terminal className="w-4 h-4 text-indigo-400" />
            Audit Trail: Real-Time VFS Tool Invocations
          </span>
          <span className="text-zinc-500 text-[11px]">{project.toolCalls.length} calls logged</span>
        </div>

        <div className="divide-y divide-zinc-900 p-4 space-y-2 max-h-80 overflow-y-auto">
          {project.toolCalls.map((tc, idx) => (
            <div key={idx} className="flex items-start gap-3 py-1 text-[11px]">
              <span className="text-zinc-600 shrink-0">[{tc.timestamp}]</span>
              <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-indigo-400 border border-zinc-800 shrink-0 text-[10px]">
                {tc.tool}
              </span>
              <span className="text-zinc-300">{tc.resultSummary}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

