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
} from 'lucide-react';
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
      <div className="max-w-3xl mx-auto pt-36 pb-20 text-center space-y-3">
        <div className="inline-block size-5 border-2 border-[#1E66F5] border-t-transparent rounded-full animate-spin" />
        <div className="text-xs font-mono text-muted-foreground">
          Loading scorecard…
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto pt-36 pb-20 text-center space-y-4">
        <div className="text-sm font-medium text-foreground">Scorecard not found</div>
        <p className="text-xs text-muted-foreground">
          The requested repository evaluation could not be loaded.
        </p>
        <Link href="/leaderboard">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-medium border border-border hover:bg-muted/40 text-foreground transition-colors cursor-pointer"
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

  return (
    <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-10">
      {/* Top Navigation & Utility Strip */}
      <div className="flex items-center justify-between gap-3 text-xs">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground font-mono transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Leaderboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyToClipboard}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/80 hover:bg-muted/40 text-muted-foreground hover:text-foreground text-xs font-medium transition-colors cursor-pointer"
            title="Copy summary to clipboard"
          >
            {copied ? (
              <>
                <Check className="size-3 text-emerald-500" />
                <span className="text-emerald-500 font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3 text-muted-foreground" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={downloadMarkdown}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/80 hover:bg-muted/40 text-muted-foreground hover:text-foreground text-xs font-medium transition-colors cursor-pointer"
            title="Export as Markdown"
          >
            <Download className="size-3 text-muted-foreground" />
            <span>Export</span>
          </button>

          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/80 hover:bg-muted/40 text-muted-foreground hover:text-foreground text-xs font-medium transition-colors"
            title="Open repository in GitHub"
          >
            <span>GitHub</span>
            <ExternalLink className="size-3 text-muted-foreground/70" />
          </a>
        </div>
      </div>

      {/* Header Section: Pure Calm Typography */}
      <header className="space-y-4 pb-8 border-b border-border/70">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <span>Rank #{project.rank ?? '—'}</span>
          <span>·</span>
          <span>{new Date(project.evaluatedAt).toLocaleDateString()}</span>
          <span>·</span>
          <span className={project.status === 'verified' ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-amber-600 dark:text-amber-400 font-medium'}>
            {project.status === 'verified' ? 'Verified' : 'Flagged'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              {project.name}
            </h1>
            <p className="text-sm font-mono text-muted-foreground">
              @{project.author}
            </p>
          </div>

          <div className="font-mono text-right shrink-0">
            <div className="text-3xl sm:text-4xl font-bold text-foreground tabular-nums">
              {project.totalScore}
              <span className="text-sm font-normal text-muted-foreground"> / 60</span>
            </div>
          </div>
        </div>

        {project.executiveSummary && (
          <p className="text-sm text-foreground/80 leading-relaxed pt-2">
            {project.executiveSummary}
          </p>
        )}
      </header>

      {/* Technical Rubrics: Clean Editorial List */}
      <section className="space-y-6">
        <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          Rubric evaluations
        </div>

        <div className="divide-y divide-border/60">
          {project.rubrics.map((rubric) => (
            <article key={rubric.id} className="py-6 first:pt-0 last:pb-0 space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-sm font-semibold text-foreground">
                  {rubric.name}
                </h2>
                <div className="font-mono text-xs font-medium text-foreground tabular-nums shrink-0">
                  {rubric.awardedPoints} <span className="text-muted-foreground text-[11px]">/ {rubric.maxPoints}</span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-normal">
                {rubric.description}
              </p>

              <p className="text-xs text-foreground/85 leading-relaxed pt-1">
                {rubric.findings}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
