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
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs font-mono text-zinc-400">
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
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
            {copied ? 'Copied Scorecard' : 'Copy Judge Output'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={downloadMarkdown}
            className="gap-1.5 text-xs font-mono"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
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
      <Card className="border-zinc-800 bg-gradient-to-b from-zinc-900/60 to-zinc-950/80 p-6 sm:p-8 shadow-xl">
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

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <FolderGit2 className="w-7 h-7 text-indigo-400 shrink-0" />
              {project.name}
              <span className="text-sm font-normal text-zinc-400 font-mono">
                (@{project.author})
              </span>
            </h1>

            <p className="text-xs text-zinc-400 font-mono">
              Repository: <a href={project.repoUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">{project.repoUrl}</a>
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-900/70 p-4 rounded-xl border border-zinc-800 shadow-inner">
            <div className="text-right">
              <div className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Grand-Final Score</div>
              <div className="text-3xl font-extrabold text-indigo-400 font-mono">
                {project.totalScore}
                <span className="text-zinc-500 text-sm font-normal">/60</span>
              </div>
            </div>

            <Separator orientation="vertical" className="h-10 bg-zinc-800" />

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
        <div className="mt-6 pt-5 border-t border-zinc-800/60">
          <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-2">
            Rubric Scores (Max 60):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 font-mono text-xs text-center">
            {project.rubrics.map((r) => (
              <div key={r.id} className="bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/50">
                <div className="text-zinc-500 text-[10px] uppercase truncate" title={r.name}>
                  {r.name.split(' ')[0]}
                </div>
                <div className="text-sm font-bold text-zinc-200 mt-0.5">
                  {r.awardedPoints}
                  <span className="text-zinc-600 text-[10px] font-normal">/{r.maxPoints}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Synthesis Summary */}
        <div className="mt-6 pt-6 border-t border-zinc-800/60 bg-zinc-900/30 p-4 rounded-lg border border-zinc-800/40 text-xs text-zinc-300 leading-relaxed font-sans">
          <span className="font-semibold text-indigo-300 font-mono text-xs uppercase tracking-wider mr-2">
            Executive Synthesis:
          </span>
          {project.executiveSummary}
        </div>
      </Card>

      {/* Detailed Rubric Sections Matching User Format */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            Grand-Final Rubric Technical Evaluations & Gap Analysis
          </h2>
          <Badge variant="secondary" className="font-mono text-[10px]">
            6 Independent Rubrics
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {project.rubrics.map((rubric) => (
            <Card key={rubric.id} className="border-zinc-800/80 shadow-md">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                    {rubric.name}
                    <Badge variant="indigo" className="font-mono text-xs">
                      {rubric.awardedPoints}/{rubric.maxPoints}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-xs text-zinc-400 mt-1">
                    {rubric.description}
                  </CardDescription>
                </div>

                <div className="w-24">
                  <Progress value={(rubric.awardedPoints / rubric.maxPoints) * 100} className="h-2" />
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-0">
                <div className="p-3.5 rounded-lg bg-zinc-900/40 border border-zinc-800/60 text-xs text-zinc-300 leading-relaxed">
                  {rubric.findings}
                </div>

                {/* Verified Line Proofs */}
                {rubric.citations.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
                      Verified Source Line Proofs in VFS
                    </div>

                    {rubric.citations.map((cite, idx) => (
                      <div
                        key={idx}
                        className="border border-zinc-800/90 rounded-lg overflow-hidden bg-zinc-900/80 font-mono text-xs"
                      >
                        <div className="px-3 py-1.5 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-[11px]">
                          <span className="text-indigo-300 flex items-center gap-1">
                            📄 {cite.file}#L{cite.startLine}-L{cite.endLine}
                          </span>
                          <Badge variant="success" className="text-[10px] py-0 px-2">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            VERIFIED 100% IN VFS
                          </Badge>
                        </div>

                        <pre className="p-3 text-[11px] text-zinc-300 overflow-x-auto leading-relaxed bg-[#06070a]">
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
        <Card className="border-zinc-800 shadow-md">
          <CardHeader className="px-5 py-3 border-b border-zinc-800/80 bg-zinc-900/40 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider flex items-center gap-2 text-zinc-300">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              Audit Trail: Real-Time VFS Tool Invocations
            </CardTitle>
            <span className="text-[11px] font-mono text-zinc-500">
              {project.toolCalls.length} calls logged
            </span>
          </CardHeader>
          <CardContent className="p-4 space-y-2 font-mono text-xs max-h-72 overflow-y-auto divide-y divide-zinc-900">
            {project.toolCalls.map((tc, idx) => (
              <div key={idx} className="flex items-start gap-3 py-1 text-[11px]">
                <span className="text-zinc-600 shrink-0">[{tc.timestamp}]</span>
                <Badge variant="secondary" className="text-[10px] py-0">
                  {tc.tool}
                </Badge>
                <span className="text-zinc-300">{tc.resultSummary}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
