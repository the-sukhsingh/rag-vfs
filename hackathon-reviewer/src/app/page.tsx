import Link from 'next/link';
import {
  ArrowRight,
  UploadCloud,
  ShieldCheck,
  Terminal,
  FileCode2,
  FolderGit2,
  Layers,
  Sparkles,
} from 'lucide-react';
import BoxCanvas from '@/components/box-canvas';
import HairlineFigure from '@/components/hairline/hairline-figure';
import { getAllEvaluations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const evaluations = await getAllEvaluations();
  const topEvaluations = evaluations.slice(0, 3);
  const totalSubmissions = evaluations.length;

  return (
    <div className="flex flex-col min-h-screen font-sans selection:bg-foreground selection:text-background w-full">
      {/* 
        HERO SECTION: Asymmetric Split Hero
        Left: Editorial typography, calm space, 2 subtle actions.
        Right: The centerpiece BoxCanvas visual stage with unhindered artwork visibility & interactive lens!
      */}
      <section className="w-full border-b border-border/50 bg-background/50">
        <div className="w-full max-w-[1680px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Calm Text Space */}
            <div className="lg:col-span-6 space-y-8 text-left">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-[#4cc38a]" />
                  <span className="text-foreground font-medium">Kiroween 2026</span>
                  <span>·</span>
                  <span>Grand-Final Autonomous Judge</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-foreground leading-[1.08] [text-wrap:balance]">
                  Deterministic code review for high-stakes hackathons
                </h1>

                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl [text-wrap:pretty]">
                  Mounts candidate repositories into an in-memory Virtual File System (VFS).
                  Extracts verifiable AST line citations across 6 Grand-Final rubrics with zero LLM hallucinations.
                </p>
              </div>

              {/* Two Clean, Subtle Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/evaluate">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 h-10 px-5 text-xs sm:text-sm font-medium rounded-full bg-foreground text-background hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-xs"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Launch Reviewer Studio</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                  </button>
                </Link>

                <Link href="/leaderboard">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 h-10 px-5 text-xs sm:text-sm font-medium rounded-full border border-border/80 bg-background hover:bg-secondary/70 text-foreground active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <Terminal className="w-4 h-4 text-muted-foreground" />
                    <span>Leaderboard ({totalSubmissions})</span>
                  </button>
                </Link>
              </div>

              {/* Quiet Meta Stats Row */}
              <div className="pt-6 border-t border-border/60 grid grid-cols-3 gap-6 font-mono text-xs max-w-md">
                <div>
                  <div className="text-lg font-medium text-foreground tabular-nums">&lt; 210ms</div>
                  <div className="text-muted-foreground text-[11px]">VFS Traversal</div>
                </div>
                <div>
                  <div className="text-lg font-medium text-foreground tabular-nums">100%</div>
                  <div className="text-muted-foreground text-[11px]">Citation Proofs</div>
                </div>
                <div>
                  <div className="text-lg font-medium text-foreground tabular-nums">60 pts</div>
                  <div className="text-muted-foreground text-[11px]">Rubric Ceiling</div>
                </div>
              </div>
            </div>

            {/* Right Column: High-Fidelity BoxCanvas Visual Stage (100% Visible & Interactive!) */}
            <div className="lg:col-span-6 w-full">
              <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xl transition-all duration-300">
                {/* Visual Window Chrome */}
                <div className="px-4 py-2.5 bg-secondary/50 border-b border-border/70 flex items-center justify-between text-xs font-mono text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#4cc38a]" />
                    <span className="text-foreground font-medium text-[11px]">kiroween-scene // wildflower-hills.png</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground hidden sm:inline">
                    interactive inertia lens · 48px grid
                  </span>
                </div>

                {/* The Unhindered BoxCanvas */}
                <div className="relative aspect-16/10 sm:aspect-16/9 w-full overflow-hidden bg-zinc-950">
                  <BoxCanvas
                    imageSrc="/image.png"
                    fallbackSrc="/image.png"
                    cellSize={48}
                    maxScale={2.1}
                    proximityRadius={180}
                    containerClassName="w-full h-full"
                    className="w-full h-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        BELOW-HERO SHOWCASE: Live VFS AST Inspection Console
        Wide, full-width window with real-time VFS command execution and deterministic scorecard.
      */}
      <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-16 lg:py-20">
        <div className="rounded-2xl border border-border/80 bg-card shadow-sm overflow-hidden">
          {/* Console Header */}
          <div className="px-6 py-3 bg-secondary/40 border-b border-border/70 flex items-center justify-between text-xs font-mono text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-border" />
                <span className="w-2 h-2 rounded-full bg-border" />
                <span className="w-2 h-2 rounded-full bg-border" />
              </div>
              <span className="text-foreground font-medium">vfs-runtime://preetjain2200/stellar-tickets</span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-[#4cc38a]">● 42 files indexed (18ms)</span>
              <span className="text-muted-foreground hidden sm:inline">100% citation match</span>
            </div>
          </div>

          {/* Console Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border/70 font-mono text-xs">
            {/* Left: Terminal AST Grep Output (7 cols) */}
            <div className="lg:col-span-7 p-6 bg-zinc-950 text-zinc-300 dark:bg-[#0c0c0e] dark:text-zinc-200 space-y-3 leading-relaxed overflow-x-auto">
              <div className="text-[11px] text-zinc-500">
                # Step 1: Mounting GitHub repository tree into RAM Virtual File System
              </div>
              <div className="text-zinc-400">
                $ vfs_mount --repo preetjain2200/stellar-tickets --max-files 60
              </div>
              <div className="text-emerald-400 text-[11px]">
                ✔ 42 source files indexed into VirtualFileSystem (18ms traversal)
              </div>

              <div className="text-[11px] text-zinc-500 pt-2">
                # Step 2: Macro regex search &amp; AST verification
              </div>
              <div className="text-zinc-400">
                $ vfs_grep --pattern "(jwt|refreshToken|cookie)"
              </div>
              <div className="text-zinc-300 text-[11px] space-y-1">
                <div>Found 14 matching blocks across 3 files:</div>
                <div className="pl-3 border-l border-zinc-700/60 space-y-0.5">
                  <div>→ <span className="text-zinc-100 font-medium">src/common/config/env.ts:18–42</span> (JWT secret validation)</div>
                  <div>→ <span className="text-zinc-100 font-medium">src/auth/auth.service.ts:54–82</span> (Dual JWT &amp; rotation)</div>
                  <div>→ <span className="text-zinc-100 font-medium">src/auth/jwt.strategy.ts:22–50</span> (Bearer extraction)</div>
                </div>
              </div>

              <div className="text-[11px] text-zinc-500 pt-2">
                # Step 3: Concurrency check on booking transactions
              </div>
              <div className="text-zinc-400">
                $ vfs_cat src/booking/booking.service.ts
              </div>
              <div className="text-emerald-400 text-[11px]">
                ✔ Conditional atomic lock detected: UPDATE ... WHERE isBooked=0
              </div>
            </div>

            {/* Right: Scorecard Verdict (5 cols) */}
            <div className="lg:col-span-5 p-6 bg-card space-y-5 flex flex-col justify-between font-sans">
              <div>
                <div className="flex items-start justify-between pb-3 border-b border-border/70 font-mono">
                  <div>
                    <div className="font-medium text-base text-foreground font-sans">Stellar Tickets</div>
                    <div className="text-xs text-muted-foreground">@preetjain2200 · Cinema Booking Engine</div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-2xl font-medium text-foreground">
                      42 <span className="text-xs text-muted-foreground font-normal">/ 60</span>
                    </div>
                    <span className="text-xs text-[#4cc38a] font-medium">Rank #1 Contender</span>
                  </div>
                </div>

                <div className="space-y-2 pt-3 font-mono text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-border/40">
                    <span className="text-muted-foreground">1. Authentication</span>
                    <span className="text-foreground font-medium">10 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-border/40">
                    <span className="text-muted-foreground">2. Route Protection</span>
                    <span className="text-foreground font-medium">8 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-border/40">
                    <span className="text-muted-foreground">3. Booking Logic</span>
                    <span className="text-foreground font-medium">8 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-border/40">
                    <span className="text-muted-foreground">4. Code Structure</span>
                    <span className="text-foreground font-medium">6 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-border/40">
                    <span className="text-muted-foreground">5. Starter Extension</span>
                    <span className="text-foreground font-medium">6 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-muted-foreground">6. Frontend SPA State</span>
                    <span className="text-foreground font-medium">4 / 10 pts</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border/60">
                <Link href="/project/proj_sample_01">
                  <button
                    type="button"
                    className="w-full h-9 px-4 text-xs font-medium rounded-lg border border-border bg-background hover:bg-secondary/60 flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span>Inspect verified line citations</span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        BENTO GRID ARCHITECTURE: Seamless Hairline Bento Layout
        Single unified grid container with 1px hairlines between cells.
        Embeds the interactive Hairline figures!
      */}
      <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-16 lg:py-24 space-y-10">
        <div className="max-w-2xl space-y-2 text-left">
          <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            // Architecture &amp; Verification Matrix
          </div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-foreground [text-wrap:balance]">
            Deterministic judging engine
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed [text-wrap:pretty]">
            Traditional LLM evaluators hallucinate code they never read. Kiroween enforces deterministic
            AST citations, in-memory virtual file systems, and Inngest durable steps.
          </p>
        </div>

        {/* Seamless 1px Hairline Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-border/80 rounded-2xl overflow-hidden border border-border/80 shadow-xs">
          {/* Bento Cell 1: VFS Terrain Hairline (7 cols) */}
          <div className="lg:col-span-7 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <FolderGit2 className="w-4 h-4 text-foreground" />
                <span>01 / Virtual File System</span>
              </div>
              <h3 className="text-xl font-medium text-foreground tracking-tight">
                RAM-Mounted VFS &amp; AST Radar
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                Repositories are cloned into an in-memory Virtual File System without touching the host disk.
                Hovering over the isometric terrain inspects AST nodes and extracts verifiable line coordinates.
              </p>
            </div>

            {/* Hairline Isometric Figure 1 */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <HairlineFigure figureName="vfs-radar" autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-muted-foreground pt-3 border-t border-border/50">
              <span className="text-foreground">● In-Memory RAM Tree</span>
              <span>·</span>
              <span>&lt; 210ms Traversal</span>
              <span>·</span>
              <span>Zero Host Disk Pollution</span>
            </div>
          </div>

          {/* Bento Cell 2: Rubric Deck Hairline (5 cols) */}
          <div className="lg:col-span-5 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-foreground" />
                <span>02 / Rubrics Calibration</span>
              </div>
              <h3 className="text-xl font-medium text-foreground tracking-tight">
                60-Point Grand-Final Rubrics
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Standardized calibration deck. Each rubric requires deterministic line citations. Pulling a card inspects its criteria.
              </p>
            </div>

            {/* Hairline Isometric Figure 2 */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <HairlineFigure figureName="rubric-deck" autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-muted-foreground pt-3 border-t border-border/50">
              <span className="text-foreground">● 6 Core Disciplines</span>
              <span>·</span>
              <Link href="/rubrics" className="text-foreground hover:underline">
                View Rubrics →
              </Link>
            </div>
          </div>

          {/* Bento Cell 3: Durable Inngest Step Pipeline (6 cols) */}
          <div className="lg:col-span-6 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <Layers className="w-4 h-4 text-foreground" />
                <span>03 / Workflow Orchestration</span>
              </div>
              <h3 className="text-xl font-medium text-foreground tracking-tight">
                Durable Inngest Execution Engine
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Powered by Inngest serverless step functions. Ensures sequential queue rate-limiting (1 repo/s),
                exponential retry backoff on transient errors, and decoupled webhook dispatch.
              </p>
            </div>

            {/* Clean Pipeline Step Sequence */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-5 space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-border/50 text-[11px]">
                <span className="text-muted-foreground">// inngest/functions.ts</span>
                <span className="text-[#4cc38a]">Concurrency: 1 · Retries: 2</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border/50">
                  <span className="w-5 h-5 rounded bg-secondary flex items-center justify-center text-[10px] text-foreground font-bold">1</span>
                  <div className="flex-1">
                    <div className="text-foreground font-medium">step.run('mount-vfs')</div>
                    <div className="text-[11px] text-muted-foreground">Clone repo tree into RAM Virtual File System</div>
                  </div>
                  <span className="text-[11px] text-[#4cc38a]">18ms</span>
                </div>
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border/50">
                  <span className="w-5 h-5 rounded bg-secondary flex items-center justify-center text-[10px] text-foreground font-bold">2</span>
                  <div className="flex-1">
                    <div className="text-foreground font-medium">step.run('ast-macro-grep')</div>
                    <div className="text-[11px] text-muted-foreground">Execute AST regex queries across 6 rubrics</div>
                  </div>
                  <span className="text-[11px] text-[#4cc38a]">92ms</span>
                </div>
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border/50">
                  <span className="w-5 h-5 rounded bg-secondary flex items-center justify-center text-[10px] text-foreground font-bold">3</span>
                  <div className="flex-1">
                    <div className="text-foreground font-medium">step.sendEvent('webhook.dispatch')</div>
                    <div className="text-[11px] text-muted-foreground">Emit scorecard results to judging portal &amp; Slack</div>
                  </div>
                  <span className="text-[11px] text-muted-foreground">Async</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-3 border-t border-border/50">
              <span>Endpoint: /api/inngest</span>
              <Link href="/settings" className="text-foreground hover:underline">
                Configure Engine Keys →
              </Link>
            </div>
          </div>

          {/* Bento Cell 4: Deterministic Line Citations vs LLM Guessing (6 cols) */}
          <div className="lg:col-span-6 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <FileCode2 className="w-4 h-4 text-foreground" />
                <span>04 / Verification Standard</span>
              </div>
              <h3 className="text-xl font-medium text-foreground tracking-tight">
                Deterministic Line Proofs
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Points are rejected unless accompanied by exact source file and line range proofs.
                Zero tolerance for LLM guesswork or ungrounded assertions.
              </p>
            </div>

            {/* Proof Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/[0.04] space-y-2">
                <div className="text-rose-500 font-medium text-[11px]">✗ Generic LLM Guess</div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  "The project probably handles authentication with JWT tokens because there is a login route mentioned in the readme."
                </p>
                <div className="text-[10px] text-rose-500/80 font-bold">STATUS: REJECTED (0 pts)</div>
              </div>

              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.04] space-y-2">
                <div className="text-emerald-500 font-medium text-[11px]">✔ Kiroween VFS Proof</div>
                <p className="text-[11px] text-foreground leading-relaxed">
                  Found <code className="bg-foreground/10 px-1 py-0.5 rounded text-[10px]">signToken()</code> at <span className="text-foreground font-semibold">src/auth/jwt.ts:54–82</span> with RS256 rotation.
                </p>
                <div className="text-[10px] text-emerald-500 font-bold">STATUS: VERIFIED (10/10 pts)</div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-3 border-t border-border/50">
              <span>Citation Verification Rate: 100%</span>
              <span className="text-foreground">Auditable JSON Export</span>
            </div>
          </div>
        </div>
      </section>

      {/* 
        LIVE BENCHMARK CONTENDERS: Clean Wide Grid
      */}
      {topEvaluations.length > 0 && (
        <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-16 space-y-6 border-t border-border/50">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                // Live Standings
              </div>
              <h2 className="text-2xl font-medium tracking-tight text-foreground">
                Current Grand-Final Standings
              </h2>
            </div>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-8 px-4 text-xs font-medium rounded-full border border-border bg-background hover:bg-secondary/60 text-foreground transition-colors cursor-pointer"
              >
                <span>View all {totalSubmissions} submissions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topEvaluations.map((project) => (
              <Link key={project.id} href={`/project/${project.id}`}>
                <div className="group rounded-2xl border border-border/80 bg-card hover:border-foreground/30 p-6 space-y-4 transition-all duration-200 cursor-pointer shadow-2xs">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-muted-foreground font-medium">#{project.rank}</span>
                    <span className="text-base font-medium text-foreground tabular-nums">
                      {project.totalScore} <span className="text-xs text-muted-foreground font-normal">/ 60</span>
                    </span>
                  </div>

                  <div>
                    <div className="font-medium text-base text-foreground group-hover:text-primary transition-colors truncate">
                      {project.name}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">@{project.author}</div>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  <div className="pt-3 border-t border-border/50 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                      {project.verificationRate}% VFS Match
                    </span>
                    <span className="text-foreground group-hover:translate-x-0.5 transition-transform">
                      Inspect Scorecard →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 
        QUIET BOTTOM CALL TO ACTION
      */}
      <section className="w-full max-w-[1680px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-20 sm:py-24">
        <div className="rounded-2xl border border-border/70 bg-secondary/30 p-10 sm:p-14 text-center space-y-5">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground [text-wrap:balance]">
              Ready to evaluate hackathon repositories?
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed [text-wrap:pretty]">
              Queue candidate codebases for automated judging with zero hallucinations, verified source line citations,
              and durable Inngest background orchestration.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-9 px-5 text-xs font-medium rounded-full bg-foreground text-background hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-xs"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Start Ingestion</span>
              </button>
            </Link>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-9 px-5 text-xs font-medium rounded-full border border-border/80 bg-background hover:bg-secondary/70 text-foreground active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>Browse Full Leaderboard</span>
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
