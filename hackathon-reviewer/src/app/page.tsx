import Link from 'next/link';
import {
  ArrowRight,
  UploadCloud,
  Terminal,
  FolderGit2,
  ShieldCheck,
  Layers,
  FileCode2,
  CheckCircle2,
  Star,
  Cpu,
  Clock,
  Lock,
  Scale,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import BoxCanvas from '@/components/box-canvas';
import HairlineFigure from '@/components/hairline/hairline-figure';
import { RubricExplorer } from '@/components/rubric-explorer';
import { getAllEvaluations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const evaluations = await getAllEvaluations();
  const topEvaluations = evaluations.slice(0, 3);
  const totalSubmissions = evaluations.length;

  return (
    <div className="flex flex-col min-h-screen font-sans selection:bg-[#1E66F5] selection:text-white w-full bg-slate-50/50 dark:bg-background">
      {/* 
        ========================================================================
        1. HERO SECTION: Constrained Width Card with Scenic Background & BoxCanvas
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-12">
        <div className="relative w-full rounded-3xl border border-slate-200/90 dark:border-border/80 overflow-hidden shadow-sm min-h-[540px] sm:min-h-[600px] flex items-center justify-center bg-white dark:bg-card">
          {/* Scenic Background Canvas Layer with /image.png */}
          <div className="absolute inset-0 z-0">
            <BoxCanvas
              imageSrc="/image.png"
              fallbackSrc="/image.png"
              cellSize={48}
              maxScale={2.1}
              proximityRadius={180}
              containerClassName="w-full h-full min-h-[540px] sm:min-h-[600px]"
            />
            {/* Luminous soft white fade to match reference aesthetic */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-white via-white/80 to-transparent dark:from-background dark:via-background/80 dark:to-transparent" />
          </div>

          {/* Centered Constrained Hero Content */}
          <div className="relative z-10 w-full max-w-3xl mx-auto px-6 py-16 sm:py-20 text-center flex flex-col items-center space-y-6">
            {/* Status Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-card/90 backdrop-blur-md border border-slate-200/90 dark:border-border/80 text-xs font-mono text-slate-600 dark:text-muted-foreground shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#1E66F5] animate-pulse" />
              <span className="text-slate-900 dark:text-foreground font-semibold">Kiroween 2026</span>
              <span>·</span>
              <span>Grand-Final Autonomous Code Judge</span>
            </div>

            {/* Headline with Signature Royal Blue Highlight Pill */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-[1.1] [text-wrap:balance]">
              Deterministic code review that{' '}
              <span className="inline-block bg-[#1E66F5] text-white px-3.5 py-0.5 rounded-2xl shadow-sm transform -rotate-1 hover:rotate-0 transition-transform">
                PROVES
              </span>{' '}
              every single point
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto [text-wrap:pretty]">
              Mounts candidate repositories into an in-memory Virtual File System (VFS).
              Extracts verifiable AST line citations across 6 Grand-Final rubrics with zero LLM hallucinations.
            </p>

            {/* Action Buttons: Royal Blue Primary & Outline Secondary */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/evaluate">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold rounded-full bg-[#1E66F5] hover:bg-[#1554d1] text-white active:scale-[0.98] transition-all cursor-pointer shadow-sm"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Launch Reviewer Studio</span>
                  <ArrowRight className="w-4 h-4 opacity-90" />
                </button>
              </Link>

              <Link href="/leaderboard">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold rounded-full border border-slate-200/90 dark:border-border/80 bg-white/90 dark:bg-card/90 hover:bg-slate-100/80 dark:hover:bg-secondary/80 backdrop-blur-md text-slate-900 dark:text-foreground active:scale-[0.98] transition-all cursor-pointer shadow-xs"
                >
                  <Terminal className="w-4 h-4 text-slate-500" />
                  <span>Explore Leaderboard ({totalSubmissions})</span>
                </button>
              </Link>
            </div>

            {/* Tabular Engine Guarantees Pill */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs font-mono text-slate-600 dark:text-muted-foreground px-5 py-2.5 rounded-full bg-white/90 dark:bg-card/85 backdrop-blur-md border border-slate-200/80 dark:border-border/60 shadow-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-slate-900 dark:text-slate-200 font-medium">&lt; 210ms VFS Traversal</span>
              </div>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1E66F5]" />
                <span className="text-slate-900 dark:text-slate-200 font-medium">100% Citation Proofs</span>
              </div>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span className="text-slate-900 dark:text-slate-200 font-medium">60-Point Standard</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        2. BENTO GRID (2x2): Hairline Isometric Line Figures & Squircle Badges
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="max-w-2xl space-y-2 text-left">
          <div className="text-xs font-mono text-[#1E66F5] uppercase tracking-wider font-semibold">
            // Architecture &amp; Verification Matrix
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground [text-wrap:balance]">
            Engine capabilities that{' '}
            <span className="inline-block bg-[#1E66F5] text-white px-3 py-0.5 rounded-xl text-2xl sm:text-3xl font-bold">
              PROVE
            </span>{' '}
            every score
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-muted-foreground leading-relaxed [text-wrap:pretty]">
            Traditional LLM evaluators hallucinate code they never read. Kiroween enforces deterministic
            AST citations, in-memory virtual file systems, and Inngest durable steps.
          </p>
        </div>

        {/* 2x2 Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bento Card 1: VFS Radar (Squircle Blue) */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#1E66F5] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <FolderGit2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">01 / VFS File Tree</div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                    In-Memory VFS Traversal
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Candidate repositories are cloned into RAM without touching the host disk.
                Hovering over the isometric terrain inspects AST nodes and extracts verifiable line coordinates in under 210ms.
              </p>
            </div>

            {/* Hairline Isometric Figure 1 */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-border/60 bg-slate-50/70 dark:bg-secondary/20 p-4">
              <HairlineFigure figureName="vfs-radar" autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-500 pt-3 border-t border-slate-100 dark:border-border/50">
              <span className="text-slate-900 dark:text-slate-200 font-semibold">● In-Memory RAM Tree</span>
              <span>&lt; 210ms Traversal</span>
              <span className="text-emerald-600 font-semibold">Zero Disk I/O</span>
            </div>
          </div>

          {/* Bento Card 2: Rubrics Deck (Squircle Amber) */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">02 / Standard Calibration</div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                    Deterministic 60-pt Rubrics
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Auth, concurrency, route guards, modular architecture, starter extensions, and state verified with zero subjectivity or LLM hallucination.
              </p>
            </div>

            {/* Hairline Isometric Figure 2 */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-border/60 bg-slate-50/70 dark:bg-secondary/20 p-4">
              <HairlineFigure figureName="rubric-deck" autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-500 pt-3 border-t border-slate-100 dark:border-border/50">
              <span className="text-slate-900 dark:text-slate-200 font-semibold">● 6 Core Disciplines</span>
              <span>Strict Point Ceilings</span>
              <Link href="/rubrics" className="text-[#1E66F5] hover:underline font-semibold">
                View Rubrics →
              </Link>
            </div>
          </div>

          {/* Bento Card 3: Inngest Sluice Locks (Squircle Rose) */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-rose-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">03 / Background Engine</div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                    Durable Inngest Orchestration
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Serverless step functions guarantee sequential queue rate-limiting (1 repo/s), exponential retry backoff on transient network faults, and decoupled dispatch.
              </p>
            </div>

            {/* Hairline Isometric Figure 3 */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-border/60 bg-slate-50/70 dark:bg-secondary/20 p-4">
              <HairlineFigure figureName="inngest-pipeline" autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-500 pt-3 border-t border-slate-100 dark:border-border/50">
              <span className="text-slate-900 dark:text-slate-200 font-semibold">● /api/inngest</span>
              <span>Durable Step Functions</span>
              <Link href="/settings" className="text-[#1E66F5] hover:underline font-semibold">
                Configure Keys →
              </Link>
            </div>
          </div>

          {/* Bento Card 4: Citation Loupe (Squircle Orange) */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-orange-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <FileCode2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500 uppercase">04 / Mathematical Proof</div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                    Cryptographic Proof Logs
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Points are rejected unless accompanied by exact source file and line range proofs. Every score is linked to a SHA-256 commit hash for dispute-free judging.
              </p>
            </div>

            {/* Hairline Isometric Figure 4 */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-border/60 bg-slate-50/70 dark:bg-secondary/20 p-4">
              <HairlineFigure figureName="proof-loupe" autoPlayTour={true} />
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-500 pt-3 border-t border-slate-100 dark:border-border/50">
              <span className="text-emerald-600 font-semibold">● 100% Citation Rate</span>
              <span>SHA-256 Receipts</span>
              <span className="text-slate-900 dark:text-slate-200 font-semibold">Zero LLM Drift</span>
            </div>
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        3. INTERACTIVE SHOWCASE: Rubric & AST Proof Explorer
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs font-mono text-[#1E66F5] uppercase tracking-wider font-semibold">
            // Interactive Demonstration
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Explore live AST proof extraction
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Click through the six evaluation disciplines to inspect real syntax trees and line citation rules.
          </p>
        </div>

        <RubricExplorer />
      </section>

      {/* 
        ========================================================================
        4. JUDGE REVIEWS / TESTIMONIALS: Masonry Grid with Royal Blue Hero Card
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs font-mono text-[#1E66F5] uppercase tracking-wider font-semibold">
            // Peer Validated
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Trusted by hackathon organizers &amp; lead judges
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Proven under high-concurrency deadlines across grand-final collegiate and web3 hackathons.
          </p>
        </div>

        {/* 3-Column Testimonials Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Column 1 (Left - 2 White Cards) */}
          <div className="space-y-6 flex flex-col justify-between">
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                &ldquo;Kiroween removed 90% of our manual repo inspection overhead. Contestants get total transparency on why points were awarded or deducted.&rdquo;
              </p>
              <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                  MV
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Marcus Vance</div>
                  <div className="text-[11px] text-slate-500 font-mono">Lead DevRel · CloudScale</div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                &ldquo;The concurrency lock checks caught a subtle race condition in our top submission that three human judges completely missed during live demos.&rdquo;
              </p>
              <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                  SL
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Sarah Lin</div>
                  <div className="text-[11px] text-slate-500 font-mono">Tech Lead · FinTech Hack 2026</div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2 (Center - SIGNATURE ROYAL BLUE HERO CARD) */}
          <div className="rounded-3xl bg-[#1E66F5] text-white p-8 sm:p-9 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
            {/* Background geometric flare */}
            <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />

            <div className="space-y-4 relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white font-mono text-[11px] tracking-wide backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Featured Review</span>
              </div>

              <div className="flex items-center gap-1 text-yellow-300">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                ))}
              </div>

              <blockquote className="text-base sm:text-lg font-medium leading-relaxed">
                &ldquo;We evaluated 140+ submissions in under 3 minutes with Kiroween. The deterministic AST proofs eliminated all judging disputes and subjectivity. It set a new gold standard for competitive hackathons.&rdquo;
              </blockquote>
            </div>

            <div className="pt-6 border-t border-white/20 flex items-center gap-3.5 relative z-10">
              <div className="w-11 h-11 rounded-full bg-white text-[#1E66F5] font-extrabold text-sm flex items-center justify-center shadow-md">
                AR
              </div>
              <div>
                <div className="text-sm font-bold text-white">Alex Rivera</div>
                <div className="text-xs text-blue-100 font-mono">Lead Hackathon Judge · Kiroween 2026</div>
              </div>
            </div>
          </div>

          {/* Column 3 (Right - 2 White Cards) */}
          <div className="space-y-6 flex flex-col justify-between">
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                &ldquo;Zero hallucinations is not marketing fluff. If a team claims refresh token rotation, Kiroween actually verifies the HMAC signature logic in RAM.&rdquo;
              </p>
              <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                  ER
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Elena Rostova</div>
                  <div className="text-[11px] text-slate-500 font-mono">Principal Systems Architect</div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                &ldquo;The Inngest pipeline handled 80 concurrent repository mounts without dropping a single event or overloading our server memory.&rdquo;
              </p>
              <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                  DC
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">David Chen</div>
                  <div className="text-[11px] text-slate-500 font-mono">Founder · HackSprint Global</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        5. LIVE STANDINGS: Database Benchmark Contenders
        ========================================================================
      */}
      {topEvaluations.length > 0 && (
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-[#1E66F5] font-mono uppercase tracking-wider font-semibold">
                // Live Standings
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                Current Grand-Final Standings
              </h2>
            </div>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-full border border-slate-200/90 dark:border-border bg-white dark:bg-card hover:bg-slate-100/80 dark:hover:bg-secondary/60 text-slate-900 dark:text-foreground transition-colors cursor-pointer shadow-xs"
              >
                <span>View all {totalSubmissions} submissions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topEvaluations.map((project) => (
              <Link key={project.id} href={`/project/${project.id}`}>
                <div className="group rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card hover:border-[#1E66F5] dark:hover:border-[#1E66F5] p-6 space-y-4 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#1E66F5] font-bold">#{project.rank} Contender</span>
                    <span className="text-lg font-extrabold text-slate-900 dark:text-foreground tabular-nums">
                      {project.totalScore}{' '}
                      <span className="text-xs text-slate-500 font-normal">/ 60 pts</span>
                    </span>
                  </div>

                  <div>
                    <div className="font-bold text-base text-slate-900 dark:text-foreground group-hover:text-[#1E66F5] transition-colors truncate">
                      {project.name}
                    </div>
                    <div className="text-xs text-slate-500 font-mono">@{project.author}</div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  <div className="pt-3 border-t border-slate-100 dark:border-border/50 flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {project.verificationRate}% VFS Match
                    </span>
                    <span className="text-slate-900 dark:text-slate-200 font-medium group-hover:translate-x-0.5 transition-transform">
                      Scorecard →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 
        ========================================================================
        6. TECHNICAL GUARANTEES ROW: 3 Pillars
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-3 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#1E66F5] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Sub-second VFS Indexing
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              In-memory tree traversal parses TypeScript ASTs directly in RAM in &lt;210ms with zero host storage footprint.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-3 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Deterministic AST Proofs
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Every score point is backed by an exact file and line number reference, preventing LLM hallucinations.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-3 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Durable Inngest Pipelines
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Automated retries, step-level idempotency, and high-volume queuing safely orchestrate large event loads.
            </p>
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        7. PRICING & JUDGING TIERS: Community Free vs Grand-Final Enterprise
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs font-mono text-[#1E66F5] uppercase tracking-wider font-semibold">
            // Evaluation Tiers
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Simple, transparent judging plans
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            From regional hackathons to 1,000+ developer global competitions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Tier: White Card */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-8 sm:p-9 flex flex-col justify-between space-y-6 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold uppercase text-slate-500">
                  Community Tier
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-secondary text-slate-700 dark:text-slate-300 font-mono">
                  Open Source
                </span>
              </div>

              <div>
                <div className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                  $0
                </div>
                <div className="text-xs text-slate-500 mt-1">Free forever for local &amp; student hackathons</div>
              </div>

              <ul className="space-y-3 pt-4 border-t border-slate-100 dark:border-border/60 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E66F5]" />
                  <span>Up to 50 repository evaluations per month</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E66F5]" />
                  <span>Standard 60-point Grand-Final Rubrics</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E66F5]" />
                  <span>In-memory RAM VFS indexing</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E66F5]" />
                  <span>Public Leaderboard &amp; JSON proof exports</span>
                </li>
              </ul>
            </div>

            <Link href="/evaluate">
              <button
                type="button"
                className="w-full h-11 rounded-full border border-slate-300 dark:border-border bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-secondary/60 text-slate-900 dark:text-foreground font-semibold text-xs tracking-tight transition-all cursor-pointer shadow-2xs"
              >
                Start Free Evaluation
              </button>
            </Link>
          </div>

          {/* Enterprise Tier: SIGNATURE ROYAL BLUE FEATURED CARD */}
          <div className="rounded-3xl bg-[#1E66F5] text-white p-8 sm:p-9 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold uppercase text-blue-100">
                  Grand-Final Enterprise
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-mono font-semibold">
                  Most Popular
                </span>
              </div>

              <div>
                <div className="text-4xl font-extrabold text-white tracking-tight">
                  $499
                </div>
                <div className="text-xs text-blue-100 mt-1">Per hackathon · Unlimited contenders</div>
              </div>

              <ul className="space-y-3 pt-4 border-t border-white/20 text-xs text-white">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Unlimited repository submissions &amp; re-runs</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Dedicated Inngest concurrency &amp; rate limit pools</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Custom rubric YAML schema calibration</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Cryptographic judge audit log &amp; webhook dispatch</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>24/7 Priority Discord &amp; Slack judge support</span>
                </li>
              </ul>
            </div>

            <Link href="/evaluate">
              <button
                type="button"
                className="w-full h-11 rounded-full bg-white hover:bg-slate-100 text-[#1E66F5] font-bold text-xs tracking-tight transition-all cursor-pointer shadow-md"
              >
                Deploy Reviewer Studio
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        8. FREQUENTLY ASKED QUESTIONS: 2-Column Grid with Number Badges
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs font-mono text-[#1E66F5] uppercase tracking-wider font-semibold">
            // FAQ &amp; Specifications
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
            Frequently asked questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Everything you need to know about deterministic AST judging.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-bold flex items-center justify-center">
                01
              </span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                How does VFS prevent disk contamination?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              Repositories are extracted entirely into memory-backed nodes without touching the operating system file system. Once the evaluation pipeline finishes, garbage collection frees the RAM.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-bold flex items-center justify-center">
                02
              </span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                Why are LLM hallucinations impossible?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              Scores are never generated via unconstrained prose. Every rubric check requires an affirmative AST node match and verifiable source file line number range before points can be credited.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-bold flex items-center justify-center">
                03
              </span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                How does Inngest handle submission spikes?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              When hundreds of teams submit simultaneously before midnight, Inngest buffers events into durable queues with strict concurrency control, ensuring server memory is never exhausted.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-bold flex items-center justify-center">
                04
              </span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                Can we customize the 60-point rubrics?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              Yes. You can edit rubric definitions via the Settings page or upload a custom rubric JSON/YAML specifying point weights, required regex patterns, and AST verification rules.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-bold flex items-center justify-center">
                05
              </span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                What languages and frameworks are supported?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              TypeScript, JavaScript, Python, Go, Rust, and SQL are supported natively with AST parsing. Other languages are evaluated with deterministic pattern-matching and structural AST grammars.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2.5 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-bold flex items-center justify-center">
                06
              </span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                How do contestants verify their scorecards?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              Contestants can open their project on the public leaderboard to inspect the exact line spans highlighted by the engine, complete with SHA-256 commit verification fingerprints.
            </p>
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        9. BOTTOM CALL TO ACTION BANNER: Clean Slate Card with Blue Button
        ========================================================================
      */}
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-10 sm:p-14 text-center space-y-6 shadow-sm">
          <div className="max-w-xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-mono text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ready for the Grand-Final</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground [text-wrap:balance]">
              Start evaluating repositories with{' '}
              <span className="inline-block bg-[#1E66F5] text-white px-3.5 py-0.5 rounded-xl">
                ZERO
              </span>{' '}
              hallucinations
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed [text-wrap:pretty]">
              Queue candidate codebases for automated judging with verified source line citations and durable Inngest background orchestration.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold rounded-full bg-[#1E66F5] hover:bg-[#1554d1] text-white active:scale-[0.98] transition-all cursor-pointer shadow-sm"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Launch Reviewer Studio</span>
                <ArrowRight className="w-4 h-4 opacity-80" />
              </button>
            </Link>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold rounded-full border border-slate-200/90 dark:border-border/80 bg-white hover:bg-slate-50 dark:bg-card dark:hover:bg-secondary/60 text-slate-900 dark:text-foreground active:scale-[0.98] transition-all cursor-pointer shadow-xs"
              >
                <Terminal className="w-4 h-4 text-slate-500" />
                <span>Browse Full Leaderboard</span>
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
