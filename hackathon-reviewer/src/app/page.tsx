import Link from 'next/link';
import {
  ArrowRight,
  UploadCloud,
  ShieldCheck,
  Terminal,
  FileCode2,
  FolderGit2,
  CheckCircle2,
  Layers,
  Search,
  ExternalLink,
  Cpu,
  Lock,
} from 'lucide-react';
import BoxCanvas from '@/components/box-canvas';
import HairlineFigure from '@/components/hairline/hairline-figure';
import { vfsTerrainFigure, rubricDeckFigure } from '@/components/hairline/figures';
import { getAllEvaluations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const evaluations = await getAllEvaluations();
  const topEvaluations = evaluations.slice(0, 3);
  const totalSubmissions = evaluations.length;

  return (
    <div className="flex flex-col min-h-screen font-sans selection:bg-foreground selection:text-background w-full">
      {/* Hero Section with Interactive BoxCanvas Background */}
      <section className="relative w-full overflow-hidden border-b border-border/50 min-h-[620px] md:min-h-[720px] flex items-center justify-center">
        {/* Interactive BoxCanvas Visual: Scenic hills & wildflowers rendered with responsive inertia tiles */}
        <div className="absolute inset-0 z-0">
          <BoxCanvas
            imageSrc="/image.png"
            fallbackSrc="/image.png"
            cellSize={54}
            maxScale={2.1}
            proximityRadius={200}
            containerClassName="w-full h-full"
            className="w-full h-full"
          />
        </div>

        {/* Floating Hero Content with Generous Breathing Space & Legible Text Framing */}
        <div className="relative z-10 w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-20 sm:py-28 flex flex-col items-center text-center space-y-8">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-background/80 dark:bg-card/75 backdrop-blur-md border border-border/70 text-xs font-mono text-muted-foreground shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#4cc38a] animate-pulse" />
            <span className="text-foreground font-medium">Kiroween 2026</span>
            <span>·</span>
            <span>Grand-Final Autonomous Judge</span>
            <span>·</span>
            <span className="text-muted-foreground/80">Inngest Engine Active</span>
          </div>

          {/* Clean Editorial Headline with Balanced Typography */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-medium tracking-tight text-foreground leading-[1.06] max-w-5xl mx-auto [text-wrap:balance]">
            Deterministic Code Review for High-Stakes Hackathons
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto [text-wrap:pretty]">
            Mounts candidate repositories directly into an in-memory Virtual File System (VFS).
            Extracts verifiable AST line citations across 6 Grand-Final rubrics. Zero LLM hallucinations.
          </p>

          {/* Subtle Clean Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-4">
            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-11 px-6 text-xs sm:text-sm font-medium rounded-full bg-foreground text-background hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer shadow-xs"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Launch Reviewer Studio</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-80" />
              </button>
            </Link>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-11 px-6 text-xs sm:text-sm font-medium rounded-full border border-border/80 bg-background/80 hover:bg-secondary/70 backdrop-blur-md text-foreground active:scale-[0.98] transition-all duration-150 cursor-pointer shadow-2xs"
              >
                <Terminal className="w-4 h-4 text-muted-foreground" />
                <span>Explore Leaderboard ({totalSubmissions})</span>
              </button>
            </Link>

            <Link href="/rubrics">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-11 px-6 text-xs sm:text-sm font-medium rounded-full border border-border/80 bg-background/80 hover:bg-secondary/70 backdrop-blur-md text-foreground active:scale-[0.98] transition-all duration-150 cursor-pointer shadow-2xs"
              >
                <ShieldCheck className="w-4 h-4 text-muted-foreground" />
                <span>Rubrics (60 pts)</span>
              </button>
            </Link>
          </div>

          {/* Micro-Metrics Indicator Strip */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
              <span>&lt; 210ms VFS Traversal</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-foreground/60" />
              <span>100% Deterministic Proofs</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-foreground/60" />
              <span>Zero LLM Hallucinations</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
              <span>Inngest Durable Queue</span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Interactive VFS Inspection Console (Clean, Unconstrained) */}
      <section className="relative z-20 -mt-10 sm:-mt-14 w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="rounded-2xl border border-border/80 bg-card/95 backdrop-blur-xl shadow-xl overflow-hidden transition-all duration-300">
          {/* Chrome Header */}
          <div className="px-6 py-3.5 bg-secondary/50 border-b border-border/70 flex items-center justify-between text-xs font-mono text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
              </div>
              <span className="ml-2 text-foreground font-medium">vfs-runtime://preetjain2200/stellar-tickets</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-[#4cc38a] font-mono">● VFS Mounted (18ms)</span>
              <span className="text-[11px] text-muted-foreground hidden sm:inline">100% Verified Citations</span>
            </div>
          </div>

          {/* Console Body: Left Terminal Trace, Right Scorecard Verdict */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border/70">
            {/* Left: Terminal Trace (7 cols) */}
            <div className="lg:col-span-7 p-6 font-mono text-xs bg-zinc-950 text-zinc-300 dark:bg-[#0c0c0e] dark:text-zinc-200 space-y-3.5 leading-relaxed overflow-x-auto">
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
            <div className="lg:col-span-5 p-6 bg-card space-y-5 text-xs flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between pb-3 border-b border-border/70">
                  <div>
                    <div className="font-medium text-base text-foreground">Stellar Tickets</div>
                    <div className="text-xs text-muted-foreground font-mono">@preetjain2200 · Cinema Booking Engine</div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-2xl font-medium text-foreground">
                      42 <span className="text-xs text-muted-foreground font-normal">/ 60</span>
                    </div>
                    <span className="text-xs text-[#4cc38a] font-medium">Rank #1 Contender</span>
                  </div>
                </div>

                <div className="space-y-2 pt-4 font-mono text-xs">
                  <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                    <span className="text-muted-foreground">1. Authentication</span>
                    <span className="text-foreground font-medium">10 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                    <span className="text-muted-foreground">2. Route Protection</span>
                    <span className="text-foreground font-medium">8 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                    <span className="text-muted-foreground">3. Booking Logic</span>
                    <span className="text-foreground font-medium">8 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                    <span className="text-muted-foreground">4. Code Structure</span>
                    <span className="text-foreground font-medium">6 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                    <span className="text-muted-foreground">5. Starter Extension</span>
                    <span className="text-foreground font-medium">6 / 10 pts</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-muted-foreground">6. Frontend SPA State</span>
                    <span className="text-foreground font-medium">4 / 10 pts</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border/60 flex items-center gap-3">
                <Link href="/project/proj_sample_01" className="flex-1">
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

      {/* Bento Grid Architecture with Hairline Isometric Figures (Functional Wide Width) */}
      <section className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-24 sm:py-32 space-y-12">
        {/* Section Header */}
        <div className="max-w-2xl space-y-3">
          <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            // Architecture &amp; Verification Matrix
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-foreground [text-wrap:balance]">
            Deterministic Judging Engine
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed [text-wrap:pretty]">
            Traditional LLM evaluators hallucinate code they never read. Kiroween enforces deterministic
            AST citations, in-memory virtual file systems, and Inngest durable step functions.
          </p>
        </div>

        {/* Bento Grid: 12 Columns Wide, Generous Breathing Space, No Repetitive Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Bento Tile 1 (Spanning 7 Columns): In-Memory VFS Terrain Hairline Figure */}
          <div className="lg:col-span-7 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <FolderGit2 className="w-4 h-4 text-foreground" />
                <span>01 / Virtual File System</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight">
                RAM-Mounted VFS &amp; AST Radar
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                Repositories are cloned into an in-memory Virtual File System without touching the host disk.
                Hovering over the isometric terrain inspects AST nodes and extracts verifiable line coordinates.
              </p>
            </div>

            {/* Hairline Figure 1: VFS Terrain */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <HairlineFigure figure={vfsTerrainFigure} autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/50">
              <span className="text-foreground">● In-Memory RAM Tree</span>
              <span>·</span>
              <span>&lt; 210ms Traversal</span>
              <span>·</span>
              <span>Zero Host Disk Pollution</span>
            </div>
          </div>

          {/* Bento Tile 2 (Spanning 5 Columns): 60-Point Rubrics Deck Hairline Figure */}
          <div className="lg:col-span-5 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-foreground" />
                <span>02 / Rubrics Calibration</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight">
                60-Point Grand-Final Rubrics
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Standardized calibration deck. Each rubric requires deterministic line citations. Pulling a card inspects its criteria.
              </p>
            </div>

            {/* Hairline Figure 2: Rubric Deck */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <HairlineFigure figure={rubricDeckFigure} autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/50">
              <span className="text-foreground">● 6 Core Disciplines</span>
              <span>·</span>
              <span>Weighted Scorecards</span>
              <span>·</span>
              <Link href="/rubrics" className="text-foreground hover:underline">
                View Rubrics →
              </Link>
            </div>
          </div>

          {/* Bento Tile 3 (Spanning 6 Columns): Durable Inngest Step Functions */}
          <div className="lg:col-span-6 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <Layers className="w-4 h-4 text-foreground" />
                <span>03 / Workflow Orchestration</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight">
                Durable Inngest Execution Engine
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Backed by Inngest serverless step functions. Ensures sequential queue rate-limiting (1 repo/s),
                exponential retry backoff on transient errors, and decoupled webhook dispatch.
              </p>
            </div>

            {/* Visual Step Lock Pipeline */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-5 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-border/50 text-[11px]">
                <span className="text-muted-foreground">// inngest-pipeline.ts</span>
                <span className="text-[#4cc38a]">Concurrency: 1 · Retries: 2</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border/50">
                  <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-[10px] text-foreground font-bold">1</span>
                  <div className="flex-1">
                    <div className="text-foreground font-medium">step.run('mount-vfs')</div>
                    <div className="text-[11px] text-muted-foreground">Clone repo tree into RAM Virtual File System</div>
                  </div>
                  <span className="text-[11px] text-[#4cc38a]">18ms</span>
                </div>
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border/50">
                  <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-[10px] text-foreground font-bold">2</span>
                  <div className="flex-1">
                    <div className="text-foreground font-medium">step.run('ast-macro-grep')</div>
                    <div className="text-[11px] text-muted-foreground">Execute AST regex queries across 6 rubrics</div>
                  </div>
                  <span className="text-[11px] text-[#4cc38a]">92ms</span>
                </div>
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border/50">
                  <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-[10px] text-foreground font-bold">3</span>
                  <div className="flex-1">
                    <div className="text-foreground font-medium">step.sendEvent('webhook.dispatch')</div>
                    <div className="text-[11px] text-muted-foreground">Emit scorecard results to judging portal &amp; Slack</div>
                  </div>
                  <span className="text-[11px] text-muted-foreground">Async</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/50">
              <span>Endpoint: /api/inngest</span>
              <Link href="/settings" className="text-foreground hover:underline">
                Configure Engine Keys →
              </Link>
            </div>
          </div>

          {/* Bento Tile 4 (Spanning 6 Columns): Deterministic Citations vs Hallucinations */}
          <div className="lg:col-span-6 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <FileCode2 className="w-4 h-4 text-foreground" />
                <span>04 / Verification Standard</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight">
                Deterministic Line Proofs
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Points are rejected unless accompanied by exact source file and line range proofs.
                Zero tolerance for LLM guesswork or ungrounded assertions.
              </p>
            </div>

            {/* Proof Comparison Stage */}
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

            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/50">
              <span>Citation Verification Rate: 100%</span>
              <span className="text-foreground">Auditable JSON Export</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Benchmark Contenders Strip (Full Width) */}
      {topEvaluations.length > 0 && (
        <section className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-16 space-y-8 border-t border-border/50">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                // Live Standings
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
                Current Grand-Final Benchmark Standings
              </h2>
            </div>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-medium rounded-full border border-border bg-background hover:bg-secondary/60 text-foreground transition-colors cursor-pointer"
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
                      <span className="w-2 h-2 rounded-full bg-[#4cc38a]" />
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

      {/* Clean Bottom Call to Action (Full Functional Width with Breathing Space) */}
      <section className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-20 sm:py-28">
        <div className="rounded-3xl border border-border/70 bg-secondary/30 backdrop-blur-md p-10 sm:p-16 text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-foreground [text-wrap:balance]">
              Ready to evaluate hackathon repositories?
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed [text-wrap:pretty]">
              Queue candidate codebases for automated judging with zero hallucinations, verified source line citations,
              and durable Inngest background orchestration.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-10 px-6 text-xs sm:text-sm font-medium rounded-full bg-foreground text-background hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer shadow-xs"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Start Batch Ingestion</span>
              </button>
            </Link>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-10 px-6 text-xs sm:text-sm font-medium rounded-full border border-border/80 bg-background hover:bg-secondary/70 text-foreground active:scale-[0.98] transition-all duration-150 cursor-pointer"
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
