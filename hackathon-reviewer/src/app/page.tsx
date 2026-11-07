import Link from 'next/link';
import {
  ArrowRight,
  UploadCloud,
  Terminal,
  FolderGit2,
  ShieldCheck,
  Layers,
  FileCode2,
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
        HERO SECTION: Constrained Width Card with Interactive BoxCanvas Background
        Constrained cleanly to max-w-6xl, perfectly matching the navbar and content grid.
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-10">
        <div className="relative w-full rounded-3xl border border-border/80 overflow-hidden shadow-lg min-h-[520px] sm:min-h-[580px] flex items-center justify-center bg-card">
          {/* Background Canvas Layer with /image.png */}
          <div className="absolute inset-0 z-0">
            <BoxCanvas
              imageSrc="/image.png"
              fallbackSrc="/image.png"
              cellSize={50}
              maxScale={2.1}
              proximityRadius={180}
              containerClassName="w-full h-full min-h-[520px] sm:min-h-[580px]"
            />
            {/* Luminous soft gradient to assure high text contrast while keeping scenic artwork vivid */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/95 via-background/50 to-background/20 dark:from-background/95 dark:via-background/60 dark:to-background/30" />
          </div>

          {/* Centered Constrained Hero Content */}
          <div className="relative z-10 w-full max-w-3xl mx-auto px-6 py-16 sm:py-20 text-center flex flex-col items-center space-y-6">
            {/* Status Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-background/90 dark:bg-card/90 backdrop-blur-md border border-border/80 text-xs font-mono text-muted-foreground shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#4cc38a]" />
              <span className="text-foreground font-medium">Kiroween 2026</span>
              <span>·</span>
              <span>Grand-Final Autonomous Judge</span>
            </div>

            {/* Editorial Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-foreground leading-[1.08] [text-wrap:balance]">
              Deterministic code review for high-stakes hackathons
            </h1>

            {/* Subhead */}
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto [text-wrap:pretty]">
              Mounts candidate repositories into an in-memory Virtual File System (VFS).
              Extracts verifiable AST line citations across 6 Grand-Final rubrics with zero LLM hallucinations.
            </p>

            {/* Two Clean, Subtle Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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
                  className="inline-flex items-center gap-2 h-10 px-5 text-xs sm:text-sm font-medium rounded-full border border-border/80 bg-background/90 hover:bg-secondary/80 backdrop-blur-md text-foreground active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Terminal className="w-4 h-4 text-muted-foreground" />
                  <span>Leaderboard ({totalSubmissions})</span>
                </button>
              </Link>
            </div>

            {/* Quiet Tabular Meta Row */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs font-mono text-muted-foreground px-5 py-2 rounded-full bg-background/85 dark:bg-card/85 backdrop-blur-md border border-border/60 shadow-2xs">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                <span>&lt; 210ms VFS Traversal</span>
              </div>
              <span>·</span>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-foreground/60" />
                <span>100% Citation Proofs</span>
              </div>
              <span>·</span>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-foreground/60" />
                <span>60-Point Standard</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        BENTO GRID: Fully Illustrated with Hairline Isometric Figures
        Constrained cleanly to max-w-6xl with 1px hairlines between cells.
        Every tile is interactive and powered by /hairline-create engine!
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="max-w-xl space-y-2 text-left">
          <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            // Architecture &amp; Verification Matrix
          </div>
          <h2 className="text-3xl font-medium tracking-tight text-foreground [text-wrap:balance]">
            Deterministic judging engine
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed [text-wrap:pretty]">
            Traditional LLM evaluators hallucinate code they never read. Kiroween enforces deterministic
            AST citations, in-memory virtual file systems, and Inngest durable steps.
          </p>
        </div>

        {/* 12-Column Architectural Bento Grid with 1px Hairlines */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-border/80 rounded-2xl overflow-hidden border border-border/80 shadow-xs">
          {/* Tile 1 (7 cols): In-Memory VFS Radar & File Tree */}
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

          {/* Tile 2 (5 cols): 60-Point Rubrics Deck */}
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

          {/* Tile 3 (6 cols): Durable Inngest Step Sluice Locks */}
          <div className="lg:col-span-6 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <Layers className="w-4 h-4 text-foreground" />
                <span>03 / Workflow Orchestration</span>
              </div>
              <h3 className="text-xl font-medium text-foreground tracking-tight">
                Durable Inngest Execution Pipeline
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Powered by Inngest serverless step functions. Ensures sequential queue rate-limiting (1 repo/s),
                exponential retry backoff on transient errors, and decoupled webhook dispatch.
              </p>
            </div>

            {/* Hairline Isometric Figure 3 */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <HairlineFigure figureName="inngest-pipeline" autoPlayTour={true} />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-3 border-t border-border/50">
              <span>Endpoint: /api/inngest</span>
              <Link href="/settings" className="text-foreground hover:underline">
                Configure Engine Keys →
              </Link>
            </div>
          </div>

          {/* Tile 4 (6 cols): Deterministic AST Citation Loupe */}
          <div className="lg:col-span-6 bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <FileCode2 className="w-4 h-4 text-foreground" />
                <span>04 / Verification Standard</span>
              </div>
              <h3 className="text-xl font-medium text-foreground tracking-tight">
                Deterministic Line Citation Loupe
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Points are rejected unless accompanied by exact source file and line range proofs.
                Sliding over the isometric register inspects verified AST line spans.
              </p>
            </div>

            {/* Hairline Isometric Figure 4 */}
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <HairlineFigure figureName="proof-loupe" autoPlayTour={true} />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-3 border-t border-border/50">
              <span>Citation Verification Rate: 100%</span>
              <span className="text-foreground">Auditable JSON Export</span>
            </div>
          </div>
        </div>
      </section>

      {/* 
        LIVE BENCHMARK CONTENDERS: Clean Wide Grid (Constrained to max-w-6xl)
      */}
      {topEvaluations.length > 0 && (
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-6 border-t border-border/50">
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
        QUIET BOTTOM CALL TO ACTION (Constrained to max-w-6xl)
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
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
