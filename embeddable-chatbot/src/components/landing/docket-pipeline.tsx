import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { Check, Ban, FileCode, FileText, Search } from 'lucide-react';
import {
  IconUpload,
  IconLines,
  IconMemory,
  IconAsk,
  IconScreen,
  IconRetrieve,
  IconCite,
  IconCheck,
  IconScore,
  IconVerified,
  IconFallback,
} from './docket-flow-icons';

// ============================================================================
// Docket Verification Pipeline
// An ultra-clean, architectural pipeline structure matching the website's
// editorial restraint, serif typography, and tactile physical feedback.
// ============================================================================

export function DocketPipeline() {
  const reduceMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState<number>(2); // 0: Docs, 1: Question, 2: Check, 3: Answer
  const [cycle, setCycle] = useState(0);
  const timerRef = useRef<number | null>(null);

  // Auto-advance through the 4 pipeline stages
  useEffect(() => {
    if (reduceMotion) {
      setActiveStage(2);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % 4);
    }, 3800);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [cycle, reduceMotion]);

  const selectStage = (stageIdx: number) => {
    setActiveStage(stageIdx);
    setCycle((c) => c + 1);
  };

  return (
    <div className="w-full font-sans text-left">
      {/* ------------------------------------------------------------------ */}
      {/* PIPELINE STAGE TRACKER (MINIMAL MONOSPACE STEP BAR)                */}
      {/* ------------------------------------------------------------------ */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/70 pb-4">
        <div className="flex items-center gap-2 font-mono text-xs text-neutral-500">
          <span className="h-2 w-2 rounded-full bg-[#d95829] animate-pulse" />
          <span className="font-semibold text-neutral-800 uppercase tracking-wider">
            Deterministic Pipeline
          </span>
          <span className="text-neutral-300">/</span>
          <span>4 Connected Stages</span>
        </div>

        {/* Step navigation tabs */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {[
            { id: 0, num: '01', name: 'Docs' },
            { id: 1, num: '02', name: 'Question' },
            { id: 2, num: '03', name: 'The Check', isKey: true },
            { id: 3, num: '04', name: 'Answer' },
          ].map((tab) => {
            const isActive = activeStage === tab.id;
            return (
              <button
                key={tab.num}
                type="button"
                onClick={() => selectStage(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono transition-all ${
                  isActive
                    ? tab.isKey
                      ? 'bg-[#d95829] text-white shadow-xs font-medium'
                      : 'bg-neutral-900 text-white shadow-xs font-medium'
                    : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <span>{tab.num}</span>
                <span className="hidden sm:inline font-sans">{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* MAIN PIPELINE GRID (4 CONNECTED STAGE ENCLOSURES)                   */}
      {/* ------------------------------------------------------------------ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative">
        {/* ================================================================ */}
        {/* STAGE 1: YOUR DOCS (INGESTION & NUMBERING)                       */}
        {/* ================================================================ */}
        <div
          onClick={() => selectStage(0)}
          className={`group relative rounded-2xl border p-5 transition-all cursor-pointer flex flex-col justify-between ${
            activeStage === 0
              ? 'bg-white border-neutral-900 shadow-md ring-1 ring-neutral-900/10'
              : 'bg-white border-neutral-200/80 hover:border-neutral-300 hover:shadow-2xs'
          }`}
        >
          {/* Card Head */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">
                01
              </span>
              <span className="font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
                Ingestion
              </span>
            </div>

            <h3 className="font-serif text-lg font-medium text-neutral-900 tracking-tight mb-1">
              Your docs.
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed mb-4">
              Numbered line by line, split into semantic chunks, and mounted in memory.
            </p>
          </div>

          {/* Micro-Preview: Document Lines */}
          <div className="rounded-xl border border-neutral-200/70 bg-[#faf9f7] p-3 space-y-2 mt-auto">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-500 border-b border-neutral-200/60 pb-1.5">
              <div className="flex items-center gap-1.5 text-neutral-700">
                <FileText className="h-3.5 w-3.5 text-neutral-400" />
                <span>pricing.md</span>
              </div>
              <span>48 lines</span>
            </div>

            <div className="space-y-1 font-mono text-[11px] text-neutral-600">
              <div className="flex items-center gap-2">
                <span className="text-neutral-400 w-4 text-right">1</span>
                <span className="truncate text-neutral-800"># Refund Policy</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-neutral-400 w-4 text-right">2</span>
                <span className="truncate text-neutral-500">All plans include a...</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-neutral-400 w-4 text-right">3</span>
                <span className="truncate text-[#b9461c] bg-[#fbebe3] px-1 rounded-xs">
                  14-day window.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-neutral-200/50 text-[10px] font-mono text-neutral-400">
              <span>SHA-256 SEALED</span>
              <span className="text-emerald-600 font-medium">INDEXED</span>
            </div>
          </div>

          {/* Desktop Right Connecting Pipe Spur */}
          <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
            <div className="w-6 h-1.5 bg-neutral-300 rounded-full border border-neutral-400/60 relative overflow-hidden">
              {activeStage >= 1 && (
                <div className="absolute inset-0 bg-[#d95829] transition-all" />
              )}
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* STAGE 2: THE QUESTION (SCREENING & RETRIEVAL)                    */}
        {/* ================================================================ */}
        <div
          onClick={() => selectStage(1)}
          className={`group relative rounded-2xl border p-5 transition-all cursor-pointer flex flex-col justify-between ${
            activeStage === 1
              ? 'bg-white border-neutral-900 shadow-md ring-1 ring-neutral-900/10'
              : 'bg-white border-neutral-200/80 hover:border-neutral-300 hover:shadow-2xs'
          }`}
        >
          {/* Card Head */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">
                02
              </span>
              <span className="font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
                Retrieval
              </span>
            </div>

            <h3 className="font-serif text-lg font-medium text-neutral-900 tracking-tight mb-1">
              The question.
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed mb-4">
              Visitor asks via widget or API. Docket screens intent and greps candidate lines.
            </p>
          </div>

          {/* Micro-Preview: Visitor Query & Grep Match */}
          <div className="rounded-xl border border-neutral-200/70 bg-[#faf9f7] p-3 space-y-2 mt-auto">
            <div className="rounded-lg bg-neutral-900 text-white p-2.5 text-xs">
              <p className="text-[11px] text-neutral-400 font-mono mb-0.5">Visitor asked:</p>
              <p className="text-neutral-100 font-sans leading-tight">
                &ldquo;Can I get a refund after purchase?&rdquo;
              </p>
            </div>

            <div className="rounded-lg bg-white border border-neutral-200 p-2 text-xs font-mono space-y-1">
              <div className="flex items-center justify-between text-[10px] text-neutral-400">
                <span className="flex items-center gap-1">
                  <Search className="h-3 w-3 text-neutral-400" />
                  <span>GREP SCAN</span>
                </span>
                <span className="text-emerald-600 font-medium">32ms</span>
              </div>
              <div className="text-[11px] text-neutral-800 truncate">
                ➔ pricing.md: lines 2–4
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-neutral-200/50 text-[10px] font-mono text-neutral-400">
              <span>DEEP SEARCH</span>
              <span className="text-neutral-600 font-medium">CANDIDATE FOUND</span>
            </div>
          </div>

          {/* Desktop Right Connecting Pipe Spur */}
          <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
            <div className="w-6 h-1.5 bg-neutral-300 rounded-full border border-neutral-400/60 relative overflow-hidden">
              {activeStage >= 2 && (
                <div className="absolute inset-0 bg-[#d95829] transition-all" />
              )}
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* STAGE 3: THE CHECK (GROUND-TRUTH VERIFICATION CORE)             */}
        {/* Styled with Docket's signature terracotta accent                 */}
        {/* ================================================================ */}
        <div
          onClick={() => selectStage(2)}
          className={`group relative rounded-2xl border p-5 transition-all cursor-pointer flex flex-col justify-between ${
            activeStage === 2
              ? 'bg-[#fbebe3]/30 border-[#d95829] shadow-md ring-1 ring-[#d95829]/30'
              : 'bg-white border-[#d95829]/30 hover:border-[#d95829]/60 hover:shadow-2xs'
          }`}
        >
          {/* Card Head */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#d95829] text-white">
                03
              </span>
              <span className="font-mono text-[10px] font-semibold tracking-wider text-[#b9461c] uppercase bg-[#fbebe3] px-2 py-0.5 rounded-full border border-[#d95829]/20">
                Core Verifier
              </span>
            </div>

            <h3 className="font-serif text-lg font-medium text-neutral-900 tracking-tight mb-1">
              The check.
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed mb-4">
              Every draft citation is re-read directly from the physical file. No guesswork.
            </p>
          </div>

          {/* Micro-Preview: Real File Line Verification */}
          <div className="rounded-xl border border-[#d95829]/30 bg-white p-3 space-y-2 mt-auto shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-neutral-500 border-b border-neutral-100 pb-1.5">
              <FileCode className="h-3.5 w-3.5 text-[#d95829]" />
              <span className="font-mono text-neutral-800 text-[11px]">pricing.md:3</span>
              <span className="ml-auto text-[10px] font-mono text-[#b9461c]">MATCH 100%</span>
            </div>

            <div className="rounded bg-[#fbebe3]/40 border-l-2 border-[#d95829] px-2.5 py-1.5 font-mono text-[11px] text-neutral-900 leading-snug">
              &ldquo;All plans include a full 14-day refund window.&rdquo;
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-neutral-100 text-[10px] font-mono">
              <span className="text-neutral-500">VERACITY SCORE</span>
              <span className="font-semibold text-emerald-700">0.96 &ge; 0.85 PASS</span>
            </div>
          </div>

          {/* Desktop Right Connecting Bifurcated Pipe Spur */}
          <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
            <div className="w-6 h-1.5 bg-neutral-300 rounded-full border border-neutral-400/60 relative overflow-hidden">
              {activeStage >= 3 && (
                <div className="absolute inset-0 bg-[#d95829] transition-all" />
              )}
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* STAGE 4: THE ANSWER (DUAL RESOLUTION GATE)                       */}
        {/* ================================================================ */}
        <div
          onClick={() => selectStage(3)}
          className={`group relative rounded-2xl border p-5 transition-all cursor-pointer flex flex-col justify-between ${
            activeStage === 3
              ? 'bg-white border-neutral-900 shadow-md ring-1 ring-neutral-900/10'
              : 'bg-white border-neutral-200/80 hover:border-neutral-300 hover:shadow-2xs'
          }`}
        >
          {/* Card Head */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">
                04
              </span>
              <span className="font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
                Resolution
              </span>
            </div>

            <h3 className="font-serif text-lg font-medium text-neutral-900 tracking-tight mb-1">
              The answer.
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed mb-4">
              Passing answers reach the visitor with cited proof. Missing proof defaults safely.
            </p>
          </div>

          {/* Micro-Preview: Bifurcated Resolution Routes */}
          <div className="space-y-2 mt-auto">
            {/* Route A: Verified Answer */}
            <div className="rounded-xl border border-emerald-300/80 bg-emerald-500/[0.04] p-2.5">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-emerald-800 flex items-center gap-1 text-[11px]">
                  <Check className="h-3 w-3 text-emerald-600 stroke-[2.5]" />
                  <span>Verified answer</span>
                </span>
                <span className="font-mono text-[10px] px-1.5 rounded-full bg-[#fbebe3] text-[#b9461c] border border-[#d95829]/20 font-semibold">
                  pricing.md:3
                </span>
              </div>
              <p className="text-[11px] text-neutral-700 leading-tight">
                Yes, you can request a full refund within 14 days of purchase.
              </p>
            </div>

            {/* Route B: Fallback Message */}
            <div className="rounded-xl border border-neutral-200 bg-[#faf9f7] p-2.5">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-neutral-600 flex items-center gap-1 text-[11px]">
                  <Ban className="h-3 w-3 text-neutral-400 stroke-[2]" />
                  <span>Fallback message</span>
                </span>
                <span className="font-mono text-[10px] text-neutral-400">Score &lt; 0.85</span>
              </div>
              <p className="text-[11px] text-neutral-500 leading-tight">
                No verifiable line found. Sent your fallback instead.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* FOOTER PIPELINE STATUS LEDGER (CLEAN & RESTITUTED)                 */}
      {/* ------------------------------------------------------------------ */}
      <div className="mt-8 pt-5 border-t border-neutral-200/70 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500 font-sans">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-neutral-400 uppercase tracking-wider">
            Pipeline Invariant //
          </span>
          <span className="text-neutral-700">
            Answers are never generated from ungrounded parametric memory.
          </span>
        </div>

        <div className="font-mono text-[11px] text-neutral-400">
          RAM latency: &lt; 110ms · Zero external logging
        </div>
      </div>
    </div>
  );
}
