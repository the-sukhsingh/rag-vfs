import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  UploadCloud,
  ShieldCheck,
  Zap,
  Terminal,
  FileCode2,
  FolderGit2,
  CheckCircle2,
  Layers,
  Search,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { getAllEvaluations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const evaluations = await getAllEvaluations();
  const topEvaluations = evaluations.slice(0, 3);
  const totalSubmissions = evaluations.length;

  return (
    <div className="flex flex-col min-h-screen font-sans selection:bg-foreground selection:text-background">
      {/* Hero Section with image.png Background Visual */}
      <section className="relative w-full overflow-hidden border-b border-border min-h-[580px] sm:min-h-[640px] flex items-center">
        {/* Background Visual Scene */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/image.png"
            alt="Kiroween Scenic Wildflower Hills"
            fill
            priority
            sizes="100vw"
            className="object-cover object-top opacity-90 dark:opacity-35 scale-[1.02] transition-transform duration-700 ease-out"
          />
          {/* Luminous Light / Deep Dark Ambient Gradients for 100% Legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30 dark:from-background dark:via-background/85 dark:to-background/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-transparent to-background/90" />
        </div>

        {/* Content Container on Top of Scene */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-background/85 dark:bg-card/85 backdrop-blur-md border border-border text-xs font-mono text-muted-foreground shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
            <span>Kiroween 2026 · Grand-Final Autonomous Judge</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight text-foreground leading-[1.08] max-w-3xl mx-auto [text-wrap:balance]">
            Autonomous Code Review for High-Stakes Hackathons
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto [text-wrap:pretty]">
            Deterministic multi-repo judging engine. Mounts codebases directly into an in-memory Virtual File System (VFS), extracts verifiable line citations, and eliminates LLM hallucinations.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/evaluate">
              <Button
                size="sm"
                className="h-10 px-5 text-xs font-medium rounded-lg shadow-sm gap-2"
              >
                <UploadCloud className="w-4 h-4" />
                Launch Reviewer Studio
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>

            <Link href="/leaderboard">
              <Button
                variant="outline"
                size="sm"
                className="h-10 px-5 text-xs font-medium rounded-lg border-border bg-background/80 backdrop-blur-sm gap-2"
              >
                <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
                Explore Leaderboard ({totalSubmissions})
              </Button>
            </Link>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-muted-foreground font-mono">
            <span>Deterministic AST citations</span>
            <span>·</span>
            <span>Zero LLM hallucinations</span>
            <span>·</span>
            <span>&lt; 210ms traversal</span>
          </div>
        </div>
      </section>

      {/* Interactive Product Preview: Rising from the bottom edge */}
      <section className="relative z-20 -mt-12 sm:-mt-16 max-w-5xl mx-auto px-4 sm:px-6 w-full">
        <div className="rounded-xl border border-border bg-card shadow-lg overflow-hidden">
          {/* Window Chrome Header */}
          <div className="px-4 py-2.5 bg-secondary/60 border-b border-border flex items-center justify-between text-xs font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
              </div>
              <span className="ml-2 text-foreground font-medium">vfs-runtime://preetjain2200/stellar-tickets</span>
            </div>
            <span className="text-[11px] text-muted-foreground">100% Verified Proofs</span>
          </div>

          {/* Interactive Split View: Left Terminal Trace, Right Scorecard Verdict */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
            {/* Left: Real-time VFS Command Execution Trace */}
            <div className="p-4 sm:p-5 font-mono text-xs bg-zinc-950 text-zinc-300 dark:bg-[#0c0c0e] dark:text-zinc-200 space-y-2.5 leading-relaxed overflow-x-auto">
              <div className="text-[11px] text-zinc-500">
                # Step 1: Mounting GitHub repository tree into RAM
              </div>
              <div className="text-zinc-400">
                $ vfs_mount --repo preetjain2200/stellar-tickets --max-files 60
              </div>
              <div className="text-emerald-400 text-[11px]">
                ✔ 42 source files indexed into VirtualFileSystem (18ms)
              </div>

              <div className="text-[11px] text-zinc-500 pt-1">
                # Step 2: Macro regex search &amp; AST verification
              </div>
              <div className="text-zinc-400">
                $ vfs_grep --pattern "(jwt|refreshToken|cookie)"
              </div>
              <div className="text-zinc-300 text-[11px]">
                Found 14 matching blocks across 3 files:
                <br />
                → <span className="text-zinc-100">src/common/config/env.ts:18–42</span> (JWT secret validation)
                <br />
                → <span className="text-zinc-100">src/auth/auth.service.ts:54–82</span> (Dual JWT &amp; rotation)
              </div>

              <div className="text-[11px] text-zinc-500 pt-1">
                # Step 3: Concurrency check on booking transactions
              </div>
              <div className="text-zinc-400">
                $ vfs_cat src/booking/booking.service.ts
              </div>
              <div className="text-emerald-400 text-[11px]">
                ✔ Conditional atomic lock detected: UPDATE ... WHERE isBooked=0
              </div>
            </div>

            {/* Right: Verified Scorecard Verdict */}
            <div className="p-4 sm:p-5 bg-card space-y-4 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium text-sm text-foreground">Stellar Tickets</div>
                  <div className="text-xs text-muted-foreground font-mono">@preetjain2200 · Cinema Booking Engine</div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-xl font-medium text-foreground">42 <span className="text-xs text-muted-foreground">/ 60</span></div>
                  <span className="text-[11px] text-[#4cc38a]">Rank #1</span>
                </div>
              </div>

              <div className="space-y-2 pt-1 border-t border-border font-mono text-xs">
                <div className="flex justify-between items-center py-1 border-b border-border/50">
                  <span className="text-muted-foreground">1. Authentication</span>
                  <span className="text-foreground font-medium">10 / 10 pts</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-border/50">
                  <span className="text-muted-foreground">2. Route Protection</span>
                  <span className="text-foreground font-medium">8 / 10 pts</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-border/50">
                  <span className="text-muted-foreground">3. Booking Logic</span>
                  <span className="text-foreground font-medium">8 / 10 pts</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-border/50">
                  <span className="text-muted-foreground">4. Code Structure</span>
                  <span className="text-foreground font-medium">6 / 10 pts</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">5. Starter Extension</span>
                  <span className="text-foreground font-medium">6 / 10 pts</span>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/project/preetjain2200-stellar-tickets">
                  <Button variant="outline" size="sm" className="w-full h-8 text-xs font-normal border-border justify-between">
                    <span>Inspect verified line citations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-border text-center">
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-medium text-foreground font-mono tabular-nums">&lt; 210ms</div>
            <div className="text-xs text-muted-foreground">VFS Traversal Speed</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-medium text-foreground font-mono tabular-nums">100%</div>
            <div className="text-xs text-muted-foreground">Citation Match Guarantee</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-medium text-foreground font-mono tabular-nums">60 pts</div>
            <div className="text-xs text-muted-foreground">Grand-Final Standard</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-medium text-foreground font-mono tabular-nums">Zero</div>
            <div className="text-xs text-muted-foreground">LLM Hallucinations</div>
          </div>
        </div>
      </section>

      {/* Core Engineering Features */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full space-y-10">
        <div className="max-w-xl space-y-2">
          <div className="text-xs text-muted-foreground font-mono">Engine Architecture</div>
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground [text-wrap:balance]">
            Built for High-Stakes Technical Judging
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed [text-wrap:pretty]">
            Traditional LLM evaluators hallucinate code they never read. Kiroween Reviewer enforces deterministic AST citations and in-memory virtual file systems.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="border-border bg-card shadow-none space-y-2 p-5">
            <div className="w-8 h-8 rounded-md bg-secondary border border-border flex items-center justify-center text-foreground">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <CardTitle className="text-sm font-medium text-foreground pt-1">
              In-Memory VFS Mounting
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground leading-relaxed">
              Candidate repositories are mounted into isolated in-memory file trees in milliseconds without writing to host disk, preventing environmental pollution.
            </CardDescription>
          </Card>

          <Card className="border-border bg-card shadow-none space-y-2 p-5">
            <div className="w-8 h-8 rounded-md bg-secondary border border-border flex items-center justify-center text-foreground">
              <FileCode2 className="w-4 h-4 text-[#4cc38a]" />
            </div>
            <CardTitle className="text-sm font-medium text-foreground pt-1">
              Deterministic Line Proofs
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground leading-relaxed">
              Every point awarded requires exact source file and line range citations (<code className="font-mono text-[11px]">file.ts:24–48</code>). Points with missing proofs are rejected.
            </CardDescription>
          </Card>

          <Card className="border-border bg-card shadow-none space-y-2 p-5">
            <div className="w-8 h-8 rounded-md bg-secondary border border-border flex items-center justify-center text-foreground">
              <Search className="w-4 h-4" />
            </div>
            <CardTitle className="text-sm font-medium text-foreground pt-1">
              Macro-Search Routing
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground leading-relaxed">
              Combines high-speed AST regex inspection (<code className="font-mono text-[11px]">vfs_grep</code>) with vector embeddings to identify subtle security flaws and race conditions.
            </CardDescription>
          </Card>

          <Card className="border-border bg-card shadow-none space-y-2 p-5">
            <div className="w-8 h-8 rounded-md bg-secondary border border-border flex items-center justify-center text-foreground">
              <Layers className="w-4 h-4" />
            </div>
            <CardTitle className="text-sm font-medium text-foreground pt-1">
              Durable Inngest Workflows
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground leading-relaxed">
              Powered by Inngest durable step functions with concurrency limits (1 repo/s), automatic transient error retries, and decoupled webhook event fan-out.
            </CardDescription>
          </Card>

          <Card className="border-border bg-card shadow-none space-y-2 p-5">
            <div className="w-8 h-8 rounded-md bg-secondary border border-border flex items-center justify-center text-foreground">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <CardTitle className="text-sm font-medium text-foreground pt-1">
              60-Pt Grand-Final Rubrics
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground leading-relaxed">
              Covers Authentication, Route Guards, Domain Concurrency, TypeScript Architecture, Starter Extension contracts, and interactive frontend SPA features.
            </CardDescription>
          </Card>

          <Card className="border-border bg-card shadow-none space-y-2 p-5">
            <div className="w-8 h-8 rounded-md bg-secondary border border-border flex items-center justify-center text-foreground">
              <Terminal className="w-4 h-4" />
            </div>
            <CardTitle className="text-sm font-medium text-foreground pt-1">
              Audit Trail &amp; Export
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground leading-relaxed">
              Full reproducible logs of every micro-tool command. Export scorecards to standard Markdown or JSON for distribution to judges and participants.
            </CardDescription>
          </Card>
        </div>
      </section>

      {/* 3-Step Workflow Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 w-full space-y-10 border-t border-border">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs text-muted-foreground font-mono">Workflow</div>
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground [text-wrap:balance]">
            How Autonomous Evaluation Works
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            From raw repository URL to verified technical scorecard in under 3 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-xl border border-border bg-card space-y-2.5">
            <div className="font-mono text-xs text-muted-foreground">01 / Ingest</div>
            <div className="font-medium text-sm text-foreground">Enter Repository URLs</div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Input single or batch GitHub repository links. Authenticated access enables private repository evaluation and high rate limits.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-border bg-card space-y-2.5">
            <div className="font-mono text-xs text-muted-foreground">02 / Mount &amp; Inspect</div>
            <div className="font-medium text-sm text-foreground">Virtual File System Traversal</div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Codebases are cloned into RAM and queried with micro-terminal tools (<code className="font-mono text-[11px]">ls</code>, <code className="font-mono text-[11px]">grep</code>, <code className="font-mono text-[11px]">cat</code>).
            </p>
          </div>

          <div className="p-5 rounded-xl border border-border bg-card space-y-2.5">
            <div className="font-mono text-xs text-muted-foreground">03 / Scorecard &amp; Proofs</div>
            <div className="font-medium text-sm text-foreground">Deterministic Ranking</div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Points are calculated across the 6 Grand-Final rubrics with verified line citations and gap analysis published to the leaderboard.
            </p>
          </div>
        </div>
      </section>

      {/* Live Benchmark Contenders Preview */}
      {topEvaluations.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full space-y-6 border-t border-border">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs text-muted-foreground font-mono">Live Submissions</div>
              <h2 className="text-xl font-medium tracking-tight text-foreground">
                Current Benchmark Track Standings
              </h2>
            </div>

            <Link href="/leaderboard">
              <Button variant="ghost" size="sm" className="h-8 px-2 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
                View all {totalSubmissions} submissions
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {topEvaluations.map((project) => (
              <Link key={project.id} href={`/project/${project.id}`}>
                <Card className="border-border bg-card hover:border-foreground/25 transition-colors p-4 space-y-3 cursor-pointer">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-muted-foreground">#{project.rank}</span>
                    <span className="text-xs font-medium text-foreground tabular-nums">
                      {project.totalScore} <span className="text-[11px] text-muted-foreground font-normal">/ 60</span>
                    </span>
                  </div>

                  <div>
                    <div className="font-medium text-sm text-foreground truncate">{project.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">@{project.author}</div>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]"></span>
                      {project.verificationRate}% VFS Match
                    </span>
                    <span className="text-foreground hover:underline">Inspect →</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Call to Action Band */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="rounded-xl border border-border bg-secondary/30 p-8 sm:p-12 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground [text-wrap:balance]">
            Ready to evaluate hackathon repositories?
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto [text-wrap:pretty]">
            Queue candidate codebases for automated judging with zero hallucinations and verified source citations.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/evaluate">
              <Button size="sm" className="h-9 px-5 text-xs font-normal shadow-none gap-2">
                <UploadCloud className="w-3.5 h-3.5" />
                Start Ingestion
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button variant="outline" size="sm" className="h-9 px-4 text-xs font-normal border-border gap-1.5">
                Browse Leaderboard
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
