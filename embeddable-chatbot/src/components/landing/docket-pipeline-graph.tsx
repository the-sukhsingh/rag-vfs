import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { Check, Ban, Search, ShieldCheck } from 'lucide-react';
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
// Docket Pipeline Graph (DAG)
// A genuine Directed Acyclic Graph structure:
// Two parallel intake streams (Docs Indexing & Visitor Question) converge at
// Deep Search, flow through the Ground-Truth Line Verifier, and fork at the
// Gate into Verified Answer vs Fallback Message.
// ============================================================================

export function DocketPipelineGraph() {
  const reduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState<number>(3); // 0..5
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  // Auto-pulse the graph execution sequence
  useEffect(() => {
    if (reduceMotion) {
      setActiveStep(4);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 6);
    }, 2800);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [reduceMotion]);

  return (
    <div className="w-full font-sans select-none text-left">
      {/* ------------------------------------------------------------------ */}
      {/* GRAPH CANVAS WRAPPER                                               */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative rounded-2xl border border-neutral-200/80 bg-[#fbfaf8] p-5 sm:p-7 lg:p-8 overflow-hidden shadow-2xs">
        {/* Subtle Architectural Dot Grid Background */}
        <div
          className="absolute inset-0 opacity-[0.045] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #1c1917 1px, transparent 0)',
            backgroundSize: '16px 16px',
          }}
        />

        {/* ------------------------------------------------------------------ */}
        {/* GRAPH HEADER: Minimal Monospace Legend                             */}
        {/* ------------------------------------------------------------------ */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/60 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d95829] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#d95829]" />
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-neutral-800">
              DAG // Verification Pipeline Graph
            </span>
            <span className="hidden sm:inline text-neutral-300">|</span>
            <span className="hidden sm:inline font-mono text-[11px] text-neutral-500">
              Dual-stream convergence &amp; bifurcated gate
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-neutral-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#d95829]" />
              <span>Ground-Truth Proof</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Verified Output</span>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* DESKTOP GRAPH CANVAS (Wired DAG Topology)                          */}
        {/* ================================================================== */}
        <div className="hidden lg:block relative min-h-[380px] w-full">
          {/* SVG Connector Splines (Bezier Wires) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 960 380"
            fill="none"
          >
            <defs>
              <linearGradient id="wire-pulse" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d95829" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#d95829" stopOpacity="1" />
                <stop offset="100%" stopColor="#d95829" stopOpacity="0.1" />
              </linearGradient>
            </defs>

            {/* --- Stream A (Docs) Wires --- */}
            {/* Wire 1: Upload -> Lines */}
            <path d="M 148 65 L 180 65" stroke="#e5e5e5" strokeWidth="2" strokeLinecap="round" />
            {/* Wire 2: Lines -> Memory */}
            <path d="M 330 65 L 360 65" stroke="#e5e5e5" strokeWidth="2" strokeLinecap="round" />
            {/* Wire 3: Memory -> Deep Search (Curve down into Convergence) */}
            <path
              d="M 505 65 C 530 65, 520 190, 545 190"
              stroke="#e5e5e5"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* --- Stream B (Question) Wires --- */}
            {/* Wire 4: Visitor asks -> Screen question */}
            <path d="M 148 315 L 180 315" stroke="#e5e5e5" strokeWidth="2" strokeLinecap="round" />
            {/* Wire 5: Screen question -> Deep Search (Curve up into Convergence) */}
            <path
              d="M 330 315 C 440 315, 460 190, 545 190"
              stroke="#e5e5e5"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* --- Verification Pipeline Wires --- */}
            {/* Wire 6: Deep Search -> Line Verifier */}
            <path d="M 685 190 L 715 190" stroke="#e5e5e5" strokeWidth="2" strokeLinecap="round" />

            {/* --- Bifurcated Gateway Wires --- */}
            {/* Wire 7A: Verifier -> Verified Answer (Curve Up) */}
            <path
              d="M 855 190 C 875 190, 870 100, 890 100"
              stroke="#e5e5e5"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Wire 7B: Verifier -> Fallback Shield (Curve Down) */}
            <path
              d="M 855 190 C 875 190, 870 280, 890 280"
              stroke="#e5e5e5"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Dynamic Active Stream Pulses */}
            {!reduceMotion && (
              <>
                {/* Active pulse flowing from Docs through Deep Search */}
                <path
                  d="M 148 65 L 330 65 L 360 65 L 505 65 C 530 65, 520 190, 545 190 L 685 190 L 715 190 C 875 190, 870 100, 890 100"
                  stroke="#d95829"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="16 120"
                  style={{ animation: 'dag-pulse 4.5s linear infinite' }}
                />
                {/* Active pulse flowing from Question */}
                <path
                  d="M 148 315 L 330 315 C 440 315, 460 190, 545 190"
                  stroke="#d95829"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="16 120"
                  style={{ animation: 'dag-pulse 4.5s linear infinite' }}
                />
              </>
            )}
          </svg>

          {/* ================================================================ */}
          {/* GRAPH NODES (Placed at precise coordinate anchors on the DAG)     */}
          {/* ================================================================ */}

          {/* ---------------------------------------------------------------- */}
          {/* STREAM A: PRE-COMPUTED DOCS INGESTION (Y ~ 40px)                 */}
          {/* ---------------------------------------------------------------- */}
          <div className="absolute left-0 top-3 font-mono text-[10px] text-neutral-400 tracking-wider uppercase">
            STREAM A // INGESTION PIPELINE (PRE-COMPUTED)
          </div>

          {/* Node 1: Upload docs */}
          <div
            className="absolute left-0 top-10 w-[148px]"
            onMouseEnter={() => setHoveredNode('upload')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-2xs hover:border-neutral-400 transition-all cursor-pointer">
              <span className="p-1.5 rounded-md bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200">
                <IconUpload size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Upload docs</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">pricing.md</div>
              </div>
              {/* Output port socket */}
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
            </div>
          </div>

          {/* Node 2: Line indexing */}
          <div
            className="absolute left-[180px] top-10 w-[150px]"
            onMouseEnter={() => setHoveredNode('lines')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-2xs hover:border-neutral-400 transition-all cursor-pointer">
              {/* Input port socket */}
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
              <span className="p-1.5 rounded-md bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200">
                <IconLines size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Number lines</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">AST offsets</div>
              </div>
              {/* Output port socket */}
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
            </div>
          </div>

          {/* Node 3: Store chunks in memory */}
          <div
            className="absolute left-[360px] top-10 w-[145px]"
            onMouseEnter={() => setHoveredNode('memory')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-2xs hover:border-neutral-400 transition-all cursor-pointer">
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
              <span className="p-1.5 rounded-md bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200">
                <IconMemory size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Vector Store</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">RAM partition</div>
              </div>
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* STREAM B: RUNTIME QUERY STREAM (Y ~ 290px)                       */}
          {/* ---------------------------------------------------------------- */}
          <div className="absolute left-0 top-[260px] font-mono text-[10px] text-neutral-400 tracking-wider uppercase">
            STREAM B // RUNTIME QUERY STREAM (CUSTOMER INTAKE)
          </div>

          {/* Node 4: Visitor asks */}
          <div
            className="absolute left-0 top-[290px] w-[148px]"
            onMouseEnter={() => setHoveredNode('ask')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-2xs hover:border-neutral-400 transition-all cursor-pointer">
              <span className="p-1.5 rounded-md bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200">
                <IconAsk size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Visitor asks</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Widget / API</div>
              </div>
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
            </div>
          </div>

          {/* Node 5: Screen question */}
          <div
            className="absolute left-[180px] top-[290px] w-[150px]"
            onMouseEnter={() => setHoveredNode('screen')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-2xs hover:border-neutral-400 transition-all cursor-pointer">
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
              <span className="p-1.5 rounded-md bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200">
                <IconScreen size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Screen question</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Safety guardrail</div>
              </div>
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-300 border border-white" />
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* CONVERGENCE & VERIFICATION ENGINE (CENTER Y ~ 165px)              */}
          {/* ---------------------------------------------------------------- */}

          {/* Node 6: Convergence Node (Deep Search: Vector + Grep) */}
          <div
            className="absolute left-[545px] top-[165px] w-[140px]"
            onMouseEnter={() => setHoveredNode('retrieve')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border border-neutral-300 bg-white px-3 py-2.5 shadow-xs hover:border-neutral-400 transition-all cursor-pointer">
              {/* Dual input socket for convergence */}
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#d95829] border border-white" />
              <span className="p-1.5 rounded-md bg-neutral-100 text-neutral-700 group-hover:bg-neutral-200">
                <IconRetrieve size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Deep Search</div>
                <div className="font-mono text-[10px] text-neutral-500 truncate">Grep + Vector</div>
              </div>
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#d95829] border border-white" />
            </div>
          </div>

          {/* Node 7: The Critical Verification Node (Terracotta Highlight) */}
          <div
            className="absolute left-[715px] top-[165px] w-[140px]"
            onMouseEnter={() => setHoveredNode('check')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border-2 border-[#d95829] bg-[#fbebe3]/60 px-3 py-2.5 shadow-xs transition-all cursor-pointer">
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#d95829] border-2 border-white" />
              <span className="p-1.5 rounded-md bg-[#d95829] text-white">
                <IconCheck size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900 truncate">Line Verifier</div>
                <div className="font-mono text-[10px] text-[#b9461c] truncate font-medium">
                  Real file check
                </div>
              </div>
              {/* Bifurcated output socket */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#d95829] border-2 border-white" />
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* BIFURCATED OUTPUT TERMINALS (RIGHT)                              */}
          {/* ---------------------------------------------------------------- */}

          {/* Node 8A: Verified Answer Terminal (Top) */}
          <div className="absolute right-0 top-[75px] w-[170px]">
            <div className="relative flex items-center gap-2.5 rounded-xl border border-emerald-400/80 bg-emerald-500/[0.04] px-3.5 py-3 shadow-2xs">
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
              <span className="p-1.5 rounded-md bg-emerald-100 text-emerald-800">
                <IconVerified size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900 truncate">
                  Verified answer
                </div>
                <div className="font-mono text-[10px] text-[#b9461c] bg-[#fbebe3] px-1.5 py-0.2 rounded-full inline-block mt-0.5 border border-[#d95829]/20">
                  refunds.md:3–5
                </div>
              </div>
            </div>
          </div>

          {/* Node 8B: Fallback Shield Terminal (Bottom) */}
          <div className="absolute right-0 top-[255px] w-[170px]">
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-3 shadow-2xs">
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border border-white" />
              <span className="p-1.5 rounded-md bg-neutral-100 text-neutral-600">
                <IconFallback size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-800 truncate">
                  Fallback message
                </div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">
                  Score &lt; 0.85 safe shield
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* MOBILE / TABLET GRAPH (Vertical Connected DAG)                     */}
        {/* ================================================================== */}
        <div className="block lg:hidden relative">
          <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-[2px] before:bg-neutral-200">
            {/* 1. Docs Ingest Node */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border border-neutral-200/90 bg-white">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1.5 rounded-md bg-neutral-100 text-neutral-700">
                <IconUpload size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Upload &amp; Number Docs</div>
                <div className="font-mono text-[10px] text-neutral-400">pricing.md (line coordinates)</div>
              </div>
            </div>

            {/* 2. Visitor Question Node */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border border-neutral-200/90 bg-white">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1.5 rounded-md bg-neutral-100 text-neutral-700">
                <IconAsk size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Visitor Query &amp; Screening</div>
                <div className="font-mono text-[10px] text-neutral-400">Intent &amp; guardrail triage</div>
              </div>
            </div>

            {/* 3. Deep Search Convergence */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border border-neutral-300 bg-white">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#d95829] border-2 border-white" />
              <div className="p-1.5 rounded-md bg-neutral-100 text-neutral-700">
                <IconRetrieve size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900">Deep Search Convergence</div>
                <div className="font-mono text-[10px] text-neutral-500">Vector similarity + grep</div>
              </div>
            </div>

            {/* 4. Line Verifier Core Node (Terracotta) */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border-2 border-[#d95829] bg-[#fbebe3]/40">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#d95829] border-2 border-white" />
              <div className="p-1.5 rounded-md bg-[#d95829] text-white">
                <IconCheck size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900">Ground-Truth Line Verifier</div>
                <div className="font-mono text-[10px] text-[#b9461c] font-medium">Re-reads actual lines from disk</div>
              </div>
            </div>

            {/* 5. Bifurcated Outputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-500/[0.04] flex items-center gap-2.5">
                <IconVerified size={16} className="text-emerald-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-xs text-neutral-900">Verified answer</div>
                  <div className="font-mono text-[10px] text-[#b9461c]">pricing.md:3–5</div>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-neutral-200 bg-white flex items-center gap-2.5">
                <IconFallback size={16} className="text-neutral-500 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-xs text-neutral-800">Fallback message</div>
                  <div className="font-mono text-[10px] text-neutral-400">Score &lt; 0.85 safe default</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* GRAPH PROVENANCE FOOTNOTE                                          */}
        {/* ------------------------------------------------------------------ */}
        <div className="relative z-10 mt-6 pt-4 border-t border-neutral-200/60 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="text-neutral-400">EXECUTION MODEL //</span>
            <span>Zero hallucination: unverified assertions are dropped before reaching the client.</span>
          </div>
          <div className="font-mono text-[11px] text-neutral-400">
            Latency &lt; 110ms · In-Memory Graph
          </div>
        </div>
      </div>

      <style>{`
        @keyframes dag-pulse {
          from {
            stroke-dashoffset: 400;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}
