import { useReducedMotion } from 'motion/react';
import {
  IconUpload,
  IconLines,
  IconAsk,
  IconScreen,
  IconRetrieve,
  IconCheck,
  IconVerified,
  IconFallback,
} from './docket-flow-icons';

// ============================================================================
// Docket Verification Pipeline Graph (DAG)
// Symmetrical dual-stream convergence into ground-truth line verification.
// Clean, minimal, zero clutter: no nested headers, no artificial footers.
// ============================================================================

export function DocketPipelineGraph() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="w-full font-sans select-none text-left">
      {/* ------------------------------------------------------------------ */}
      {/* GRAPH CANVAS: Soft warm surface with subtle architectural dot grid */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative rounded-2xl border border-neutral-200/80 bg-[#fbfaf8] p-4 sm:p-6 lg:p-8 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        {/* Subtle Background Dot Grid */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #1c1917 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* ================================================================ */}
        {/* DESKTOP GRAPH CANVAS (Wired DAG Topology)                        */}
        {/* Symmetrical coordinates: center y=160, top y=70, bottom y=250    */}
        {/* ================================================================ */}
        <div className="hidden md:block relative h-[320px] w-full">
          {/* SVG Connector Splines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 960 320"
            fill="none"
          >
            <defs>
              {/* Subtle arrowhead markers */}
              <marker
                id="dag-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 7 5 L 1 8 z" fill="#cbd5e1" />
              </marker>
              <marker
                id="dag-arrow-emerald"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 7 5 L 1 8 z" fill="#10b981" />
              </marker>
            </defs>

            {/* --- Base Wire Rails --- */}

            {/* Wire 1: Upload (right: 190, 70) -> Lines (left: 230, 70) */}
            <path
              d="M 190 70 L 230 70"
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#dag-arrow)"
            />

            {/* Wire 2: Lines (right: 390, 70) -> Deep Search (left: 440, 160) [Curves Down] */}
            <path
              d="M 390 70 C 418 70, 412 160, 440 160"
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#dag-arrow)"
            />

            {/* Wire 3: Visitor asks (right: 190, 250) -> Screen question (left: 230, 250) */}
            <path
              d="M 190 250 L 230 250"
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#dag-arrow)"
            />

            {/* Wire 4: Screen question (right: 390, 250) -> Deep Search (left: 440, 160) [Curves Up] */}
            <path
              d="M 390 250 C 418 250, 412 160, 440 160"
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#dag-arrow)"
            />

            {/* Wire 5: Deep Search (right: 600, 160) -> Line Verifier (left: 630, 160) */}
            <path
              d="M 600 160 L 630 160"
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#dag-arrow)"
            />

            {/* Wire 6: Line Verifier (right: 790, 160) -> Verified Answer (left: 805, 85) [Curves Up] */}
            <path
              d="M 790 160 C 800 160, 795 85, 805 85"
              stroke="#10b981"
              strokeWidth="1.75"
              strokeOpacity="0.8"
              strokeLinecap="round"
              markerEnd="url(#dag-arrow-emerald)"
            />

            {/* Wire 7: Line Verifier (right: 790, 160) -> Fallback Message (left: 805, 235) [Curves Down] */}
            <path
              d="M 790 160 C 800 160, 795 235, 805 235"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              strokeLinecap="round"
              markerEnd="url(#dag-arrow)"
            />

            {/* --- Animated Data Flow Particles along the Wires --- */}
            {!reduceMotion && (
              <>
                {/* Particle along Docs Stream into Verification */}
                <circle r="3" fill="#d95829">
                  <animateMotion
                    path="M 190 70 L 230 70 L 390 70 C 418 70, 412 160, 440 160 L 600 160 L 630 160 L 790 160 C 800 160, 795 85, 805 85"
                    dur="3.4s"
                    repeatCount="indefinite"
                  />
                </circle>

                {/* Particle along Question Stream into Verification */}
                <circle r="3" fill="#d95829">
                  <animateMotion
                    path="M 190 250 L 230 250 L 390 250 C 418 250, 412 160, 440 160"
                    dur="3.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              </>
            )}
          </svg>

          {/* ================================================================ */}
          {/* HTML GRAPH NODES (Placed at exact percentage anchors)             */}
          {/* ================================================================ */}

          {/* Node 1: Upload docs (center: 110, 70) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[160px]"
            style={{ left: '11.45%', top: '21.875%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-transform hover:scale-[1.01]">
              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconUpload size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Upload docs</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">pricing.md</div>
              </div>

              {/* Right Output Socket */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Node 2: Number lines (center: 310, 70) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[160px]"
            style={{ left: '32.29%', top: '21.875%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-transform hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconLines size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Number lines</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">1..48 offsets</div>
              </div>

              {/* Right Output Socket */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Node 3: Visitor asks (center: 110, 250) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[160px]"
            style={{ left: '11.45%', top: '78.125%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-transform hover:scale-[1.01]">
              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconAsk size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Visitor asks</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Widget / API</div>
              </div>

              {/* Right Output Socket */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Node 4: Screen question (center: 310, 250) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[160px]"
            style={{ left: '32.29%', top: '78.125%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-transform hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconScreen size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Screen question</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Guardrail check</div>
              </div>

              {/* Right Output Socket */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Node 5: Deep Search Convergence (center: 520, 160) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[160px]"
            style={{ left: '54.16%', top: '50%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-transform hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconRetrieve size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">Deep Search</div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">Vector + Grep</div>
              </div>

              {/* Right Output Socket */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Node 6: Ground-Truth Line Verifier (center: 710, 160) - Terracotta Core */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[160px]"
            style={{ left: '73.95%', top: '50%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-[#d95829]/60 bg-[#fbebe3]/40 px-3 py-2.5 shadow-[0_2px_6px_rgba(217,88,41,0.08)] hover:border-[#d95829] transition-transform hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border border-[#d95829] shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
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

              {/* Right Output Socket */}
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border border-[#d95829] shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
              </span>
            </div>
          </div>

          {/* Node 7A: Verified Answer (center: 880, 85) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '91.66%', top: '26.56%' }}
          >
            <div className="relative rounded-xl border border-emerald-400/80 bg-white p-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              {/* Left Input Socket */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-emerald-500 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </span>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 mb-1">
                <IconVerified size={15} className="text-emerald-600 shrink-0" />
                <span className="truncate">Verified answer</span>
              </div>
              <div className="font-mono text-[10px] text-[#b9461c] bg-[#fbebe3] px-1.5 py-0.2 rounded-full inline-block border border-[#d95829]/20 font-semibold truncate max-w-full">
                refunds.md:3–5
              </div>
            </div>
          </div>

          {/* Node 7B: Fallback Message (center: 880, 235) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '91.66%', top: '73.43%' }}
          >
            <div className="relative rounded-xl border border-neutral-200/90 bg-white p-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              {/* Left Input Socket */}
              <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 mb-0.5">
                <IconFallback size={15} className="text-neutral-500 shrink-0" />
                <span className="truncate">Fallback</span>
              </div>
              <div className="text-[10px] text-neutral-400 font-mono truncate">
                Score &lt; 0.85
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* MOBILE GRAPH (Vertical DAG Flow)                                 */}
        {/* ================================================================ */}
        <div className="block md:hidden relative">
          <div className="relative pl-6 space-y-3 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-neutral-200">
            {/* 1. Upload Docs */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconUpload size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Upload docs</div>
                <div className="font-mono text-[10px] text-neutral-400">pricing.md</div>
              </div>
            </div>

            {/* 2. Number Lines */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconLines size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Number lines</div>
                <div className="font-mono text-[10px] text-neutral-400">1..48 offsets</div>
              </div>
            </div>

            {/* 3. Visitor Asks */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconAsk size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Visitor asks</div>
                <div className="font-mono text-[10px] text-neutral-400">Widget / API</div>
              </div>
            </div>

            {/* 4. Deep Search Convergence */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconRetrieve size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">Deep Search</div>
                <div className="font-mono text-[10px] text-neutral-400">Vector + Grep</div>
              </div>
            </div>

            {/* 5. Line Verifier Core (Terracotta) */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-[#d95829]/60 bg-[#fbebe3]/40 shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#d95829] border-2 border-white" />
              <div className="p-1 rounded-md bg-[#d95829] text-white">
                <IconCheck size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900">Line Verifier</div>
                <div className="font-mono text-[10px] text-[#b9461c]">Real file check</div>
              </div>
            </div>

            {/* 6. Dual Output Resolution */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 rounded-xl border border-emerald-400 bg-white shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 mb-1">
                  <IconVerified size={15} className="text-emerald-600 shrink-0" />
                  <span className="truncate">Verified</span>
                </div>
                <div className="font-mono text-[9px] text-[#b9461c] bg-[#fbebe3] px-1.5 py-0.2 rounded-full inline-block border border-[#d95829]/20 font-semibold truncate max-w-full">
                  refunds.md:3–5
                </div>
              </div>

              <div className="p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 mb-0.5">
                  <IconFallback size={15} className="text-neutral-500 shrink-0" />
                  <span className="truncate">Fallback</span>
                </div>
                <div className="text-[10px] text-neutral-400 font-mono truncate">
                  Score &lt; 0.85
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
