import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { Check, ShieldCheck, Search, FileText, CornerDownRight, ArrowRight } from 'lucide-react';
import {
  IconUpload,
  IconLines,
  IconMemory,
  IconAsk,
  IconScreen,
  IconRetrieve,
  IconCheck,
  IconVerified,
  IconFallback,
} from './docket-flow-icons';

// ============================================================================
// Docket Verification Pipeline Graph (DAG)
// A high-craft Directed Acyclic Graph topology:
// Dual-stream ingestion & query convergence -> Ground-Truth Line Verifier ->
// Bifurcated resolution terminals.
// ============================================================================

type Scenario = 'pass' | 'fallback';

interface GraphNodeMeta {
  id: string;
  name: string;
  sub: string;
  badge?: string;
  tag?: string;
  inspector: string;
}

const NODES_DATA: Record<string, GraphNodeMeta> = {
  upload: {
    id: 'upload',
    name: 'Upload docs',
    sub: 'pricing.md',
    badge: 'IO: IN',
    inspector: 'Raw Markdown & PDF files mounted into isolated memory partition.',
  },
  lines: {
    id: 'lines',
    name: 'Number lines',
    sub: '1..48 offsets',
    badge: 'AST MAP',
    inspector: 'Every single line stamped with immutable file:line coordinates.',
  },
  memory: {
    id: 'memory',
    name: 'Vector Store',
    sub: 'RAM chunks',
    badge: 'RAM',
    inspector: 'Zero-copy virtual memory partition sealed with SHA-256.',
  },
  ask: {
    id: 'ask',
    name: 'Visitor asks',
    sub: 'Widget / API',
    badge: 'QUERY',
    inspector: 'Question arrives from embedded customer widget: "Can I get a refund?"',
  },
  screen: {
    id: 'screen',
    name: 'Screen query',
    sub: 'Intent triage',
    badge: 'DEFENSE',
    inspector: 'Guardrail screen validates intent and filters adversarial injections.',
  },
  search: {
    id: 'search',
    name: 'Deep Search',
    sub: 'Grep + Vector',
    badge: '32ms',
    inspector: 'Convergence: hybrid vector similarity + in-file regex grep over RAM.',
  },
  verifier: {
    id: 'verifier',
    name: 'Line Verifier',
    sub: 'Real file read',
    badge: 'PROOF',
    inspector: 'Critical Engine: Re-reads physical source lines directly from disk before answer release.',
  },
  verified_out: {
    id: 'verified_out',
    name: 'Verified answer',
    sub: 'refunds.md:3–5',
    badge: 'DELIVERED',
    inspector: 'Score 0.96 >= 0.85: Verified answer delivered with clickable line proof.',
  },
  fallback_out: {
    id: 'fallback_out',
    name: 'Fallback Shield',
    sub: 'Safe default',
    badge: 'SHIELDED',
    inspector: 'Score < 0.85: Unverified claim suppressed. Custom fallback response sent.',
  },
};

