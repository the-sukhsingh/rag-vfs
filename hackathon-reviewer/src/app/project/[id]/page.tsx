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
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { ProjectEvaluation } from '@/lib/types';

function getRubricShortTitle(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('auth')) return 'Authentication';
  if (n.includes('route')) return 'Route Protection';
  if (n.includes('logic') || n.includes('booking')) return 'Booking Logic';
  if (n.includes('structure')) return 'Code Structure';
  if (n.includes('starter') || n.includes('existing')) return 'Starter Extension';
  if (n.includes('frontend')) return 'Frontend UI';
  return name.split(' ')[0];
}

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
      <div className="max-w-4xl mx-auto pt-36 pb-20 text-center space-y-3">
        <div className="inline-block size-6 border-2 border-[#1E66F5] border-t-transparent rounded-full animate-spin" />
        <div className="text-xs font-mono text-muted-foreground">
          Loading evaluation scorecard…
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto pt-36 pb-20 text-center space-y-4">
        <div className="text-sm font-medium text-foreground">Evaluation not found</div>
        <p className="text-xs text-muted-foreground">
          The requested repository scorecard does not exist in the database.
        </p>
        <Link href="/leaderboard">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-8.5 px-4 rounded-full text-xs font-medium border border-border/80 hover:bg-muted/40 text-foreground transition-colors cursor-pointer"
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
  const scorePercent = Math.round((project.totalScore / 60) * 100);

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-20 space-y-8 font-sans">
      {/* Top Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link href="/leaderboard">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-full text-xs font-medium border border-border/70 bg-card/80 text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors shadow-2xs cursor-pointer select-none"
          >
            <ArrowLeft className="size-3.5" />
            <span>Leaderboard</span>
          </button>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyToClipboard}
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full text-xs font-medium border border-border/70 bg-card/80 hover:bg-muted/40 text-foreground transition-colors shadow-2xs cursor-pointer"
            title="Copy evaluation summary to clipboard"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5 text-muted-foreground" />
                <span>Copy summary</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={downloadMarkdown}
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full text-xs font-medium border border-border/70 bg-card/80 hover:bg-muted/40 text-foreground transition-colors shadow-2xs cursor-pointer"
            title="Export evaluation as Markdown"
          >
            <Download className="size-3.5 text-muted-foreground" />
            <span>Export MD</span>
          </button>

          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full text-xs font-medium border border-border/70 bg-card/80 hover:bg-muted/40 text-foreground transition-colors shadow-2xs"
            title="Open repository in GitHub"
          >
            <span>GitHub</span>
            <ExternalLink className="size-3 text-muted-foreground" />
          </a>
        </div>
      </div>

      {/* Hero Overview Card */}
      <section className="rounded-2xl border border-border/70 bg-card/60 p-6 sm:p-7 shadow-2xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1E66F5]/10 text-[#1E66F5] border border-[#1E66F5]/25">
                Rank #{project.rank ?? '—'}
              </span>

              {isVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 font-medium">
                  <CheckCircle2 className="size-3" />
                  Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 font-medium">
                  <AlertTriangle className="size-3" />
                  Flagged
                </span>
              )}

              <span className="text-muted-foreground/70">·</span>
              <span className="text-muted-foreground">
                Evaluated {new Date(project.evaluatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                {project.name}
              </h1>
              <p className="text-xs sm:text-sm font-mono text-muted-foreground">
                @{project.author}
              </p>
            </div>
          </div>

          {/* Prominent Score KPI Pill */}
          <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-border/70 bg-muted/30 min-w-[150px] shrink-0 text-center space-y-2 self-start md:self-auto">
            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Overall Score
            </div>
            <div className="flex items-baseline gap-1 font-mono">
              <span className="text-3xl sm:text-4xl font-extrabold text-foreground tabular-nums">
                {project.totalScore}
              </span>
              <span className="text-xs text-muted-foreground">/ 60</span>
            </div>
            <div className="w-full max-w-[120px]">
              <Progress
                value={scorePercent}
                className="h-1.5 bg-muted"
                indicatorClassName="bg-[#1E66F5]"
              />
            </div>
          </div>
        </div>

        {/* Quick Rubric Score Strip */}
        <div className="pt-5 border-t border-border/60 space-y-2.5">
          <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Rubric Scores at a glance
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {project.rubrics.map((r) => {
              const rPercent = (r.awardedPoints / r.maxPoints) * 100;
              const shortTitle = getRubricShortTitle(r.name);
              return (
                <div
                  key={r.id}
                  className="p-2.5 rounded-xl border border-border/60 bg-muted/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground text-[11px] font-medium truncate" title={r.name}>
                      {shortTitle}
                    </span>
                    <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                      {r.awardedPoints}
                      <span className="text-muted-foreground/70 text-[10px] font-normal">/{r.maxPoints}</span>
                    </span>
                  </div>
                  <Progress
                    value={rPercent}
                    className="h-1 bg-muted"
                    indicatorClassName={
                      r.awardedPoints >= 8
                        ? 'bg-emerald-500'
                        : r.awardedPoints >= 5
                        ? 'bg-[#1E66F5]'
                        : 'bg-amber-500'
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Executive Summary Callout */}
        <div className="pt-5 border-t border-border/60 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Sparkles className="size-3.5 text-[#1E66F5]" />
            <span>Executive Summary</span>
          </div>
          <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed bg-muted/25 p-4 rounded-xl border border-border/60 font-sans">
            {project.executiveSummary}
          </p>
        </div>
      </section>

      {/* Detailed Technical Rubrics (Clean & Minimal, No Citations, No Tool Trail) */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between pb-1">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Technical Rubric Breakdown
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Detailed findings and scoring notes across 6 Grand-Final tracks
            </p>
          </div>
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            6 Rubrics · 10 pts max each
          </span>
        </div>

        <div className="space-y-3">
          {project.rubrics.map((rubric) => {
            const pct = (rubric.awardedPoints / rubric.maxPoints) * 100;
            return (
              <div
                key={rubric.id}
                className="rounded-xl border border-border/70 bg-card/60 p-5 space-y-3 shadow-2xs hover:border-border transition-colors"
              >
                {/* Header: Title, Description, and Score Pill */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-foreground">
                      {rubric.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {rubric.description}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 shrink-0 self-start sm:self-center">
                    <div className="w-16 hidden sm:block">
                      <Progress
                        value={pct}
                        className="h-1 bg-muted"
                        indicatorClassName={
                          rubric.awardedPoints >= 8
                            ? 'bg-emerald-500'
                            : rubric.awardedPoints >= 5
                            ? 'bg-[#1E66F5]'
                            : 'bg-amber-500'
                        }
                      />
                    </div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-muted/60 text-foreground border border-border/60 tabular-nums">
                      {rubric.awardedPoints} / {rubric.maxPoints} pts
                    </span>
                  </div>
                </div>

                {/* Findings Paragraph */}
                <div className="p-3.5 rounded-lg bg-muted/20 border border-border/50 text-xs sm:text-sm text-foreground/85 leading-relaxed font-sans">
                  {rubric.findings}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
