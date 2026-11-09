'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ExternalLink,
  Copy,
  Check,
  Download,
  CheckCircle2,
  AlertTriangle,
  Terminal,
  Cpu,
  FileCode,
  ListFilter,
  Search,
  FileText,
  Clock,
  Activity,
  FolderTree,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Eye,
  Send,
  X,
  Play,
} from 'lucide-react';
import { ProjectEvaluation, ToolCallLog, AgentThoughtStep, InspectedFileEntry } from '@/lib/types';

export default function ProjectScorecardPage() {
  const params = useParams();
  const id = params?.id as string;

  const [project, setProject] = useState<ProjectEvaluation | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Tab State
  const [activeTab, setActiveTab] = useState<'scorecard' | 'thinking' | 'tools' | 'files' | 'terminal'>('scorecard');

  // Tool Logs Filter State
  const [toolSearch, setToolSearch] = useState<string>('');
  const [toolStatusFilter, setToolStatusFilter] = useState<'all' | 'success' | 'warn' | 'error'>('all');
  const [expandedToolId, setExpandedToolId] = useState<string | null>(null);

  // Files Manifest State
  const [selectedFileExcerpt, setSelectedFileExcerpt] = useState<{ path: string; content: string } | null>(null);
  const [fileFilter, setFileFilter] = useState<string>('');

  // Terminal State
  const [terminalInput, setTerminalInput] = useState<string>('');
  const [terminalHistory, setTerminalHistory] = useState<Array<{ command: string; stdout: string; stderr: string; exitCode: number; time: string }>>([
    {
      command: 'help',
      stdout: `Virtual File System (VFS) POSIX Micro-Shell v2.0
Mounted read-only workspace for evaluated repository.
Available commands: ls, tree, find, cat, head, tail, wc, stat, file, diff, du, grep, pwd, cd, help
Notice: All file modifying commands (rm, mv, touch, chmod, write, etc.) are strictly prohibited.`,
      stderr: '',
      exitCode: 0,
      time: '00:00:00',
    },
  ]);
  const [terminalRunning, setTerminalRunning] = useState<boolean>(false);
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/evaluations/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.evaluation) {
          setProject(data.evaluation);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (activeTab === 'terminal') {
      terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalHistory, activeTab]);

  const executeTerminalCommand = async (cmdToRun?: string) => {
    const cmd = (cmdToRun || terminalInput).trim();
    if (!cmd || !project) return;

    setTerminalRunning(true);
    setTerminalInput('');

    try {
      const res = await fetch('/api/vfs/terminal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evaluationId: project.id,
          command: cmd,
        }),
      });
      const data = await res.json();
      const timeStr = new Date().toTimeString().split(' ')[0];

      if (data.success && data.result) {
        setTerminalHistory((prev) => [
          ...prev,
          {
            command: cmd,
            stdout: data.result.stdout,
            stderr: data.result.stderr,
            exitCode: data.result.exitCode,
            time: timeStr,
          },
        ]);
      } else {
        setTerminalHistory((prev) => [
          ...prev,
          {
            command: cmd,
            stdout: '',
            stderr: data.error || 'Failed to execute command on VFS.',
            exitCode: 1,
            time: timeStr,
          },
        ]);
      }
    } catch (err: any) {
      setTerminalHistory((prev) => [
        ...prev,
        {
          command: cmd,
          stdout: '',
          stderr: err.message,
          exitCode: 1,
          time: new Date().toTimeString().split(' ')[0],
        },
      ]);
    } finally {
      setTerminalRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto pt-36 pb-20 text-center space-y-3 font-sans">
        <div className="inline-block size-5 border-2 border-[#1E66F5] border-t-transparent rounded-full animate-spin" />
        <div className="text-xs font-mono text-slate-500">
          Loading scorecard & agent audit trail…
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto pt-36 pb-20 text-center space-y-4 font-sans">
        <div className="text-sm font-medium text-slate-900 dark:text-foreground">Scorecard not found</div>
        <p className="text-xs text-slate-500">
          The requested repository evaluation could not be loaded from database.
        </p>
        <Link href="/leaderboard">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-neutral-800 hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-900 dark:text-foreground transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="size-3.5" />
            <span>Return to Leaderboard</span>
          </button>
        </Link>
      </div>
    );
  }

  const maxScore =
    project.rubrics?.reduce((sum, r) => sum + (Number(r.maxPoints) || 0), 0) || 60;
  const calculatedTotal =
    project.rubrics?.reduce((sum, r) => sum + (Number(r.awardedPoints) || 0), 0) ??
    project.totalScore;

  const rawScorecardText = `# ${project.name} (@${project.author})
Rank: #${project.rank ?? '—'} | Score: ${calculatedTotal}/${maxScore}
Repository: ${project.repoUrl}
Evaluated: ${new Date(project.evaluatedAt).toLocaleDateString()}

## Executive Summary
${project.executiveSummary}

## Rubric Breakdown
${project.rubrics.map((r) => `### ${r.name} (${r.awardedPoints}/${r.maxPoints} pts)\n${r.findings}`).join('\n\n')}
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(rawScorecardText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadMarkdown = () => {
    const blob = new Blob([rawScorecardText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.id}-scorecard.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isVerified = project.status === 'verified';

  // Filter tool logs
  const filteredToolLogs = (project.toolCalls || []).filter((log) => {
    if (toolStatusFilter !== 'all' && log.status !== toolStatusFilter) return false;
    if (!toolSearch.trim()) return true;
    const q = toolSearch.toLowerCase();
    return (
      log.tool.toLowerCase().includes(q) ||
      (log.phase && log.phase.toLowerCase().includes(q)) ||
      log.resultSummary.toLowerCase().includes(q) ||
      (log.thought && log.thought.toLowerCase().includes(q)) ||
      (log.rawOutput && log.rawOutput.toLowerCase().includes(q))
    );
  });

  // Filter inspected files
  const filteredFiles = (project.filesManifest || []).filter((f) => {
    if (!fileFilter.trim()) return true;
    const q = fileFilter.toLowerCase();
    return f.path.toLowerCase().includes(q) || f.toolsUsed.some((t) => t.toLowerCase().includes(q));
  });

  return (
    <div className="w-full min-h-screen max-w-5xl mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      {/* Top Navigation & Utility Strip */}
      <div className="flex items-center justify-between gap-3 text-xs">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-slate-500 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground font-mono transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Leaderboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyToClipboard}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground text-xs font-medium transition-colors cursor-pointer shadow-xs"
            title="Copy summary to clipboard"
          >
            {copied ? (
              <>
                <Check className="size-3 text-emerald-500" />
                <span className="text-emerald-500 font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3 text-slate-400" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={downloadMarkdown}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground text-xs font-medium transition-colors cursor-pointer shadow-xs"
            title="Export as Markdown"
          >
            <Download className="size-3 text-slate-400" />
            <span>Export</span>
          </button>

          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground text-xs font-medium transition-colors shadow-xs"
            title="Open repository in GitHub"
          >
            <span>GitHub</span>
            <ExternalLink className="size-3 text-slate-400" />
          </a>
        </div>
      </div>

      {/* Hero Overview Card */}
      <section className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-[#1E66F5] font-bold">
                #{project.rank ?? '—'} Contender
              </span>
              <span className="text-slate-300 dark:text-neutral-700">·</span>
              <span className="text-slate-500">
                Evaluated {new Date(project.evaluatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="text-slate-300 dark:text-neutral-700">·</span>
              {isVerified ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="size-3" />
                  Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                  <AlertTriangle className="size-3" />
                  Flagged
                </span>
              )}
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                {project.name}
              </h1>
              <p className="text-xs sm:text-sm font-mono text-slate-500">
                @{project.author}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right font-mono shrink-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Total Score
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-foreground tabular-nums">
              {calculatedTotal}
              <span className="text-sm font-normal text-slate-500"> / {maxScore} pts</span>
            </div>
          </div>
        </div>

        {project.executiveSummary && (
          <div className="pt-5 border-t border-slate-100 dark:border-border/50 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
            <strong className="text-slate-900 dark:text-foreground mr-1.5 font-semibold">Executive Summary:</strong>
            {project.executiveSummary}
          </div>
        )}
      </section>

      {/* Interactive Tabs Navigation */}
      <div className="border-b border-slate-200 dark:border-neutral-800">
        <nav className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('scorecard')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'scorecard'
                ? 'bg-[#1E66F5] text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
          >
            <ShieldCheck className="size-4" />
            <span>Rubrics ({project.rubrics.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('thinking')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'thinking'
                ? 'bg-[#1E66F5] text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Cpu className="size-4" />
            <span>Agent Thinking ({project.thinkingTrace?.length || 10} Steps)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tools')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'tools'
                ? 'bg-[#1E66F5] text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Activity className="size-4" />
            <span>Tool Execution Logs ({project.toolCalls?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('files')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'files'
                ? 'bg-[#1E66F5] text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
          >
            <FileCode className="size-4" />
            <span>Files Manifest ({project.filesManifest?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('terminal')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'terminal'
                ? 'bg-[#1E66F5] text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Terminal className="size-4" />
            <span>VFS Micro-Terminal</span>
          </button>
        </nav>
      </div>

      {/* TAB 1: Rubrics Scorecard */}
      {activeTab === 'scorecard' && (
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Rubric Evaluations
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {project.rubrics.length} evaluation tracks · {maxScore} points total
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.rubrics.map((rubric) => (
              <article
                key={rubric.id}
                className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-2.5 shadow-xs hover:border-[#1E66F5] transition-all duration-150"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-foreground">
                    {rubric.name}
                  </h3>
                  <span className="font-mono text-xs font-extrabold text-[#1E66F5] tabular-nums shrink-0">
                    {rubric.awardedPoints} / {rubric.maxPoints} pts
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                  {rubric.description}
                </p>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1 border-t border-slate-100 dark:border-neutral-800">
                  {rubric.findings}
                </p>

                {rubric.citations && rubric.citations.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                      Verified Citations
                    </span>
                    <div className="space-y-1">
                      {rubric.citations.map((c, idx) => (
                        <div
                          key={idx}
                          className="text-[11px] font-mono bg-slate-50 dark:bg-neutral-900/60 p-2 rounded border border-slate-200/60 dark:border-neutral-800 space-y-1"
                        >
                          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {c.file}:{c.startLine}-{c.endLine}
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 text-[10px]">
                              ✓ verified
                            </span>
                          </div>
                          {c.snippet && (
                            <pre className="text-[10px] overflow-x-auto text-slate-600 dark:text-slate-300 font-mono whitespace-pre-wrap">
                              {c.snippet}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: Agent Thinking Timeline */}
      {activeTab === 'thinking' && (
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Agent Thinking & Reasoning Trail
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Complete step-by-step cognitive hypotheses, actions, and observations from VFS mounting to final scoring.
            </p>
          </div>

          <div className="relative pl-6 sm:pl-8 border-l-2 border-slate-200 dark:border-neutral-800 space-y-8">
            {(project.thinkingTrace || []).map((step, idx) => (
              <div key={idx} className="relative group space-y-3">
                {/* Node Pill */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1 size-5 sm:size-6 rounded-full bg-white dark:bg-neutral-950 border-2 border-[#1E66F5] flex items-center justify-center text-[10px] font-mono font-bold text-[#1E66F5]">
                  {step.stepNumber}
                </div>

                <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E66F5] bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-200/50 dark:border-blue-900/50">
                        Phase {step.stepNumber}: {step.phase.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {step.timestamp ? new Date(step.timestamp).toLocaleTimeString() : ''}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      Agent Hypothesis & Reasoning:
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans font-medium">
                      "{step.thought}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-neutral-800/80 text-xs">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">
                        Action Taken & Tools
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 font-sans">
                        {step.actionTaken}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {step.toolCalls.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">
                        Observation & Evidence
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 font-sans">
                        {step.observation}
                      </p>
                    </div>
                  </div>

                  {step.verdictContribution && (
                    <div className="bg-slate-50 dark:bg-neutral-900/60 p-3 rounded-lg border border-slate-100 dark:border-neutral-800 text-xs text-slate-600 dark:text-slate-400 font-sans">
                      <strong className="text-slate-900 dark:text-slate-200 mr-1.5 font-semibold">
                        Verdict Impact:
                      </strong>
                      {step.verdictContribution}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Tool Execution Logs */}
      {activeTab === 'tools' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                Exhaustive Tool Call Audit Logs
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Log of every single tool invoked by the agent during repository evaluation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="size-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter tool calls…"
                  value={toolSearch}
                  onChange={(e) => setToolSearch(e.target.value)}
                  className="h-8 pl-8 pr-3 text-xs rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-card focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                />
              </div>

              <select
                value={toolStatusFilter}
                onChange={(e) => setToolStatusFilter(e.target.value as any)}
                className="h-8 px-2 text-xs rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-card focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
              >
                <option value="all">All Status</option>
                <option value="success">Success</option>
                <option value="warn">Warn</option>
                <option value="error">Error</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card divide-y divide-slate-100 dark:divide-neutral-800/80 shadow-xs overflow-hidden">
            {filteredToolLogs.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-slate-400">
                No tool calls matched current search filter.
              </div>
            ) : (
              filteredToolLogs.map((log, idx) => {
                const isExpanded = expandedToolId === log.id || expandedToolId === String(idx);
                return (
                  <div key={log.id || idx} className="p-4 space-y-3 hover:bg-slate-50/50 dark:hover:bg-neutral-900/30 transition-colors">
                    <div
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                      onClick={() => setExpandedToolId(isExpanded ? null : log.id || String(idx))}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="size-5 rounded-full bg-slate-100 dark:bg-neutral-800 text-[10px] font-mono font-bold flex items-center justify-center text-slate-600 dark:text-slate-400">
                          {log.stepNumber || idx + 1}
                        </span>

                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#1E66F5]/10 text-[#1E66F5] border border-[#1E66F5]/20">
                          {log.tool}
                        </span>

                        {log.phase && (
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider bg-slate-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
                            {log.phase}
                          </span>
                        )}

                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200 line-clamp-1">
                          {log.resultSummary}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400 shrink-0">
                        {log.durationMs !== undefined && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" />
                            {log.durationMs}ms
                          </span>
                        )}

                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                            log.status === 'success'
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : log.status === 'warn'
                                ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
                                : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                          }`}
                        >
                          {log.status}
                        </span>

                        {isExpanded ? (
                          <ChevronDown className="size-3.5 text-slate-400" />
                        ) : (
                          <ChevronRight className="size-3.5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {log.thought && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic pl-7">
                        Thought: "{log.thought}"
                      </p>
                    )}

                    {isExpanded && (
                      <div className="pl-7 pt-2 space-y-3">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                            Parameters
                          </span>
                          <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto">
                            {JSON.stringify(log.params, null, 2)}
                          </pre>
                        </div>

                        {log.rawOutput && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                              Raw Tool Output / Stdout
                            </span>
                            <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap max-h-60 overflow-y-auto">
                              {log.rawOutput}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* TAB 4: Inspected Files Manifest */}
      {activeTab === 'files' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                Files Inspected Manifest
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Detailed inventory of all {project.filesManifest?.length || 0} repository files touched by the agent.
              </p>
            </div>

            <div className="relative">
              <Search className="size-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter files or tools…"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                className="h-8 pl-8 pr-3 text-xs rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-card focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">File Path</th>
                    <th className="py-3 px-3">Lines</th>
                    <th className="py-3 px-3">Size</th>
                    <th className="py-3 px-3">Reads</th>
                    <th className="py-3 px-3">Tools Used</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-neutral-800/80">
                  {filteredFiles.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No files in manifest matching query.
                      </td>
                    </tr>
                  ) : (
                    filteredFiles.map((file, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-neutral-900/30 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                          {file.path}
                        </td>
                        <td className="py-3 px-3 text-slate-500">{file.lines}</td>
                        <td className="py-3 px-3 text-slate-500">
                          {file.sizeBytes ? `${Math.round(file.sizeBytes / 1024 * 10) / 10} KB` : '—'}
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-bold">{file.readCount}x</td>
                        <td className="py-3 px-3">
                          <div className="flex flex-wrap gap-1">
                            {file.toolsUsed.map((t, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-slate-300"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              file.status === 'has_citations'
                                ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
                                : 'bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-slate-400'
                            }`}
                          >
                            {file.status === 'has_citations' ? 'Citation' : 'Clean'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedFileExcerpt({
                                path: file.path,
                                content: file.excerptSnippet || `// File: ${file.path}\n// Lines: ${file.lines}`,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-sans font-medium border border-slate-200 dark:border-neutral-800 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          >
                            <Eye className="size-3 text-slate-400" />
                            <span>Preview</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal / Preview Box for Selected File Excerpt */}
          {selectedFileExcerpt && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white dark:bg-card border border-slate-200 dark:border-neutral-800 rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-neutral-800 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <FileCode className="size-4 text-[#1E66F5]" />
                    <span className="font-bold text-slate-900 dark:text-foreground">
                      {selectedFileExcerpt.path}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFileExcerpt(null)}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-400 hover:text-slate-900 dark:hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="p-4 overflow-y-auto flex-1 bg-slate-950 text-slate-100 font-mono text-xs">
                  <pre className="whitespace-pre-wrap">{selectedFileExcerpt.content}</pre>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Interactive VFS Micro-Terminal */}
      {activeTab === 'terminal' && (
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground flex items-center gap-2">
              <Terminal className="size-6 text-[#1E66F5]" />
              <span>Interactive VFS Micro-Terminal</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Run real read-only POSIX commands directly against this repository's mounted Virtual File System in memory.
            </p>
          </div>

          {/* Preset Command Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-slate-400 text-[11px]">Quick Run:</span>
            {[
              'help',
              'ls -la',
              'tree -L 2',
              'du',
              'find . -name "*.ts"',
              'wc -l README.md',
              'cat package.json',
              'head -n 20 README.md',
              'rm -rf /', // Mutating test
            ].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => executeTerminalCommand(cmd)}
                className={`px-2.5 py-1 rounded-md border text-[11px] transition-colors cursor-pointer ${
                  cmd.startsWith('rm')
                    ? 'border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100'
                    : 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-neutral-800'
                }`}
                title={cmd.startsWith('rm') ? 'Test read-only security boundary rejection' : `Run "${cmd}"`}
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* Terminal Console Window */}
          <div className="rounded-2xl border border-slate-900 bg-slate-950 text-slate-100 font-mono text-xs overflow-hidden shadow-xl">
            {/* Window Titlebar */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <div className="size-2.5 rounded-full bg-red-500/80" />
                <div className="size-2.5 rounded-full bg-yellow-500/80" />
                <div className="size-2.5 rounded-full bg-green-500/80" />
                <span className="ml-2 font-semibold text-slate-300">vfs@{project.id}:~ (read-only)</span>
              </div>
              <span>POSIX Shell v2.0</span>
            </div>

            {/* Terminal Body */}
            <div className="p-4 space-y-4 max-h-[460px] overflow-y-auto">
              {terminalHistory.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="text-emerald-400">vfs@guest</span>
                    <span>:</span>
                    <span className="text-blue-400">~</span>
                    <span className="text-slate-500">$</span>
                    <span className="text-slate-100 font-bold">{item.command}</span>
                    <span className="ml-auto text-[10px] text-slate-600">{item.time}</span>
                  </div>

                  {item.stdout && (
                    <pre className="text-slate-300 whitespace-pre-wrap pl-4 border-l border-slate-800">
                      {item.stdout}
                    </pre>
                  )}

                  {item.stderr && (
                    <pre className="text-red-400 whitespace-pre-wrap pl-4 border-l border-red-900/80">
                      {item.stderr}
                    </pre>
                  )}
                </div>
              ))}
              <div ref={terminalBottomRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeTerminalCommand();
              }}
              className="flex items-center gap-2 p-3 bg-slate-900 border-t border-slate-800"
            >
              <span className="text-emerald-400 font-bold pl-2">$</span>
              <input
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="Type a VFS command (e.g. ls, tree, cat README.md, find, wc, help)…"
                disabled={terminalRunning}
                className="flex-1 bg-transparent text-slate-100 focus:outline-none placeholder:text-slate-600 text-xs font-mono"
              />
              <button
                type="submit"
                disabled={terminalRunning || !terminalInput.trim()}
                className="px-3 py-1.5 rounded-lg bg-[#1E66F5] text-white hover:bg-[#1E66F5]/90 disabled:opacity-40 text-xs font-sans font-medium transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {terminalRunning ? (
                  <div className="size-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Run</span>
                    <Send className="size-3" />
                  </>
                )}
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
