'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FolderGit2,
  FileCode2,
  Terminal,
  ExternalLink,
  Copy,
  Check,
  Download,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
      <div className="max-w-4xl mx-auto py-16 text-center text-xs font-mono text-muted-foreground">
        Loading evaluation scorecard...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-3">
        <div className="text-xs font-mono text-muted-foreground">Evaluation not found.</div>
        <Link href="/">
          <Button variant="outline" size="sm" className="text-xs">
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link href="/">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 text-xs font-mono text-muted-foreground hover:text-foreground gap-1.5"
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
            className="h-8 px-3 text-xs font-mono gap-1.5 enabled:active:scale-[0.96] transition-transform duration-150"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            {copied ? 'Copied' : 'Copy Judge Output'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={downloadMarkdown}
            className="h-8 px-3 text-xs font-mono gap-1.5 enabled:active:scale-[0.96] transition-transform duration-150"
          >
            <Download className="w-3.5 h-3.5 text-muted-foreground" />
            Export MD
          </Button>

          <a href={project.repoUrl} target="_blank" rel="noreferrer">
            <Button
              variant="secondary"
              size="sm"
              className="h-8 px-3 text-xs font-mono gap-1.5 enabled:active:scale-[0.96] transition-transform duration-150"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Repository
            </Button>
          </a>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="rounded-xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={`font-mono text-xs font-semibold ${
                  project.rank === 1
                    ? 'border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10'
                    : 'border-border text-foreground'
                }`}
              >
                [GRAND-FINAL] Rank #{project.rank}
              </Badge>
              <span className="text-[11px] font-mono text-muted-foreground">
                Evaluated: {new Date(project.evaluatedAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <FolderGit2 className="w-6 h-6 text-muted-foreground shrink-0" />
              {project.name}
              <span className="text-sm font-normal text-muted-foreground font-mono">
                (@{project.author})
              </span>
            </h1>

            <p className="text-xs text-muted-foreground font-mono truncate max-w-xl">
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className="hover:text-foreground hover:underline">
                {project.repoUrl}
              </a>
            </p>
          </div>

          <div className="flex items-center gap-3 bg-muted/30 px-4 py-3 rounded-lg border border-border/70 shrink-0">
            <div>
              <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">Score</div>
              <div className="text-2xl font-bold text-foreground font-mono">
                {project.totalScore}
                <span className="text-muted-foreground text-xs font-normal"> / 60</span>
              </div>
            </div>

            <div className="h-8 w-px bg-border/80" />

            <div>
              {project.status === 'verified' ? (
                <Badge variant="success" className="gap-1 py-1 px-2.5 text-[11px] font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {project.verificationRate}% Verified
                </Badge>
              ) : (
                <Badge variant="destructive" className="gap-1 py-1 px-2.5 text-[11px] font-mono">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Flagged Proofs
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Rubric Score Strip */}
        <div className="pt-4 border-t border-border/60">
          <div className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider mb-2">
            Rubric Scores (Max 60):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 font-mono text-xs">
            {project.rubrics.map((r) => (
              <div key={r.id} className="bg-muted/40 p-2 rounded-md border border-border/60 text-center">
                <div className="text-[10px] text-muted-foreground uppercase truncate" title={r.name}>
                  {r.name.split(' ')[0]}
                </div>
                <div className="text-sm font-bold text-foreground mt-0.5">
                  {r.awardedPoints}
                  <span className="text-muted-foreground text-[10px] font-normal">/{r.maxPoints}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Synthesis */}
        <div className="pt-4 border-t border-border/60 text-xs text-foreground/90 leading-relaxed bg-muted/20 p-3.5 rounded-lg border border-border/60">
          <strong className="font-semibold text-foreground font-mono uppercase tracking-wider mr-2 text-[11px]">
            Executive Synthesis:
          </strong>
          {project.executiveSummary}
        </div>
      </div>

      {/* Rubric Breakdowns */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-muted-foreground" />
            Technical Rubric Evaluations & Gap Analysis
          </h2>
          <span className="text-[11px] font-mono text-muted-foreground">
            6 Independent Checks
          </span>
        </div>

        <div className="space-y-3">
          {project.rubrics.map((rubric) => (
            <Card key={rubric.id} className="border-border/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <CardHeader className="p-4 pb-2.5 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xs font-bold text-foreground flex items-center gap-2">
                    {rubric.name}
                    <Badge variant="outline" className="font-mono text-[11px]">
                      {rubric.awardedPoints} / {rubric.maxPoints}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-[11px] text-muted-foreground mt-0.5">
                    {rubric.description}
                  </CardDescription>
                </div>

                <div className="w-20">
                  <Progress value={(rubric.awardedPoints / rubric.maxPoints) * 100} className="h-1.5" />
                </div>
              </CardHeader>

              <CardContent className="p-4 pt-1 space-y-3">
                <div className="p-3 rounded-md bg-muted/30 border border-border/60 text-xs text-foreground/90 leading-relaxed">
                  {rubric.findings}
                </div>

                {/* Verified Line Proofs */}
                {rubric.citations.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      <FileCode2 className="w-3 h-3 text-emerald-500" />
                      Verified Source Line Proofs in VFS (Click to Inspect)
                    </div>

                    {rubric.citations.map((cite, idx) => (
                      <div
                        key={idx}
                        onClick={() => setInspectingCitation(cite)}
                        className="group border border-border/80 rounded-md overflow-hidden bg-muted/20 font-mono text-xs cursor-pointer hover:border-foreground/30 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                      >
                        <div className="px-3 py-1 bg-muted/60 border-b border-border/70 flex items-center justify-between text-[11px]">
                          <span className="text-foreground font-medium flex items-center gap-1">
                            📄 {cite.file}#L{cite.startLine}-L{cite.endLine}
                          </span>
                          <div className="flex items-center gap-2">
                            <Badge variant="success" className="text-[9px] py-0 px-1.5">
                              100% VFS Match
                            </Badge>
                            <span className="text-[10px] text-muted-foreground group-hover:text-foreground underline">
                              Inspect Lines →
                            </span>
                          </div>
                        </div>

                        <pre className="p-2.5 text-[11px] overflow-x-auto leading-relaxed bg-zinc-950 text-zinc-200 dark:bg-black dark:text-zinc-200">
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
        <Card className="border-border/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <CardHeader className="px-4 py-2.5 border-b border-border/70 bg-muted/20 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 text-foreground">
              <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
              VFS Tool Execution Audit Trail
            </CardTitle>
            <span className="text-[10px] font-mono text-muted-foreground">
              {project.toolCalls.length} calls
            </span>
          </CardHeader>
          <CardContent className="p-3 space-y-1 font-mono text-xs max-h-60 overflow-y-auto divide-y divide-border/40">
            {project.toolCalls.map((tc, idx) => (
              <div key={idx} className="flex items-start gap-2.5 py-1 text-[11px]">
                <span className="text-muted-foreground shrink-0 text-[10px]">[{tc.timestamp}]</span>
                <Badge variant="outline" className="text-[9px] py-0 h-4">
                  {tc.tool}
                </Badge>
                <span className="text-foreground/90 truncate">{tc.resultSummary}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Citation Inspector Dialog */}
      <Dialog open={!!inspectingCitation} onOpenChange={(open) => !open && setInspectingCitation(null)}>
        <DialogContent className="max-w-2xl sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-xs">
              <FileCode2 className="w-4 h-4 text-emerald-500" />
              <span>{inspectingCitation?.file}</span>
              <Badge variant="outline" className="font-mono text-[10px]">
                Lines {inspectingCitation?.startLine}–{inspectingCitation?.endLine}
              </Badge>
            </DialogTitle>
            <DialogDescription className="text-xs font-mono text-muted-foreground">
              Deterministic In-Memory VFS Zero-Hallucination Verification
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 mt-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Deterministic Match</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs font-mono gap-1"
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

            <div className="rounded-lg overflow-hidden border border-border bg-zinc-950 text-zinc-100 dark:bg-black dark:text-zinc-200">
              <div className="px-3 py-1 bg-zinc-900 border-b border-zinc-800 text-[10px] font-mono text-zinc-400 flex items-center justify-between">
                <span>VFS Snapshot: {inspectingCitation?.file}</span>
                <span>Lines {inspectingCitation?.startLine}–{inspectingCitation?.endLine}</span>
              </div>
              <pre className="p-3 text-xs font-mono overflow-x-auto leading-relaxed max-h-80">
                <code>{inspectingCitation?.snippet}</code>
              </pre>
            </div>
          </div>

          <DialogFooter className="flex sm:justify-between items-center pt-2">
            <span className="text-[10px] text-muted-foreground font-mono">
              Verified by Anti-Hallucination Harness
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInspectingCitation(null)}
              className="text-xs font-mono h-7 px-3"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