export function DocketPipelineGraph() {
  const reduceMotion = useReducedMotion();
  const [scenario, setScenario] = useState<Scenario>('pass');
  const [activeNode, setActiveNode] = useState<string>('verifier');
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  // Auto-cycle through the execution sequence
  useEffect(() => {
    if (reduceMotion) {
      setActiveNode('verifier');
      return;
    }

    const sequence = ['upload', 'lines', 'search', 'verifier', scenario === 'pass' ? 'verified_out' : 'fallback_out'];
    let idx = 0;

    timerRef.current = window.setInterval(() => {
      idx = (idx + 1) % sequence.length;
      setActiveNode(sequence[idx]);
    }, 2800);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [scenario, reduceMotion]);

  const currentNodeId = hoveredNode || activeNode;
  const currentInspector = NODES_DATA[currentNodeId]?.inspector || NODES_DATA.verifier.inspector;

  return (
    <div className="w-full font-sans select-none text-left">
      {/* ------------------------------------------------------------------ */}
      {/* GRAPH CANVAS FRAME                                                 */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative rounded-2xl border border-neutral-200/80 bg-[#fcfbf9] p-5 sm:p-7 lg:p-9 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        {/* Architectural Blueprint Dot Pattern */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #1c1917 1px, transparent 0)',
            backgroundSize: '18px 18px',
          }}
        />

        {/* ------------------------------------------------------------------ */}
        {/* GRAPH CONTROL & LEGEND BAR                                         */}
        {/* ------------------------------------------------------------------ */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/70 pb-4 mb-7">
          <div className="flex items-center gap-3">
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

          {/* Scenario Selector Switcher */}
          <div className="flex items-center rounded-lg bg-white border border-neutral-200 p-0.5 text-xs font-mono shadow-2xs">
            <button
              type="button"
              onClick={() => {
                setScenario('pass');
                setActiveNode('verified_out');
              }}
              className={`px-3 py-1 rounded-md transition-all ${
                scenario === 'pass'
                  ? 'bg-neutral-900 text-white font-medium shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Route: Verified Answer
            </button>
            <button
              type="button"
              onClick={() => {
                setScenario('fallback');
                setActiveNode('fallback_out');
              }}
              className={`px-3 py-1 rounded-md transition-all ${
                scenario === 'fallback'
                  ? 'bg-[#d95829] text-white font-medium shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Route: Fallback Shield
            </button>
          </div>
        </div>

        {/* ================================================================== */}
        {/* DESKTOP GRAPH CANVAS (Wired DAG Topology)                          */}
        {/* Coordinates match socket anchor points exactly                     */}
        {/* ================================================================== */}
        <div className="hidden lg:block relative min-h-[360px] w-full">
          {/* SVG Connector Splines (Double-Layered Bezier Wires) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1000 360"
            fill="none"
          >
            {/* Defs for Flow Pulse */}
            <defs>
              <linearGradient id="terracotta-laser" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d95829" stopOpacity="0" />
                <stop offset="50%" stopColor="#d95829" stopOpacity="1" />
                <stop offset="100%" stopColor="#d95829" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* --- Base Wire Rails (Double-stroked for physical depth) --- */}

            {/* Wire 1: Upload (x:195, y:60) -> Lines (x:235, y:60) */}
            <path d="M 195 60 L 235 60" stroke="#e5e5e4" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 195 60 L 235 60" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />

            {/* Wire 2: Lines (x:425, y:60) -> Deep Search (x:455, y:180) [Curves Down] */}
            <path
              d="M 425 60 C 448 60, 432 180, 455 180"
              stroke="#e5e5e4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 425 60 C 448 60, 432 180, 455 180"
              stroke="#ffffff"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Wire 3: Visitor asks (x:195, y:300) -> Screen question (x:235, y:300) */}
            <path d="M 195 300 L 235 300" stroke="#e5e5e4" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 195 300 L 235 300" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />

            {/* Wire 4: Screen question (x:425, y:300) -> Deep Search (x:455, y:180) [Curves Up] */}
            <path
              d="M 425 300 C 448 300, 432 180, 455 180"
              stroke="#e5e5e4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 425 300 C 448 300, 432 180, 455 180"
              stroke="#ffffff"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Wire 5: Deep Search (x:625, y:180) -> Line Verifier (x:645, y:180) */}
            <path d="M 625 180 L 645 180" stroke="#e5e5e4" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 625 180 L 645 180" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />

            {/* Wire 6: Line Verifier (x:815, y:180) -> Verified Answer (x:825, y:100) [Curves Up] */}
            <path
              d="M 815 180 C 822 180, 818 100, 825 100"
              stroke="#e5e5e4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 815 180 C 822 180, 818 100, 825 100"
              stroke={scenario === 'pass' ? '#10b981' : '#ffffff'}
              strokeWidth="1.2"
              strokeLinecap="round"
              className="transition-colors duration-300"
            />

            {/* Wire 7: Line Verifier (x:815, y:180) -> Fallback Shield (x:825, y:260) [Curves Down] */}
            <path
              d="M 815 180 C 822 180, 818 260, 825 260"
              stroke="#e5e5e4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 815 180 C 822 180, 818 260, 825 260"
              stroke={scenario === 'fallback' ? '#d95829' : '#ffffff'}
              strokeWidth="1.2"
              strokeLinecap="round"
              className="transition-colors duration-300"
            />

            {/* Active Flowing Terracotta Pulse Stream */}
            {!reduceMotion && (
              <>
                {/* Upper convergence path */}
                <path
                  d="M 195 60 L 235 60 L 425 60 C 448 60, 432 180, 455 180 L 625 180 L 645 180"
                  stroke="#d95829"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="14 100"
                  style={{ animation: 'dag-stream 3.5s linear infinite' }}
                />
                {/* Lower convergence path */}
                <path
                  d="M 195 300 L 235 300 L 425 300 C 448 300, 432 180, 455 180"
                  stroke="#d95829"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="14 100"
                  style={{ animation: 'dag-stream 3.5s linear infinite' }}
                />

                {/* Outcome route pulse */}
                {scenario === 'pass' ? (
                  <path
                    d="M 645 180 L 815 180 C 822 180, 818 100, 825 100"
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="14 70"
                    style={{ animation: 'dag-stream 2.2s linear infinite' }}
                  />
                ) : (
                  <path
                    d="M 645 180 L 815 180 C 822 180, 818 260, 825 260"
                    stroke="#d95829"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="14 70"
                    style={{ animation: 'dag-stream 2.2s linear infinite' }}
                  />
                )}
              </>
            )}
          </svg>

          {/* ================================================================ */}
          {/* GRAPH NODES (EXQUISITE FINISHING & PIXEL-PERFECT ALIGNMENT)       */}
          {/* ================================================================ */}

          {/* STREAM A: PRE-COMPUTED DOCS INGESTION (Y = 60px)                 */}
          <div className="absolute left-[25px] top-3 font-mono text-[10px] text-neutral-400 tracking-wider uppercase">
            STREAM A // INGESTION (PRE-COMPUTED)
          </div>

          {/* Node 1: Upload Docs (center: 110, 60 -> bounds: left 25, top 33) */}
          <div
            className="absolute left-[25px] top-[33px] w-[170px]"
            onClick={() => setActiveNode('upload')}
            onMouseEnter={() => setHoveredNode('upload')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div
              className={`group relative flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 shadow-2xs transition-all cursor-pointer ${
                activeNode === 'upload'
                  ? 'border-neutral-900 ring-2 ring-neutral-900/10'
                  : 'border-neutral-200/90 hover:border-neutral-300'
              }`}
            >
              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconUpload size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Upload docs</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">pricing.md</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 shrink-0">
                IN
              </span>

              {/* Output Socket Ring at x:195, y:60 */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 group-hover:bg-[#d95829] transition-colors" />
              </span>
            </div>
          </div>

          {/* Node 2: Number Lines & Chunks (center: 330, 60 -> bounds: left 235, top 33) */}
          <div
            className="absolute left-[235px] top-[33px] w-[190px]"
            onClick={() => setActiveNode('lines')}
            onMouseEnter={() => setHoveredNode('lines')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div
              className={`group relative flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 shadow-2xs transition-all cursor-pointer ${
                activeNode === 'lines'
                  ? 'border-neutral-900 ring-2 ring-neutral-900/10'
                  : 'border-neutral-200/90 hover:border-neutral-300'
              }`}
            >
              {/* Input Socket Ring at x:235, y:60 */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 group-hover:bg-[#d95829] transition-colors" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconLines size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Number lines</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">1..48 coordinates</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 shrink-0">
                RAM
              </span>

              {/* Output Socket Ring at x:425, y:60 */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
              </span>
            </div>
          </div>

          {/* STREAM B: RUNTIME QUERY STREAM (Y = 300px)                       */}
          <div className="absolute left-[25px] top-[252px] font-mono text-[10px] text-neutral-400 tracking-wider uppercase">
            STREAM B // RUNTIME (CUSTOMER QUESTION)
          </div>

          {/* Node 3: Visitor Asks (center: 110, 300 -> bounds: left 25, top 273) */}
          <div
            className="absolute left-[25px] top-[273px] w-[170px]"
            onClick={() => setActiveNode('ask')}
            onMouseEnter={() => setHoveredNode('ask')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div
              className={`group relative flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 shadow-2xs transition-all cursor-pointer ${
                activeNode === 'ask'
                  ? 'border-neutral-900 ring-2 ring-neutral-900/10'
                  : 'border-neutral-200/90 hover:border-neutral-300'
              }`}
            >
              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconAsk size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Visitor asks</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Widget / API</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 shrink-0">
                HTTP
              </span>

              {/* Output Socket Ring at x:195, y:300 */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 group-hover:bg-[#d95829] transition-colors" />
              </span>
            </div>
          </div>

          {/* Node 4: Screen Query (center: 330, 300 -> bounds: left 235, top 273) */}
          <div
            className="absolute left-[235px] top-[273px] w-[190px]"
            onClick={() => setActiveNode('screen')}
            onMouseEnter={() => setHoveredNode('screen')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div
              className={`group relative flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 shadow-2xs transition-all cursor-pointer ${
                activeNode === 'screen'
                  ? 'border-neutral-900 ring-2 ring-neutral-900/10'
                  : 'border-neutral-200/90 hover:border-neutral-300'
              }`}
            >
              {/* Input Socket Ring at x:235, y:300 */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 group-hover:bg-[#d95829] transition-colors" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconScreen size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Screen query</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Safety guardrail</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 shrink-0">
                SAFE
              </span>

              {/* Output Socket Ring at x:425, y:300 */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
              </span>
            </div>
          </div>

          {/* CONVERGENCE & VERIFICATION BOTTLENECK (Y = 180px)                 */}

          {/* Node 5: Deep Search (center: 540, 180 -> bounds: left 455, top 153) */}
          <div
            className="absolute left-[455px] top-[153px] w-[170px]"
            onClick={() => setActiveNode('search')}
            onMouseEnter={() => setHoveredNode('search')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div
              className={`group relative flex items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 shadow-2xs transition-all cursor-pointer ${
                activeNode === 'search'
                  ? 'border-neutral-900 ring-2 ring-neutral-900/10'
                  : 'border-neutral-200/90 hover:border-neutral-300'
              }`}
            >
              {/* Dual Input Socket Ring at x:455, y:180 */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border border-neutral-400 shadow-2xs flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-[#d95829]" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconRetrieve size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Deep Search</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Vector + Grep</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 shrink-0 font-medium border border-emerald-200">
                32ms
              </span>

              {/* Output Socket Ring at x:625, y:180 */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
              </span>
            </div>
          </div>

          {/* Node 6: Ground-Truth Line Verifier (center: 730, 180 -> bounds: left 645, top 153) */}
          <div
            className="absolute left-[645px] top-[153px] w-[170px]"
            onClick={() => setActiveNode('verifier')}
            onMouseEnter={() => setHoveredNode('verifier')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className="group relative flex items-center gap-2.5 rounded-xl border-2 border-[#d95829] bg-gradient-to-r from-[#fbebe3]/70 to-white px-3 py-2.5 shadow-xs transition-all cursor-pointer">
              {/* Input Socket Ring at x:645, y:180 */}
              <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#d95829] shadow-2xs flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-[#d95829]" />
              </span>

              <span className="p-1.5 rounded-lg bg-[#d95829] text-white shrink-0 shadow-2xs">
                <IconCheck size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900 truncate">Line Verifier</div>
                <div className="font-mono text-[10px] text-[#b9461c] font-medium truncate">
                  Real file check
                </div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#d95829] text-white shrink-0 font-medium">
                CORE
              </span>

              {/* Bifurcated Output Socket Ring at x:815, y:180 */}
              <span className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#d95829] shadow-2xs flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-[#d95829]" />
              </span>
            </div>
          </div>

          {/* BIFURCATED OUTPUT TERMINALS (RIGHT)                              */}

          {/* Node 7A: Verified Answer (center: 910, 100 -> bounds: left 825, top 65) */}
          <div
            className="absolute left-[825px] top-[65px] w-[170px]"
            onClick={() => setActiveNode('verified_out')}
            onMouseEnter={() => setHoveredNode('verified_out')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div
              className={`group relative rounded-xl border p-3 shadow-2xs transition-all cursor-pointer ${
                activeNode === 'verified_out' || scenario === 'pass'
                  ? 'border-emerald-500/70 bg-white ring-2 ring-emerald-500/15'
                  : 'border-neutral-200/90 bg-white hover:border-neutral-300'
              }`}
            >
              {/* Input Socket Ring at x:825, y:100 */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-emerald-500 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </span>

              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900">
                  <IconVerified size={16} className="text-emerald-600 shrink-0" />
                  <span>Verified answer</span>
                </div>
                <span className="font-mono text-[9px] px-1.5 rounded bg-emerald-100 text-emerald-800 font-medium">
                  PASS
                </span>
              </div>
              <div className="font-mono text-[10px] text-[#b9461c] bg-[#fbebe3] px-1.5 py-0.5 rounded-full inline-block border border-[#d95829]/20 font-semibold">
                refunds.md:3–5
              </div>
            </div>
          </div>

          {/* Node 7B: Fallback Shield (center: 910, 260 -> bounds: left 825, top 228) */}
          <div
            className="absolute left-[825px] top-[228px] w-[170px]"
            onClick={() => setActiveNode('fallback_out')}
            onMouseEnter={() => setHoveredNode('fallback_out')}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div
              className={`group relative rounded-xl border p-3 shadow-2xs transition-all cursor-pointer ${
                activeNode === 'fallback_out' || scenario === 'fallback'
                  ? 'border-neutral-400 bg-white ring-2 ring-neutral-900/10'
                  : 'border-neutral-200/90 bg-white hover:border-neutral-300'
              }`}
            >
              {/* Input Socket Ring at x:825, y:260 */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>

              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
                  <IconFallback size={16} className="text-neutral-500 shrink-0" />
                  <span>Fallback message</span>
                </div>
                <span className="font-mono text-[9px] px-1.5 rounded bg-neutral-100 text-neutral-600">
                  DEFENSE
                </span>
              </div>
              <div className="text-[10px] text-neutral-500 leading-tight">
                Score &lt; 0.85 safe shield
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* MOBILE / TABLET GRAPH (Clean Vertical DAG View)                    */}
        {/* ================================================================== */}
        <div className="block lg:hidden relative">
          <div className="relative pl-6 space-y-3.5 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-[2px] before:bg-neutral-200">
            {/* 1. Ingestion Node */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border border-neutral-200 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700">
                <IconUpload size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Upload &amp; Number Docs</div>
                <div className="font-mono text-[10px] text-neutral-400">pricing.md (line coordinates)</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500">
                STREAM A
              </span>
            </div>

            {/* 2. Question Node */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border border-neutral-200 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700">
                <IconAsk size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Visitor Query &amp; Screening</div>
                <div className="font-mono text-[10px] text-neutral-400">Intent &amp; guardrail triage</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500">
                STREAM B
              </span>
            </div>

            {/* 3. Deep Search Convergence */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border border-neutral-300 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#d95829] border-2 border-white" />
              <div className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700">
                <IconRetrieve size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900">Deep Search Convergence</div>
                <div className="font-mono text-[10px] text-neutral-500">Hybrid vector match + in-memory grep</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">
                32ms
              </span>
            </div>

            {/* 4. Line Verifier Core Node (Terracotta) */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl border-2 border-[#d95829] bg-[#fbebe3]/50 shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#d95829] border-2 border-white" />
              <div className="p-1.5 rounded-lg bg-[#d95829] text-white">
                <IconCheck size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900">Ground-Truth Line Verifier</div>
                <div className="font-mono text-[10px] text-[#b9461c] font-medium">Re-reads actual lines from disk</div>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#d95829] text-white font-medium">
                CORE
              </span>
            </div>

            {/* 5. Bifurcated Output Gate */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl border border-emerald-400 bg-emerald-500/[0.04] flex items-center gap-2.5 shadow-2xs">
                <IconVerified size={18} className="text-emerald-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-xs text-neutral-900">Verified answer</div>
                  <div className="font-mono text-[10px] text-[#b9461c]">pricing.md:3–5</div>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-neutral-300 bg-white flex items-center gap-2.5 shadow-2xs">
                <IconFallback size={18} className="text-neutral-500 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-xs text-neutral-800">Fallback message</div>
                  <div className="font-mono text-[10px] text-neutral-400">Score &lt; 0.85 safe shield</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* LIVE PAYLOAD INSPECTOR (BOTTOM DRAWER)                             */}
        {/* ------------------------------------------------------------------ */}
        <div className="relative z-10 mt-7 pt-4 border-t border-neutral-200/70 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold text-[#d95829] uppercase tracking-wider">
              PAYLOAD INSPECTOR //
            </span>
            <span className="text-neutral-700 font-sans">
              {currentInspector}
            </span>
          </div>

          <div className="font-mono text-[11px] text-neutral-400">
            Latency &lt; 110ms · Zero-copy RAM DAG
          </div>
        </div>
      </div>

      <style>{`
        @keyframes dag-stream {
          from {
            stroke-dashoffset: 240;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}
