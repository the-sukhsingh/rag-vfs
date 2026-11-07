'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Terminal,
  ExternalLink,
  Copy,
  Check,
  Download,
  FileCode2,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ProjectEvaluation } from '@/lib/types';

export default function ProjectScorecardPage() {
  const params = useParams();
  const id = params?.id as string;

  const [project, setProject] = useState<ProjectEvaluation | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [inspectingCitation, setInspectingCitation] = useState<{
    file: string;
    startLine: number;
    endLine: number;
    snippet: string;
  } | null>(null);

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
      <div className="max-w-4xl mx-auto py-20 text-center text-xs font-mono text-muted-foreground">
        Loading evaluation scorecard…
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center space-y-4">
        <div className="text-xs font-mono text-muted-foreground">Evaluation not found.</div>
        <Link href="/leaderboard">
          <Button variant="outline" size="sm" className="text-xs border-border text-foreground">
            Return to Leaderboard
          </Button>
        </Link>
      </div>
    );
  }

  const rawScorecardText = `Rank #${project.rank} | ${project.author} (${project.name}) — ${project.totalScore}/60
${project.rubrics.map((r) => `${r.name.split(' ')[0]}: ${r.awardedPoints}`).join(', ')}

${project.executiveSummary}

[GRAND-FINAL] Rank #${project.rank}

${project.rubrics.map((r) => `${r.name} (${r.awardedPoints}): ${r.findings}`).join('\n\n')}`;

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
    a.download = `${project.id}-grand-final-scorecard.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8 font-sans">
      {/* Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link href="/leaderboard">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 pl-2 pr-3 text-xs font-mono text-muted-foreground hover:text-foreground gap-1.5 -ml-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Leaderboard
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={copyToClipboard}
            className="h-8 px-2.5 text-xs font-mono gap-1.5 border-border text-foreground hover:bg-secondary"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#4cc38a]" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            {copied ? 'Copied' : 'Copy output'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={downloadMarkdown}
            className="h-8 px-2.5 text-xs font-mono gap-1.5 border-border text-foreground hover:bg-secondary"
          >
            <Download className="w-3.5 h-3.5 text-muted-foreground" />
            Export MD
          </Button>

          <a href={project.repoUrl} target="_blank" rel="noreferrer">
            <Button
              variant="secondary"
              size="sm"
              className="h-8 px-2.5 text-xs font-mono gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Repository
            </Button>
          </a>
        </div>
      </div>

      {/* Hero Header Card: Quiet typography, no capsule badges */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-none space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground tabular-nums">
              <span>Rank #{project.rank}</span>
              <span>·</span>
              <span>Evaluated {new Date(project.evaluatedAt).toLocaleDateString()}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground leading-tight [text-wrap:balance]">
              {project.name}
              <span className="text-sm font-normal text-muted-foreground font-mono ml-2">
                @{project.author}
              </span>
            </h1>

            <p className="text-xs text-muted-foreground font-mono truncate max-w-xl">
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className="hover:text-foreground hover:underline">
                {project.repoUrl}
              </a>
            </p>
          </div>

          <div className="flex items-center gap-4 bg-secondary/40 px-4 py-3 rounded-lg border border-border shrink-0 tabular-nums">
            <div>
              <div className="text-[11px] text-muted-foreground">Total score</div>
              <div className="text-2xl font-medium text-foreground font-mono tabular-nums">
                {project.totalScore}
                <span className="text-muted-foreground text-xs font-normal"> / 60</span>
              </div>
            </div>

            <div className="h-8 w-px bg-border" />

            <div>
              <div className="text-[11px] text-muted-foreground">Verification</div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-foreground font-medium mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
                {project.verificationRate}% VFS
              </div>
            </div>
          </div>
        </div>

        {/* Rubric Score Strip */}
        <div className="pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground mb-2">
            Rubric breakdown:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
            {project.rubrics.map((r) => (
              <div key={r.id} className="bg-secondary/40 p-2 rounded-md border border-border text-center">
                <div className="text-[11px] text-muted-foreground truncate" title={r.name}>
                  {r.name.split(' ')[0]}
                </div>
                <div className="text-sm font-medium text-foreground font-mono mt-0.5 tabular-nums">
                  {r.awardedPoints}
                  <span className="text-muted-foreground text-[11px] font-normal">/{r.maxPoints}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Summary */}
        <div className="pt-4 border-t border-border text-xs text-foreground/90 leading-relaxed bg-secondary/20 p-3.5 rounded-lg border border-border [text-wrap:pretty]">
          <strong className="font-medium text-foreground mr-1.5">
            Executive summary:
          </strong>
          {project.executiveSummary}
        </div>
      </div>

      {/* Rubric Breakdowns */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-xs font-medium text-muted-foreground font-mono">
            Technical rubric evaluations
          </h2>
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            6 checks
          </span>
        </div>

        <div className="space-y-3">
          {project.rubrics.map((rubric) => (
            <Card key={rubric.id} className="border-border bg-card shadow-none">
              <CardHeader className="p-4 pb-2.5 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                    <span>{rubric.name}</span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      ({rubric.awardedPoints} / {rubric.maxPoints} pts)
                    </span>
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground mt-0.5 [text-wrap:pretty]">
                    {rubric.description}
                  </CardDescription>
                </div>

                <div className="w-16">
                  <Progress
                    value={(rubric.awardedPoints / rubric.maxPoints) * 100}
                    className="h-1 bg-secondary"
                    indicatorClassName="bg-foreground"
                  />
                </div>
              </CardHeader>

              <CardContent className="p-4 pt-1 space-y-3">
                <div className="p-3 rounded-md bg-secondary/30 border border-border text-xs text-foreground/90 leading-relaxed [text-wrap:pretty]">
                  {rubric.findings}
                </div>

                {/* Verified Line Proofs */}
                {rubric.citations.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
                      <FileCode2 className="w-3.5 h-3.5 text-[#4cc38a]" />
                      Verified source citations (click to inspect)
                    </div>

                    {rubric.citations.map((cite, idx) => (
                      <div
                        key={idx}
                        onClick={() => setInspectingCitation(cite)}
                        className="group border border-border rounded-md overflow-hidden bg-background font-mono text-xs cursor-pointer hover:border-foreground/30 transition-colors"
                      >
                        <div className="px-3 py-1.5 bg-secondary/50 border-b border-border flex items-center justify-between text-[11px]">
                          <span className="text-foreground font-medium tabular-nums">
                            {cite.file}:{cite.startLine}–{cite.endLine}
                          </span>
                          <span className="text-[11px] text-muted-foreground group-hover:text-foreground">
                            Inspect lines →
                          </span>
                        </div>

                        <pre className="p-2.5 text-[11px] overflow-x-auto leading-relaxed bg-zinc-950 text-zinc-200">
                          <code>{cite.snippet}</code>
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Audit Log */}
      {project.toolCalls.length > 0 && (
        <Card className="border-border bg-card shadow-none">
          <CardHeader className="px-4 py-2.5 border-b border-border bg-secondary/20 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono flex items-center gap-1.5 text-foreground">
              <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
              Tool execution trail
            </CardTitle>
            <span className="text-xs font-mono text-muted-foreground tabular-nums">
              {project.toolCalls.length} calls
            </span>
          </CardHeader>
          <CardContent className="p-3 space-y-1 font-mono text-xs max-h-52 overflow-y-auto divide-y divide-border/40 overscroll-contain">
            {project.toolCalls.map((tc, idx) => (
              <div key={idx} className="flex items-start gap-2 py-1 text-[11px] tabular-nums">
                <span className="text-muted-foreground shrink-0">[{tc.timestamp}]</span>
                <span className="text-foreground font-medium">{tc.tool}</span>
                <span className="text-muted-foreground truncate">{tc.resultSummary}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Citation Inspector Dialog */}
      <Dialog open={!!inspectingCitation} onOpenChange={(open) => !open && setInspectingCitation(null)}>
        <DialogContent className="max-w-2xl sm:max-w-3xl bg-card border border-border rounded-xl shadow-none overscroll-contain">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-xs text-foreground">
              <span>{inspectingCitation?.file}</span>
              <span className="text-muted-foreground tabular-nums">
                (lines {inspectingCitation?.startLine}–{inspectingCitation?.endLine})
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs font-mono text-muted-foreground">
              In-memory VFS citation snapshot
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 mt-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
              <span className="text-[#4cc38a] font-medium">100% verified citation</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs font-mono gap-1 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  if (inspectingCitation?.snippet) {
                    navigator.clipboard.writeText(inspectingCitation.snippet);
                  }
                }}
              >
                <Copy className="w-3 h-3" />
                Copy
              </Button>
            </div>

            <div className="rounded-md overflow-hidden border border-border bg-zinc-950 text-zinc-100">
              <pre className="p-3 text-xs font-mono overflow-x-auto leading-relaxed max-h-80 text-zinc-200">
                <code>{inspectingCitation?.snippet}</code>
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
