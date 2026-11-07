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
  Sparkles,
} from 'lucide-react';
import BoxCanvas from '@/components/box-canvas';
import HairlineFigure from '@/components/hairline/hairline-figure';
import { RubricExplorer } from '@/components/rubric-explorer';
import { DottedGuide } from '@/components/ui/dotted-guide';
import { getAllEvaluations } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const evaluations = await getAllEvaluations();
  const topEvaluations = evaluations.slice(0, 3);
  const totalSubmissions = evaluations.length;

  return (
    <div className="relative flex flex-col min-h-screen font-sans selection:bg-[#1E66F5] selection:text-white w-full bg-white dark:bg-background overflow-x-hidden">
      {/* 
        ========================================================================
        FRAMED CONTENT CONTAINER WITH CONFIGURABLE SVG DOTTED PATHS
        Vector-sharp round dots (customizable dotSize & gap) instead of CSS borders
        ========================================================================
      */}
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        {/* Left Vertical Configurable SVG Dotted Path */}
        <DottedGuide
          orientation="vertical"
          dotSize={1.5}
          gap={8}
          fade="top"
          className="absolute -left-2 top-0 bottom-0 text-slate-300 dark:text-border/70 z-20"
        />

        {/* Right Vertical Configurable SVG Dotted Path */}
        <DottedGuide
          orientation="vertical"
          dotSize={1.5}
          gap={8}
          fade="top"
          className="absolute -right-2 top-0 bottom-0 text-slate-300 dark:text-border/70 z-20"
        />

        {/* 
          ========================================================================
          ATMOSPHERIC MOUNTAIN HERO BACKGROUND (Underlays Navbar and Hero Area)
          Seamlessly fades down from scenic mountain peaks into pure white
          ========================================================================
        */}
        <div className="absolute inset-x-0 top-0 h-[480px] sm:h-[540px] -z-10 overflow-hidden pointer-events-none select-none">
          <BoxCanvas
            imageSrc="/image.png"
            fallbackSrc="/image.png"
            cellSize={46}
            maxScale={2.1}
            proximityRadius={190}
            containerClassName="w-full h-full"
            ambientMotion={true}
          />
          {/* Luminous gentle gradient fade to pure white */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white dark:via-background/70 dark:to-background pointer-events-none" />
        </div>

        {/* 
          ======================================================================
          1. HERO SECTION: Title, Highlight Badge, Subtitle & Action Pills
          ======================================================================
        */}
        <section className="pt-32 sm:pt-40 pb-12 px-6 sm:px-8 text-center flex flex-col items-center relative z-10">
          {/* Centered Bold Headline with Signature Highlighter Pen Badge */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-[1.12] [text-wrap:balance] max-w-3xl">
            Deterministic code reviews that{' '}
            <span className="bg-[#1E66F5] text-white px-2.5 py-0.5 rounded-sm font-extrabold inline-block mx-1 shadow-xs">
              earn trust
            </span>{' '}
            in the first run
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto [text-wrap:pretty]">
            Kiroween is an autonomous code reviewer for high-stakes hackathons.
            We mount repositories into an in-memory Virtual File System (VFS) to extract
            verifiable AST line citations with zero LLM hallucinations.
          </p>

          {/* Action Buttons: Blue Pill with mini Avatar + White Pill */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-2.5 h-10 px-5 text-xs sm:text-sm font-semibold rounded-full bg-[#1E66F5] hover:bg-[#1554d1] text-white active:scale-[0.98] transition-all cursor-pointer shadow-sm"
              >
                <span>Launch Studio</span>
                <div className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center text-[10px] font-bold">
                  AR
                </div>
              </button>
            </Link>

            <Link href="/leaderboard">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-10 px-5 text-xs sm:text-sm font-semibold rounded-full border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-secondary/60 text-slate-800 dark:text-slate-200 active:scale-[0.98] transition-all cursor-pointer shadow-2xs"
              >
                <span>Explore our work</span>
              </button>
            </Link>
          </div>

          {/* Tabular Guarantees Pill */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-slate-600 dark:text-muted-foreground px-4 py-1.5 rounded-full bg-white/80 dark:bg-card/80 backdrop-blur-md border border-slate-200/70 dark:border-border/50">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>&lt; 210ms VFS Index</span>
            </div>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1E66F5]" />
              <span>100% Line Proofs</span>
            </div>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>60-Point Standard</span>
            </div>
          </div>
        </section>

        {/* 
          ======================================================================
          2. LOGOS STRIP (4 Columns with icons & 2-line descriptions)
          ======================================================================
        */}
        <section className="pt-6 pb-16 px-6 sm:px-8">
          <div className="text-center space-y-1 mb-8">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Some of the engines &amp; stacks
            </div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              we run in production
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 px-2 sm:px-6">
            {/* GitHub */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-secondary/60 flex items-center justify-center text-slate-900 dark:text-white shrink-0">
                <FolderGit2 className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">GitHub</div>
                <div className="text-[11px] text-slate-500 font-mono">AST &amp; repo indexing</div>
              </div>
            </div>

            {/* Inngest */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center text-rose-600 shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Inngest</div>
                <div className="text-[11px] text-slate-500 font-mono">Durable workflows</div>
              </div>
            </div>

            {/* Next.js */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-[#1E66F5] shrink-0">
                <Cpu className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Next.js</div>
                <div className="text-[11px] text-slate-500 font-mono">Edge runtime &amp; SSR</div>
              </div>
            </div>

            {/* SQLite */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 shrink-0">
                <Terminal className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">SQLite</div>
                <div className="text-[11px] text-slate-500 font-mono">Deterministic records</div>
              </div>
            </div>
          </div>
        </section>

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          3. PROCESS & MOMENTUM SECTION: Bento Grid with Hairline Figures
          ======================================================================
        */}
        <section className="py-14 px-6 sm:px-8 space-y-8">
          <div className="space-y-2 text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              A process tuned for momentum
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              Mount, traverse, extract, and prove. Nothing gets lost in the handoff.
            </p>
          </div>

          {/* 2x2 Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bento Card 1: VFS Radar (Squircle Blue) */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#1E66F5] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    <FolderGit2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-slate-500 uppercase">01 / VFS File Tree</div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                      In-Memory VFS Traversal
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Candidate repositories are cloned into RAM without touching the host disk.
                  Hovering over the isometric terrain inspects AST nodes and extracts verifiable line coordinates in under 210ms.
                </p>
              </div>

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
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-slate-500 uppercase">02 / Standard Calibration</div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                      Deterministic 60-pt Rubrics
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Auth, concurrency, route guards, modular architecture, starter extensions, and state verified with zero subjectivity or LLM hallucination.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-border/60 bg-slate-50/70 dark:bg-secondary/20 p-4">
                <HairlineFigure figureName="rubric-deck" autoPlayTour={true} />
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-500 pt-3 border-t border-slate-100 dark:border-border/50">
                <span className="text-slate-900 dark:text-slate-200 font-semibold">● 6 Core Disciplines</span>
                <Link href="/rubrics" className="text-[#1E66F5] hover:underline font-semibold">
                  View Rubrics →
                </Link>
              </div>
            </div>

            {/* Bento Card 3: Inngest Sluice Locks (Squircle Rose) */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-slate-500 uppercase">03 / Background Engine</div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                      Durable Inngest Orchestration
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Serverless step functions guarantee sequential queue rate-limiting (1 repo/s), exponential retry backoff on transient network faults, and decoupled dispatch.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-border/60 bg-slate-50/70 dark:bg-secondary/20 p-4">
                <HairlineFigure figureName="inngest-pipeline" autoPlayTour={true} />
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-500 pt-3 border-t border-slate-100 dark:border-border/50">
                <span className="text-slate-900 dark:text-slate-200 font-semibold">● /api/inngest</span>
                <Link href="/settings" className="text-[#1E66F5] hover:underline font-semibold">
                  Configure Keys →
                </Link>
              </div>
            </div>

            {/* Bento Card 4: Citation Loupe (Squircle Orange) */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    <FileCode2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-slate-500 uppercase">04 / Mathematical Proof</div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                      Cryptographic Proof Logs
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Points are rejected unless accompanied by exact source file and line range proofs. Every score is linked to a SHA-256 commit hash for dispute-free judging.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-border/60 bg-slate-50/70 dark:bg-secondary/20 p-4">
                <HairlineFigure figureName="proof-loupe" autoPlayTour={true} />
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-500 pt-3 border-t border-slate-100 dark:border-border/50">
                <span className="text-emerald-600 font-semibold">● 100% Citation Rate</span>
                <span className="text-slate-900 dark:text-slate-200 font-semibold">Zero LLM Drift</span>
              </div>
            </div>
          </div>
        </section>

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          4. INTERACTIVE RUBRICS & AST PROOF EXPLORER
          ======================================================================
        */}
        <section className="py-12 px-6 sm:px-8 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Live AST Proof Explorer
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Click through the six evaluation disciplines to inspect real syntax trees and line citation rules.
            </p>
          </div>

          <RubricExplorer />
        </section>

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          5. TESTIMONIALS MASONRY GRID (With Signature Royal Blue Hero Card)
          ======================================================================
        */}
        <section className="py-14 px-6 sm:px-8 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Trusted by hackathon organizers &amp; lead judges
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Proven under high-concurrency deadlines across grand-final collegiate and web3 hackathons.
            </p>
          </div>

          {/* 3-Column Masonry */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Left Column */}
            <div className="space-y-6 flex flex-col justify-between">
              <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;Kiroween removed 90% of our manual repo inspection overhead. Contestants get total transparency on why points were awarded or deducted.&rdquo;
                </p>
                <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                    MV
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Marcus Vance</div>
                    <div className="text-[10px] text-slate-500 font-mono">Lead DevRel · CloudScale</div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;The concurrency lock checks caught a subtle race condition in our top submission that three human judges completely missed during live demos.&rdquo;
                </p>
                <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                    SL
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Sarah Lin</div>
                    <div className="text-[10px] text-slate-500 font-mono">Tech Lead · FinTech Hack 2026</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Center Column: Signature Royal Blue Hero Card */}
            <div className="rounded-3xl bg-[#1E66F5] text-white p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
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
                <div className="w-10 h-10 rounded-full bg-white text-[#1E66F5] font-extrabold text-sm flex items-center justify-center shadow-md">
                  AR
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Alex Rivera</div>
                  <div className="text-xs text-blue-100 font-mono">Lead Hackathon Judge · Kiroween 2026</div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6 flex flex-col justify-between">
              <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;Zero hallucinations is not marketing fluff. If a team claims refresh token rotation, Kiroween actually verifies the HMAC signature logic in RAM.&rdquo;
                </p>
                <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                    ER
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Elena Rostova</div>
                    <div className="text-[10px] text-slate-500 font-mono">Principal Systems Architect</div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;The Inngest pipeline handled 80 concurrent repository mounts without dropping a single event or overloading our server memory.&rdquo;
                </p>
                <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                    DC
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">David Chen</div>
                    <div className="text-[10px] text-slate-500 font-mono">Founder · HackSprint Global</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          6. LIVE GRAND-FINAL STANDINGS
          ======================================================================
        */}
        {topEvaluations.length > 0 && (
          <section className="py-12 px-6 sm:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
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
                  <div className="group rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card hover:border-[#1E66F5] dark:hover:border-[#1E66F5] p-6 space-y-4 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[#1E66F5] font-bold">#{project.rank} Contender</span>
                      <span className="text-base font-extrabold text-slate-900 dark:text-foreground tabular-nums">
                        {project.totalScore}{' '}
                        <span className="text-xs text-slate-500 font-normal">/ 60 pts</span>
                      </span>
                    </div>

                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-foreground group-hover:text-[#1E66F5] transition-colors truncate">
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

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          7. PRICING TIERS (Community Free vs Grand-Final Enterprise)
          ======================================================================
        */}
        <section className="py-14 px-6 sm:px-8 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Simple, transparent judging plans
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              From regional hackathons to 1,000+ developer global competitions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free Tier */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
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
                  <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                    $0
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Free forever for local &amp; student hackathons</div>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-border/60 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                    <span>Up to 50 repository evaluations per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                    <span>Standard 60-point Grand-Final Rubrics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                    <span>In-memory RAM VFS indexing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E66F5]" />
                    <span>Public Leaderboard &amp; JSON proof exports</span>
                  </li>
                </ul>
              </div>

              <Link href="/evaluate">
                <button
                  type="button"
                  className="w-full h-10 rounded-full border border-slate-300 dark:border-border bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-secondary/60 text-slate-900 dark:text-foreground font-semibold text-xs tracking-tight transition-all cursor-pointer shadow-2xs"
                >
                  Start Free Evaluation
                </button>
              </Link>
            </div>

            {/* Enterprise Tier: Signature Royal Blue */}
            <div className="rounded-3xl bg-[#1E66F5] text-white p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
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
                  <div className="text-3xl font-extrabold text-white tracking-tight">
                    $499
                  </div>
                  <div className="text-xs text-blue-100 mt-1">Per hackathon · Unlimited contenders</div>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-white/20 text-xs text-white">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Unlimited repository submissions &amp; re-runs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Dedicated Inngest concurrency pools</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Custom rubric YAML schema calibration</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Cryptographic judge audit log &amp; webhooks</span>
                  </li>
                </ul>
              </div>

              <Link href="/evaluate">
                <button
                  type="button"
                  className="w-full h-10 rounded-full bg-white hover:bg-slate-100 text-[#1E66F5] font-bold text-xs tracking-tight transition-all cursor-pointer shadow-md"
                >
                  Deploy Reviewer Studio
                </button>
              </Link>
            </div>
          </div>
        </section>

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          8. FREQUENTLY ASKED QUESTIONS
          ======================================================================
        */}
        <section className="py-14 px-6 sm:px-8 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Frequently asked questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Everything you need to know about deterministic AST judging.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2 shadow-2xs">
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

            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2 shadow-2xs">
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

            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2 shadow-2xs">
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

            <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-2 shadow-2xs">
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
          </div>
        </section>

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          9. BOTTOM CALL TO ACTION
          ======================================================================
        */}
        <section className="py-16 sm:py-20 px-6 sm:px-8">
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-slate-50/70 dark:bg-card/70 p-10 sm:p-12 text-center space-y-5 shadow-xs">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Ready to evaluate hackathon repositories?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
              Queue candidate codebases for automated judging with verified source line citations and durable Inngest background orchestration.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link href="/evaluate">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 h-10 px-6 text-xs sm:text-sm font-semibold rounded-full bg-[#1E66F5] hover:bg-[#1554d1] text-white transition-all cursor-pointer shadow-sm"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Launch Reviewer Studio</span>
                </button>
              </Link>

              <Link href="/leaderboard">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 h-10 px-6 text-xs sm:text-sm font-semibold rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-800 transition-all cursor-pointer shadow-xs"
                >
                  <span>Browse Full Leaderboard</span>
                </button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
