'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Terminal, Play, Cpu, CheckCircle2, ShieldCheck, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { SAMPLE_REPOSITORIES } from '@/lib/reviewer-engine';

export default function EvaluatePage() {
  const router = useRouter();
  const [selectedPreset, setSelectedPreset] = useState<string>('defi-safe-vault');
  const [repoUrl, setRepoUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [logs, setLogs] = useState<Array<{ time: string; tool: string; message: string; status: string }>>([]);
  const [resultId, setResultId] = useState<string | null>(null);

  const handleRunEvaluation = async () => {
    setIsLoading(true);
    setLogs([]);
    setResultId(null);

    // Initial log steps simulation before/during request
    const addLog = (tool: string, message: string, status: string = 'success') => {
      setLogs((prev) => [
        ...prev,
        {
          time: new Date().toISOString().substring(11, 19),
          tool,
          message,
          status,
        },
      ]);
    };

    addLog('vfs_mount', `Mounting target repository [${selectedPreset}] into in-memory VFS...`);

    try {
      const res = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoKey: selectedPreset,
          repoUrl: repoUrl || undefined,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error);
      }

      // Populate logs from the evaluated project
      if (data.evaluation?.toolCalls) {
        data.evaluation.toolCalls.forEach((tc: any) => {
          addLog(tc.tool, `${tc.resultSummary}`, tc.status);
        });
      }

      addLog('verification_harness', `Completed verification: Score ${data.evaluation.totalScore}/100, Verification Rate: ${data.evaluation.verificationRate}%`, 'success');
      setResultId(data.evaluation.id);
    } catch (err: any) {
      addLog('error', `Evaluation failed: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Terminal className="w-6 h-6 text-indigo-400" />
          Autonomous Codebase Evaluation Runner
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Select a repository preset or enter a GitHub URL to trigger macro semantic vector routing, micro VFS inspections (<code className="text-zinc-300 font-mono text-xs">ls</code>, <code className="text-zinc-300 font-mono text-xs">grep</code>, <code className="text-zinc-300 font-mono text-xs">cat</code>), and anti-hallucination verification.
        </p>
      </div>

      {/* Preset Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {Object.entries(SAMPLE_REPOSITORIES).map(([key, repo]) => {
          const isSelected = selectedPreset === key;
          return (
            <div
              key={key}
              onClick={() => setSelectedPreset(key)}
              className={`p-4 rounded-xl border cursor-pointer transition text-xs space-y-2 ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-950/20 shadow-md shadow-indigo-500/10'
                  : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-200 text-sm">{repo.name}</span>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
              </div>
              <p className="text-zinc-400 text-[11px] leading-relaxed line-clamp-2">
                {repo.description}
              </p>
              <div className="text-[10px] font-mono text-zinc-500 pt-1">
                {Object.keys(repo.files).length} virtual files mounted
              </div>
            </div>
          );
        })}
      </div>

      {/* Optional GitHub URL Input */}
      <div className="border border-zinc-800/80 rounded-xl p-4 bg-zinc-950/50 space-y-3">
        <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider font-mono">
          Or Enter Target GitHub Repository URL (Optional)
        </label>
        <input
          type="text"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/organization/repo-name"
          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700/80 rounded-lg text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition"
        />
      </div>

      {/* Action Button */}
      <div>
        <button
          onClick={handleRunEvaluation}
          disabled={isLoading}
          className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 transition flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Running In-Memory VFS Review & Vector Routing...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Run Deterministic Verification Review
            </>
          )}
        </button>
      </div>

      {/* Live Tool Execution Terminal */}
      {logs.length > 0 && (
        <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950 font-mono text-xs shadow-2xl">
          <div className="px-4 py-2.5 bg-zinc-900/80 border-b border-zinc-800 flex items-center justify-between text-zinc-400">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live VFS Execution & Verification Stream
            </span>
            <span className="text-[11px] text-zinc-500">{logs.length} tool calls</span>
          </div>

          <div className="p-4 space-y-2 max-h-72 overflow-y-auto">
            {logs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[11px]">
                <span className="text-zinc-600 shrink-0">[{log.time}]</span>
                <span
                  className={`px-1 rounded text-[10px] shrink-0 ${
                    log.tool === 'vfs_ls'
                      ? 'bg-blue-950 text-blue-400 border border-blue-800'
                      : log.tool === 'vfs_cat'
                      ? 'bg-purple-950 text-purple-400 border border-purple-800'
                      : log.tool === 'vfs_grep'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                      : log.tool === 'rag_search'
                      ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}
                >
                  {log.tool}
                </span>
                <span className="text-zinc-300 leading-tight">{log.message}</span>
              </div>
            ))}
          </div>

          {resultId && (
            <div className="p-4 bg-indigo-950/40 border-t border-indigo-900/60 flex items-center justify-between">
              <div className="text-xs text-indigo-300">
                Evaluation Complete! All code claims backed by verified line proofs.
              </div>
              <button
                onClick={() => router.push(`/project/${resultId}`)}
                className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 transition"
              >
                Inspect Scorecard
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

