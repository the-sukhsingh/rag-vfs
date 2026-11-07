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
      <div className="max-w-4xl mx-auto py-24 text-center text-xs font-mono text-[#888e90]">
        Loading evaluation scorecard...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto py-24 text-center space-y-4">
        <div className="text-xs font-mono text-[#888e90]">Evaluation not found.</div>
        <Link href="/">
          <Button variant="outline" size="sm" className="text-xs border-white/[0.14] text-[#fcfdff]">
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
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Resend Top Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link href="/">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 text-xs font-mono text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05] gap-1.5 -ml-2"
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
            className="h-8 px-3 text-xs font-mono gap-1.5 border-white/[0.14] text-[#fcfdff] hover:bg-white/[0.05] active:scale-[0.98] transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#11ff99]" /> : <Copy className="w-3.5 h-3.5 text-[#888e90]" />}
            {copied ? 'Copied' : 'Copy Judge Output'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={downloadMarkdown}
            className="h-8 px-3 text-xs font-mono gap-1.5 border-white/[0.14] text-[#fcfdff] hover:bg-white/[0.05] active:scale-[0.98] transition-all"
          >
            <Download className="w-3.5 h-3.5 text-[#888e90]" />
            Export MD
          </Button>

          <a href={project.repoUrl} target="_blank" rel="noreferrer">
            <Button
              variant="secondary"
              size="sm"
              className="h-8 px-3 text-xs font-mono gap-1.5 bg-[#101012] border-white/[0.08] text-[#fcfdff] hover:bg-[#18181c] active:scale-[0.98] transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Repository
            </Button>
          </a>
        </div>
      </div>

      {/* Resend Hero Header Card: 12px rounded, #0a0a0c surface, no drop shadows */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0a0a0c] p-6 sm:p-7 shadow-none space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <Badge
                variant="outline"
                className={`font-mono text-xs font-medium py-0.5 px-2.5 ${
                  project.rank === 1
                    ? 'border-[#ffc53d]/30 text-[#ffc53d] bg-[#ffc53d]/10'
                    : 'border-white/[0.14] text-[#fcfdff] bg-[#101012]'
                }`}
              >
                [GRAND-FINAL] Rank #{project.rank}
              </Badge>
              <span className="text-[11px] font-mono text-[#888e90]">
                Evaluated: {new Date(project.evaluatedAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[#fcfdff] flex items-center gap-2.5">
              <FolderGit2 className="w-6 h-6 text-[#888e90] shrink-0" />
              {project.name}
              <span className="text-sm font-normal text-[#888e90] font-mono">
                (@{project.author})
              </span>
            </h1>

            <p className="text-xs text-[#888e90] font-mono truncate max-w-xl">
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className="hover:text-[#fcfdff] hover:underline">
                {project.repoUrl}
              </a>
            </p>
          </div>

          <div className="flex items-center gap-3.5 bg-[#101012] px-4 py-3 rounded-xl border border-white/[0.08] shrink-0">
            <div>
              <div className="text-[10px] text-[#888e90] font-mono uppercase tracking-wider">Score</div>
              <div className="text-2xl font-bold text-[#fcfdff] font-mono">
                {project.totalScore}
                <span className="text-[#888e90] text-xs font-normal"> / 60</span>
              </div>
            </div>

            <div className="h-8 w-px bg-white/[0.08]" />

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
        <div className="pt-4 border-t border-white/[0.06]">
          <div className="text-[11px] font-mono text-[#888e90] uppercase tracking-wider mb-2.5">
            Rubric Scores (Max 60):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 font-mono text-xs">
            {project.rubrics.map((r) => (
              <div key={r.id} className="bg-[#06060a] p-2.5 rounded-lg border border-white/[0.08] text-center">
                <div className="text-[10px] text-[#888e90] uppercase truncate" title={r.name}>
                  {r.name.split(' ')[0]}
                </div>
                <div className="text-sm font-semibold text-[#fcfdff] mt-0.5">
                  {r.awardedPoints}
                  <span className="text-[#888e90] text-[10px] font-normal">/{r.maxPoints}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Synthesis */}
        <div className="pt-4 border-t border-white/[0.06] text-xs text-[#fcfdff]/90 leading-relaxed bg-[#06060a]/70 p-4 rounded-xl border border-white/[0.06]">
          <strong className="font-medium text-[#fcfdff] font-mono uppercase tracking-wider mr-2 text-[11px]">
            Executive Synthesis:
          </strong>
          {project.executiveSummary}
        </div>
      </div>

      {/* Rubric Breakdowns */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#888e90] font-mono flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#888e90]" />
            Technical Rubric Evaluations & Gap Analysis
          </h2>
          <span className="text-[11px] font-mono text-[#888e90]">
            6 Independent Checks
          </span>
        </div>

        <div className="space-y-3.5">
          {project.rubrics.map((rubric) => (
            <Card key={rubric.id} className="border-white/[0.08] bg-[#0a0a0c] shadow-none">
              <CardHeader className="p-5 pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xs font-semibold text-[#fcfdff] flex items-center gap-2">
                    {rubric.name}
                    <Badge variant="outline" className="font-mono text-[11px] border-white/[0.14] text-[#fcfdff] bg-[#101012]">
                      {rubric.awardedPoints} / {rubric.maxPoints}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-[11px] text-[#888e90] mt-0.5">
                    {rubric.description}
                  </CardDescription>
                </div>

                <div className="w-20">
                  <Progress
                    value={(rubric.awardedPoints / rubric.maxPoints) * 100}
                    className="h-1 bg-[#101012]"
                    indicatorClassName={rubric.awardedPoints >= 7 ? 'bg-[#11ff99]' : 'bg-[#fcfdff]'}
                  />
                </div>
              </CardHeader>

              <CardContent className="p-5 pt-1 space-y-3.5">
                <div className="p-3.5 rounded-lg bg-[#06060a]/70 border border-white/[0.06] text-xs text-[#fcfdff]/90 leading-relaxed">
                  {rubric.findings}
                </div>

                {/* Verified Line Proofs: Styled as Resend Code Windows */}
                {rubric.citations.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[10px] font-mono text-[#888e90] uppercase tracking-wider flex items-center gap-1.5">
                      <FileCode2 className="w-3.5 h-3.5 text-[#11ff99]" />
                      Verified Source Line Proofs in VFS (Click to Inspect)
                    </div>

                    {rubric.citations.map((cite, idx) => (
                      <div
                        key={idx}
                        onClick={() => setInspectingCitation(cite)}
                        className="group border border-white/[0.08] rounded-xl overflow-hidden bg-[#06060a] font-mono text-xs cursor-pointer hover:border-white/[0.20] transition-all"
                      >
                        <div className="px-3.5 py-2 bg-[#101012] border-b border-white/[0.06] flex items-center justify-between text-[11px]">
                          <span className="text-[#fcfdff] font-medium flex items-center gap-1.5">
                            📄 {cite.file}#L{cite.startLine}-L{cite.endLine}
                          </span>
                          <div className="flex items-center gap-2">
                            <Badge variant="success" className="text-[9px] py-0 px-1.5">
                              100% VFS Match
                            </Badge>
                            <span className="text-[10px] text-[#888e90] group-hover:text-[#fcfdff] underline">
                              Inspect Lines →
                            </span>
                          </div>
                        </div>

                        <pre className="p-3 text-[11px] overflow-x-auto leading-relaxed bg-[#06060a] text-[#fcfdff]/90">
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
        <Card className="border-white/[0.08] bg-[#0a0a0c] shadow-none">
          <CardHeader className="px-4 py-3 border-b border-white/[0.06] bg-[#06060a]/70 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 text-[#fcfdff]">
              <Terminal className="w-3.5 h-3.5 text-[#888e90]" />
              VFS Tool Execution Audit Trail
            </CardTitle>
            <span className="text-[10px] font-mono text-[#888e90]">
              {project.toolCalls.length} calls
            </span>
          </CardHeader>
          <CardContent className="p-3.5 space-y-1 font-mono text-xs max-h-60 overflow-y-auto divide-y divide-white/[0.04]">
            {project.toolCalls.map((tc, idx) => (
              <div key={idx} className="flex items-start gap-2.5 py-1.5 text-[11px]">
                <span className="text-[#888e90] shrink-0 text-[10px]">[{tc.timestamp}]</span>
                <Badge variant="outline" className="text-[9px] py-0 h-4 border-white/[0.14] text-[#888e90]">
                  {tc.tool}
                </Badge>
                <span className="text-[#fcfdff]/90 truncate">{tc.resultSummary}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Citation Inspector Dialog: Styled with Resend code-window shell & traffic-light dots */}
      <Dialog open={!!inspectingCitation} onOpenChange={(open) => !open && setInspectingCitation(null)}>
        <DialogContent className="max-w-2xl sm:max-w-3xl bg-[#0a0a0c] border border-white/[0.14] rounded-xl shadow-none">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-xs text-[#fcfdff]">
              <FileCode2 className="w-4 h-4 text-[#11ff99]" />
              <span>{inspectingCitation?.file}</span>
              <Badge variant="outline" className="font-mono text-[10px] border-white/[0.14] text-[#888e90]">
                Lines {inspectingCitation?.startLine}–{inspectingCitation?.endLine}
              </Badge>
            </DialogTitle>
            <DialogDescription className="text-xs font-mono text-[#888e90]">
              Deterministic In-Memory VFS Zero-Hallucination Verification
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 mt-2">
            <div className="flex items-center justify-between text-xs text-[#888e90] font-mono">
              <span className="text-[#11ff99] font-medium">100% Deterministic Match</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs font-mono gap-1 text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05]"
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

            {/* Resend code-window with traffic light dots */}
            <div className="rounded-xl overflow-hidden border border-white/[0.10] bg-[#06060a] text-[#fcfdff]">
              <div className="px-3.5 py-2 bg-[#101012] border-b border-white/[0.06] text-[10px] font-mono text-[#888e90] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#ff2047]/80 inline-block"></span>
                  <span className="w-2 h-2 rounded-full bg-[#ffc53d]/80 inline-block"></span>
                  <span className="w-2 h-2 rounded-full bg-[#11ff99]/80 inline-block"></span>
                  <span className="ml-2">VFS Snapshot: {inspectingCitation?.file}</span>
                </div>
                <span>Lines {inspectingCitation?.startLine}–{inspectingCitation?.endLine}</span>
              </div>
              <pre className="p-3.5 text-xs font-mono overflow-x-auto leading-relaxed max-h-80 text-[#fcfdff]/90">
                <code>{inspectingCitation?.snippet}</code>
              </pre>
            </div>
          </div>

          <DialogFooter className="flex sm:justify-between items-center pt-3 border-t border-white/[0.06]">
            <span className="text-[10px] text-[#888e90] font-mono">
              Verified by Anti-Hallucination Harness
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInspectingCitation(null)}
              className="text-xs font-mono h-8 px-3 border-white/[0.14] text-[#fcfdff] hover:bg-white/[0.05]"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
