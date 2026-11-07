import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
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
import { ColoredButton } from '@/components/ui/colored-button';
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
        ATMOSPHERIC MOUNTAIN HERO BACKGROUND (Underlays Navbar and Hero Area)
        Seamlessly fades down from scenic mountain peaks into pure white
        Rendered at z-0 so it is 100% visible above root page background
        ========================================================================
      */}
      <div className="absolute inset-x-0 top-0 h-[480px] sm:h-[540px] z-0 overflow-hidden pointer-events-none select-none">
        <BoxCanvas
          imageSrc="/image.png"
          fallbackSrc="/image.png"
          cellSize={46}
          maxScale={2.1}
          proximityRadius={190}
          containerClassName="w-full h-full"
          ambientMotion={true}
        />
        {/* Soft luminous gradient fade to pure white */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white dark:via-background/70 dark:to-background pointer-events-none" />
      </div>

      {/* 
        ========================================================================
        FRAMED CONTENT CONTAINER WITH CONFIGURABLE SVG DOTTED GUIDELINES
        Clean, vector-sharp round dots framing the max-w-5xl column
        ========================================================================
      */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 sm:px-8">
        {/* Left Vertical Configurable SVG Dotted Guide */}
        <DottedGuide
          orientation="vertical"
          dotSize={2}
          gap={8}
          fade="top"
          className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
        />

        {/* Right Vertical Configurable SVG Dotted Guide */}
        <DottedGuide
          orientation="vertical"
          dotSize={2}
          gap={8}
          fade="top"
          className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
        />

        {/* 
          ======================================================================
          1. HERO SECTION: Clean, Minimal, High-Impact
          ======================================================================
        */}
        <section className="pt-28 sm:pt-36 pb-10 sm:pb-14 text-center flex flex-col items-center">
          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-[1.14] [text-wrap:balance] max-w-3xl">
            Deterministic code reviews that{' '}
            <span className="bg-[#1E66F5] text-white px-2.5 py-0.5 rounded-md font-extrabold inline-block shadow-xs">
              earn trust
            </span>{' '}
            in the first run
          </h1>

          {/* Subtitle: Shortened & Crisp */}
          <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto [text-wrap:pretty]">
            Mount repositories into an in-memory VFS to extract verifiable AST line citations with zero LLM hallucinations.
          </p>

          {/* Resumely-Inspired Tactile CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link href="/evaluate">
              <ColoredButton
                color="blue"
                size="xl"
                className="pl-6 pr-5 group/button shadow-md hover:shadow-lg"
              >
                <span>Launch Studio</span>
                <div className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center text-[10px] font-bold group-hover/button:bg-white/30 transition-colors">
                  AR
                </div>
                <ChevronRight className="w-4 h-4 stroke-[2.2] transition-transform duration-150 group-hover/button:translate-x-0.5 ml-0.5" />
              </ColoredButton>
            </Link>

            <Link href="/leaderboard">
              <ColoredButton
                color="neutral"
                size="xl"
                className="pl-6 pr-5 group/button"
              >
                <span>Explore our work</span>
                <ChevronRight className="w-4 h-4 stroke-[2] text-slate-400 group-hover/button:text-slate-600 dark:group-hover/button:text-slate-200 transition-all duration-150 group-hover/button:translate-x-0.5 ml-0.5" />
              </ColoredButton>
            </Link>
          </div>
        </section>

        {/* 
          ======================================================================
          2. ENGINES & STACKS STRIP (Hero-Integrated Architectural Proof)
          Follows the exact rhythm of the reference design:
          Centered 2-line title -> App-badge squircles + authentic brand marks
          ======================================================================
        */}
        <section className="pt-2 pb-16 sm:pb-24">
          <div className="text-center space-y-0.5 mb-7 sm:mb-9">
            <p className="text-xs sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 tracking-tight">
              Some of the engines &amp; stacks
            </p>
            <p className="text-xs sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 tracking-tight">
              we run in production
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-6 max-w-xs mx-auto justify-items-start sm:max-w-none sm:flex sm:flex-row sm:items-center sm:justify-center sm:gap-10 md:gap-14 lg:gap-16">
            {/* GitHub */}
            <div className="group flex items-center gap-3 cursor-default select-none">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:border-slate-300 dark:group-hover:border-white/20 transition-all duration-200">
                <svg className="w-5 h-5 text-slate-900 dark:text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                  GitHub
                </div>
                <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
                  AST &amp; repo indexing
                </div>
              </div>
            </div>

            {/* Inngest */}
            <div className="group flex items-center gap-3 cursor-default select-none">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-gradient-to-br from-rose-50 to-orange-50/60 dark:from-rose-950/40 dark:to-orange-950/20 border border-rose-200/70 dark:border-rose-900/40 shadow-[0_1px_2px_rgba(244,63,94,0.06)] flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:border-rose-300 dark:group-hover:border-rose-800 transition-all duration-200">
                <svg className="w-5 h-5 text-[#F5385D]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.003 1.996 1.498 8.061l10.505 6.064 10.499-6.064zm0 6.848-5.32-3.072 5.32-3.071 5.321 3.071zm-9.378 2.923-1.127.65 10.505 6.065 10.499-6.065-1.127-.65-9.372 5.414zm0 3.708-1.127.651 10.505 6.065 10.499-6.065-1.127-.651-9.372 5.414z" />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                  Inngest
                </div>
                <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
                  Durable workflows
                </div>
              </div>
            </div>

            {/* Next.js */}
            <div className="group flex items-center gap-3 cursor-default select-none">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-black text-white border border-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.12)] flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:border-neutral-700 transition-all duration-200">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245z" />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                  Next.js
                </div>
                <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
                  Edge runtime &amp; SSR
                </div>
              </div>
            </div>

            {/* SQLite */}
            <div className="group flex items-center gap-3 cursor-default select-none">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-gradient-to-br from-sky-50 to-blue-50/60 dark:from-sky-950/40 dark:to-blue-950/20 border border-sky-200/70 dark:border-sky-900/40 shadow-[0_1px_2px_rgba(14,165,233,0.06)] flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:border-sky-300 dark:group-hover:border-sky-800 transition-all duration-200">
                <svg className="w-5 h-5 text-[#003B57] dark:text-sky-300" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21.678.521c-1.032-.92-2.28-.55-3.513.544a8.71 8.71 0 0 0-.547.535c-2.109 2.237-4.066 6.38-4.674 9.544.237.48.422 1.093.544 1.561a13.044 13.044 0 0 1 .164.703s-.019-.071-.096-.296l-.05-.146a1.689 1.689 0 0 0-.61-.79c-1.492-1.042-3.83-1.056-5.467-.033-1.637 1.024-2.28 2.87-1.503 4.316.777 1.446 2.766 2.149 4.646 1.639 1.88-.509 3.09-2.094 2.83-3.708a3.738 3.738 0 0 0-.087-.412c.594-2.825 2.308-6.55 4.127-8.527.13-.142.264-.28.403-.414.733-.708 1.493-1.14 1.76-1.112.268.028.329.53.158 1.23-.23.94-.783 2.327-1.488 3.826-.704 1.499-1.56 3.123-2.392 4.671-1.663 3.096-3.326 5.864-4.226 6.945-.45.54-.707.72-.888.75-.181.03-.438-.09-.888-.63-1-.1.2-2.197-2.73-3.593-4.743-1.396-2.013-2.991-4.407-4.786-7.182C4.122 7.07 1.93 3.655 1.157 2.441.77 1.834.508 1.423.364 1.2a.965.965 0 0 0-.324-.343C-.014.825-.015.753.03.7c.07-.083.253-.065.514.053.26.117.625.334 1.066.656 1.763 1.288 4.404 3.738 7.375 6.709 2.97 2.97 6.136 6.386 8.522 9.28.597.724 1.144 1.395 1.621 1.99.239.297.453.565.637.798.092.117.172.22.238.307.034.043.061.08.083.109l.034.045c.489.658 1.054 1.096 1.637 1.196.583.1 1.18-.138 1.776-.853 1.192-1.43 2.955-4.35 4.717-7.632.882-1.642 1.79-3.368 2.535-4.96.746-1.593 1.334-3.068 1.58-4.073.245-1.004.14-1.623-.293-2.01z" />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                  SQLite
                </div>
                <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
                  Deterministic records
                </div>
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
        <section className="py-16 space-y-8">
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
        <section className="py-16 space-y-6">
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
        <section className="py-16 space-y-10">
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
          <section className="py-16 space-y-6">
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
        <section className="py-16 space-y-10">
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
        <section className="py-16 space-y-10">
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
        <section className="py-20">
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-slate-50/70 dark:bg-card/70 p-10 sm:p-12 text-center space-y-5 shadow-xs">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Ready to evaluate hackathon repositories?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
              Queue candidate codebases for automated judging with verified source line citations and durable Inngest background orchestration.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
              <Link href="/evaluate">
                <ColoredButton
                  color="blue"
                  size="xl"
                  className="pl-6 pr-5 group/cta shadow-md hover:shadow-lg"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Launch Reviewer Studio</span>
                  <ChevronRight className="w-4 h-4 stroke-[2.2] transition-transform duration-150 group-hover/cta:translate-x-0.5 ml-0.5" />
                </ColoredButton>
              </Link>

              <Link href="/leaderboard">
                <ColoredButton
                  color="neutral"
                  size="xl"
                  className="pl-6 pr-5 group/cta"
                >
                  <span>Browse Full Leaderboard</span>
                  <ChevronRight className="w-4 h-4 stroke-[2] text-slate-400 group-hover/cta:text-slate-600 dark:group-hover/cta:text-slate-200 transition-all duration-150 group-hover/cta:translate-x-0.5 ml-0.5" />
                </ColoredButton>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
