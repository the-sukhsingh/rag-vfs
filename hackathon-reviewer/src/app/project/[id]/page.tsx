'use client';

import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { DottedGuide } from '@/components/ui/dotted-guide';
import { ProjectEvaluation } from '@/lib/types';

export default function ProjectScorecardPage() {
  const params = useParams();
  const id = params?.id as string;

  const [project, setProject] = useState<ProjectEvaluation | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto pt-36 pb-20 text-center space-y-3 font-sans">
        <div className="inline-block size-5 border-2 border-[#1E66F5] border-t-transparent rounded-full animate-spin" />
        <div className="text-xs font-mono text-slate-500">
          Loading scorecard…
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

  const rawScorecardText = `# ${project.name} (@${project.author})
Rank: #${project.rank ?? '—'} | Score: ${project.totalScore}/60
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

  return (
    <div className="relative z-10 w-full min-h-screen max-w-6xl mx-auto px-6 sm:px-8 pt-32 pb-24 font-sans space-y-10">
      {/* Left Vertical SVG Dotted Guide framing matching homepage */}
      <DottedGuide
        orientation="vertical"
        dotSize={2}
        gap={8}
        fade="top"
        className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
      />

      {/* Right Vertical SVG Dotted Guide framing matching homepage */}
      <DottedGuide
        orientation="vertical"
        dotSize={2}
        gap={8}
        fade="top"
        className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
      />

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

      {/* Hero Overview Card (Matches StandingsSection Card Style) */}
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
              {project.totalScore}
              <span className="text-sm font-normal text-slate-500"> / 60 pts</span>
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

      {/* Horizontal Dotted Path Divider */}
      <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

      {/* Technical Rubrics: Clean Grid Matching Homepage Cards */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Rubric Evaluations
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            6 deterministic evaluation tracks · 10 points max per track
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
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
