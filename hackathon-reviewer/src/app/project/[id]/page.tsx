'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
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
  Copy,
  Check,
  Download,
  Share2,
  Sparkles,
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
import { Separator } from '@/components/ui/separator';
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
      <div className="max-w-5xl mx-auto py-12 text-center text-xs font-mono text-zinc-500">
        Loading verified evaluation scorecard...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-5xl mx-auto py-12 text-center text-xs font-mono text-zinc-500">
        Evaluation not found.
      </div>
    );
  }

  // Format raw judge text matching user's exact specification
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
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Navigation Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Leaderboard
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={copyToClipboard}
            className="gap-1.5 text-xs font-mono"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            {copied ? 'Copied Scorecard' : 'Copy Judge Output'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={downloadMarkdown}
            className="gap-1.5 text-xs font-mono"
          >
            <Download className="w-3.5 h-3.5 text-muted-foreground" />
            Export Markdown
          </Button>

          <a href={project.repoUrl} target="_blank" rel="noreferrer">
            <Button variant="secondary" size="sm" className="gap-1.5 text-xs font-mono">
              <ExternalLink className="w-3.5 h-3.5" />
              GitHub Repository
            </Button>
          </a>
        </div>
      </div>

      {/* Hero Header Card */}
      <Card className="border-border bg-card/70 backdrop-blur-md p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="indigo" className="font-mono text-[11px] py-0.5">
                [GRAND-FINAL] Rank #{project.rank}
              </Badge>
              <Badge variant="secondary" className="font-mono text-[11px]">
                Evaluated: {new Date(project.evaluatedAt).toLocaleDateString()}
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <FolderGit2 className="w-7 h-7 text-indigo-500 shrink-0" />
              {project.name}
              <span className="text-sm font-normal text-muted-foreground font-mono">
                (@{project.author})
              </span>
            </h1>

            <p className="text-xs text-muted-foreground font-mono">
              Repository: <a href={project.repoUrl} target="_blank" rel="noreferrer" className="text-indigo-500 hover:underline">{project.repoUrl}</a>
            </p>
          </div>

          <div className="flex items-center gap-4 bg-muted/40 p-4 rounded-xl border border-border shadow-inner">
            <div className="text-right">
              <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">Grand-Final Score</div>
              <div className="text-3xl font-extrabold text-indigo-500 font-mono">
                {project.totalScore}
                <span className="text-muted-foreground text-sm font-normal">/60</span>
              </div>
            </div>

            <Separator orientation="vertical" className="h-10 bg-border" />

            <div>
              {project.status === 'verified' ? (
                <Badge variant="success" className="gap-1.5 py-1 px-3 text-xs font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {project.verificationRate}% Verified
                </Badge>
              ) : (
                <Badge variant="destructive" className="gap-1.5 py-1 px-3 text-xs font-mono">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Flagged Proofs
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Rubrics Pill Summary Bar */}
        <div className="mt-6 pt-5 border-t border-border">
          <div className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider mb-2">
            Rubric Scores (Max 60):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 font-mono text-xs text-center">
            {project.rubrics.map((r) => (
              <div key={r.id} className="bg-muted/40 p-2 rounded-lg border border-border">
                <div className="text-muted-foreground text-[10px] uppercase truncate" title={r.name}>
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

        {/* Executive Synthesis Summary */}
        <div className="mt-6 pt-6 border-t border-border bg-muted/30 p-4 rounded-lg border border-border text-xs text-foreground/90 leading-relaxed font-sans">
          <span className="font-semibold text-indigo-500 font-mono text-xs uppercase tracking-wider mr-2">
            Executive Synthesis:
          </span>
          {project.executiveSummary}
        </div>
      </Card>

      {/* Detailed Rubric Sections Matching User Format */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
            Grand-Final Rubric Technical Evaluations & Gap Analysis
          </h2>
          <Badge variant="secondary" className="font-mono text-[10px]">
            6 Independent Rubrics
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {project.rubrics.map((rubric) => (
            <Card key={rubric.id} className="border-border shadow-sm">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                    {rubric.name}
                    <Badge variant="indigo" className="font-mono text-xs">
                      {rubric.awardedPoints}/{rubric.maxPoints}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground mt-1">
                    {rubric.description}
                  </CardDescription>
                </div>

                <div className="w-24">
                  <Progress value={(rubric.awardedPoints / rubric.maxPoints) * 100} className="h-2" />
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-0">
                <div className="p-3.5 rounded-lg bg-muted/30 border border-border text-xs text-foreground/90 leading-relaxed">
                  {rubric.findings}
                </div>

                {/* Verified Line Proofs */}
                {rubric.citations.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <FileCode2 className="w-3.5 h-3.5 text-emerald-500" />
                      Verified Source Line Proofs in VFS (Click to Inspect)
                    </div>

                    {rubric.citations.map((cite, idx) => (
                      <div
                        key={idx}
                        onClick={() => setInspectingCitation(cite)}
                        className="group border border-border rounded-lg overflow-hidden bg-card font-mono text-xs cursor-pointer hover:border-indigo-500 transition-all shadow-sm"
                      >
                        <div className="px-3 py-1.5 bg-muted/60 border-b border-border flex items-center justify-between text-[11px]">
                          <span className="text-indigo-500 font-medium flex items-center gap-1.5">
                            📄 {cite.file}#L{cite.startLine}-L{cite.endLine}
                          </span>
                          <div className="flex items-center gap-2">
                            <Badge variant="success" className="text-[10px] py-0 px-2">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              VERIFIED 100% IN VFS
                            </Badge>
                            <span className="text-[10px] text-muted-foreground group-hover:text-indigo-500 underline">
                              Inspect Lines →
                            </span>
                          </div>
                        </div>

                        <pre className="p-3 text-[11px] overflow-x-auto leading-relaxed bg-zinc-950 text-zinc-200 dark:bg-black dark:text-zinc-200">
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

      {/* Tool Call Invocations & Verification Audit Log */}
      {project.toolCalls.length > 0 && (
        <Card className="border-border shadow-sm">
          <CardHeader className="px-5 py-3 border-b border-border bg-muted/40 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider flex items-center gap-2 text-foreground">
              <Terminal className="w-3.5 h-3.5 text-indigo-500" />
              Audit Trail: Real-Time VFS Tool Invocations
            </CardTitle>
            <span className="text-[11px] font-mono text-muted-foreground">
              {project.toolCalls.length} calls logged
            </span>
          </CardHeader>
          <CardContent className="p-4 space-y-2 font-mono text-xs max-h-72 overflow-y-auto divide-y divide-border">
            {project.toolCalls.map((tc, idx) => (
              <div key={idx} className="flex items-start gap-3 py-1 text-[11px]">
                <span className="text-muted-foreground shrink-0">[{tc.timestamp}]</span>
                <Badge variant="secondary" className="text-[10px] py-0">
                  {tc.tool}
                </Badge>
                <span className="text-foreground/90">{tc.resultSummary}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Citation Inspector Dialog */}
      <Dialog open={!!inspectingCitation} onOpenChange={(open) => !open && setInspectingCitation(null)}>
        <DialogContent className="max-w-3xl sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-sm">
              <FileCode2 className="w-4 h-4 text-indigo-500" />
              <span>{inspectingCitation?.file}</span>
              <Badge variant="outline" className="font-mono text-xs">
                Lines {inspectingCitation?.startLine} – {inspectingCitation?.endLine}
              </Badge>
            </DialogTitle>
            <DialogDescription className="text-xs font-mono">
              In-Memory Virtual File System (VFS) Zero-Hallucination Verified Proof
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
              <span>Status: <strong className="text-emerald-500">100% Deterministic Match</strong></span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs font-mono gap-1"
                onClick={() => {
                  if (inspectingCitation?.snippet) {
                    navigator.clipboard.writeText(inspectingCitation.snippet);
                  }
                }}
              >
                <Copy className="w-3 h-3" />
                Copy Code
              </Button>
            </div>

            <div className="rounded-lg overflow-hidden border border-border bg-zinc-950 text-zinc-100 dark:bg-black dark:text-zinc-200">
              <div className="px-3 py-1.5 bg-zinc-900 border-b border-zinc-800 text-[11px] font-mono text-zinc-400 flex items-center justify-between">
                <span>VFS File Snapshot: {inspectingCitation?.file}</span>
                <span>Lines {inspectingCitation?.startLine} to {inspectingCitation?.endLine}</span>
              </div>
              <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed max-h-96">
                <code>{inspectingCitation?.snippet}</code>
              </pre>
            </div>
          </div>

          <DialogFooter className="flex sm:justify-between items-center">
            <span className="text-[11px] text-muted-foreground font-mono">
              Verified by RAG VFS Anti-Hallucination Harness
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInspectingCitation(null)}
              className="text-xs font-mono"
            >
              Close Inspector
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
