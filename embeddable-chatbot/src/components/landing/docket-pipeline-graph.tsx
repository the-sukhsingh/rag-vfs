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
// Unified Pure-Vector SVG Pipeline Graph.
// Coordinates and wires are permanently locked in one unified vector space:
// - Zero DOM measurement race conditions
// - Zero detached or floating wires
// - Guaranteed pixel-perfect S-curves and dual-rail pipeline conduits
// ============================================================================

export function DocketPipelineGraph() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="w-full font-sans select-none text-left">
      {/* ------------------------------------------------------------------ */}
      {/* GRAPH CANVAS: Soft warm surface with subtle architectural dot grid */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative rounded-2xl border border-neutral-200/80 bg-[#fbfaf8] p-4 sm:p-6 lg:p-7 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        {/* Subtle Background Dot Grid */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #1c1917 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* ================================================================ */}
        {/* DESKTOP GRAPH: Pure Vector SVG DAG Pipeline                      */}
        {/* ViewBox: 1180 x 320, Symmetrical 5-column dual-rail topology     */}
        {/* ================================================================ */}
        <div className="hidden md:block relative w-full">
          <svg
            viewBox="0 0 1180 320"
            className="w-full h-auto block select-none"
            fill="none"
          >
            <defs>
              {/* Card Drop Shadows */}
              <filter
                id="dag-card-shadow"
                x="-10%"
                y="-15%"
                width="120%"
                height="135%"
              >
                <feDropShadow
                  dx="0"
                  dy="1.5"
                  stdDeviation="2"
                  floodColor="#000000"
                  floodOpacity="0.04"
                />
              </filter>
              <filter
                id="dag-verifier-shadow"
                x="-12%"
                y="-18%"
                width="124%"
                height="140%"
              >
                <feDropShadow
                  dx="0"
                  dy="2"
                  stdDeviation="4"
                  floodColor="#d95829"
                  floodOpacity="0.12"
                />
              </filter>

              {/* Wire Arrowhead Markers */}
              <marker
                id="arrow-neutral"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 7 5 L 1 8 z" fill="#94a3b8" />
              </marker>

              <marker
                id="arrow-terracotta"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 7 5 L 1 8 z" fill="#d95829" />
              </marker>

              <marker
                id="arrow-emerald"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 7 5 L 1 8 z" fill="#10b981" />
              </marker>
            </defs>

            {/* ============================================================ */}
            {/* 1. PIPELINE WIRES (Dual-Rail Conduits + S-Curves)             */}
            {/* ============================================================ */}

            {/* --- Wire 1: Upload docs (200, 70) -> Number lines (270, 70) --- */}
            <path
              d="M 200 70 L 270 70"
              stroke="#e4e4e7"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 200 70 L 264 70"
              stroke="#94a3b8"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#arrow-neutral)"
            />

            {/* --- Wire 2: Number lines (434, 70) -> Deep Search (506, 160) --- */}
            <path
              d="M 434 70 C 470 70, 470 160, 506 160"
              stroke="#e4e4e7"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 434 70 C 470 70, 470 160, 500 160"
              stroke="#94a3b8"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#arrow-neutral)"
            />

            {/* --- Wire 3: Visitor asks (200, 250) -> Screen question (270, 250) --- */}
            <path
              d="M 200 250 L 270 250"
              stroke="#e4e4e7"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 200 250 L 264 250"
              stroke="#94a3b8"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#arrow-neutral)"
            />

            {/* --- Wire 4: Screen question (434, 250) -> Deep Search (506, 160) --- */}
            <path
              d="M 434 250 C 470 250, 470 160, 506 160"
              stroke="#e4e4e7"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 434 250 C 470 250, 470 160, 500 160"
              stroke="#94a3b8"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#arrow-neutral)"
            />

            {/* --- Wire 5: Deep Search (670, 160) -> Line Verifier (742, 160) --- */}
            <path
              d="M 670 160 L 742 160"
              stroke="#fbebe3"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 670 160 L 736 160"
              stroke="#d95829"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd="url(#arrow-terracotta)"
            />

            {/* --- Wire 6: Line Verifier (910, 160) -> Verified answer (982, 70) [Emerald S-Curve] --- */}
            <path
              d="M 910 160 C 946 160, 946 70, 982 70"
              stroke="#d1fae5"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 910 160 C 946 160, 946 70, 976 70"
              stroke="#10b981"
              strokeWidth="2"
              strokeLinecap="round"
              markerEnd="url(#arrow-emerald)"
            />

            {/* --- Wire 7: Line Verifier (910, 160) -> Fallback (982, 250) [Dashed S-Curve] --- */}
            <path
              d="M 910 160 C 946 160, 946 250, 982 250"
              stroke="#f4f4f5"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 910 160 C 946 160, 946 250, 976 250"
              stroke="#94a3b8"
              strokeWidth="1.75"
              strokeDasharray="4 4"
              strokeLinecap="round"
              markerEnd="url(#arrow-neutral)"
            />

            {/* ============================================================ */}
            {/* 2. ANIMATED DATA PARTICLES                                   */}
            {/* ============================================================ */}
            {!reduceMotion && (
              <>
                {/* Docs Stream: Travels through to Line Verifier */}
                <circle r="3.5" fill="#d95829">
                  <animateMotion
                    path="M 200 70 L 434 70 C 470 70, 470 160, 506 160 L 670 160 L 742 160"
                    dur="3.2s"
                    repeatCount="indefinite"
                  />
                </circle>

                {/* Question Stream: Travels into Deep Search */}
                <circle r="3.5" fill="#d95829">
                  <animateMotion
                    path="M 200 250 L 434 250 C 470 250, 470 160, 506 160"
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                </circle>

                {/* Verified Output: Travels into Verified Answer */}
                <circle r="3.5" fill="#10b981">
                  <animateMotion
                    path="M 910 160 C 946 160, 946 70, 982 70"
                    dur="2.2s"
                    repeatCount="indefinite"
                  />
                </circle>
              </>
            )}

            {/* ============================================================ */}
            {/* 3. PIPELINE CARDS (Nodes)                                     */}
            {/* ============================================================ */}

            {/* ------------------------------------------------------------ */}
            {/* Station 1A: Upload docs (x: 36, y: 42)                       */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(36, 42)" className="group cursor-default">
              <rect
                width="164"
                height="56"
                rx="12"
                fill="#ffffff"
                stroke="#e5e5e5"
                strokeWidth="1"
                filter="url(#dag-card-shadow)"
              />
              <rect x="10" y="10" width="36" height="36" rx="8" fill="#f5f5f4" />
              <g transform="translate(18, 18)" stroke="#44403c">
                <IconUpload size={20} />
              </g>
              <text
                x="56"
                y="26"
                className="font-sans font-medium text-[13px] fill-neutral-900"
              >
                Upload docs
              </text>
              <text
                x="56"
                y="42"
                className="font-mono text-[11px] fill-neutral-400"
              >
                pricing.md
              </text>
              {/* Output Socket */}
              <circle
                cx="164"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="164" cy="28" r="2.5" fill="#71717a" />
            </g>

            {/* ------------------------------------------------------------ */}
            {/* Station 2A: Number lines (x: 270, y: 42)                     */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(270, 42)" className="group cursor-default">
              <rect
                width="164"
                height="56"
                rx="12"
                fill="#ffffff"
                stroke="#e5e5e5"
                strokeWidth="1"
                filter="url(#dag-card-shadow)"
              />
              {/* Input Socket */}
              <circle
                cx="0"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="28" r="2.5" fill="#71717a" />

              <rect x="10" y="10" width="36" height="36" rx="8" fill="#f5f5f4" />
              <g transform="translate(18, 18)" stroke="#44403c">
                <IconLines size={20} />
              </g>
              <text
                x="56"
                y="26"
                className="font-sans font-medium text-[13px] fill-neutral-900"
              >
                Number lines
              </text>
              <text
                x="56"
                y="42"
                className="font-mono text-[11px] fill-neutral-400"
              >
                1..48 offsets
              </text>

              {/* Output Socket */}
              <circle
                cx="164"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="164" cy="28" r="2.5" fill="#71717a" />
            </g>

            {/* ------------------------------------------------------------ */}
            {/* Station 1B: Visitor asks (x: 36, y: 222)                     */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(36, 222)" className="group cursor-default">
              <rect
                width="164"
                height="56"
                rx="12"
                fill="#ffffff"
                stroke="#e5e5e5"
                strokeWidth="1"
                filter="url(#dag-card-shadow)"
              />
              <rect x="10" y="10" width="36" height="36" rx="8" fill="#f5f5f4" />
              <g transform="translate(18, 18)" stroke="#44403c">
                <IconAsk size={20} />
              </g>
              <text
                x="56"
                y="26"
                className="font-sans font-medium text-[13px] fill-neutral-900"
              >
                Visitor asks
              </text>
              <text
                x="56"
                y="42"
                className="font-mono text-[11px] fill-neutral-400"
              >
                Widget / API
              </text>
              {/* Output Socket */}
              <circle
                cx="164"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="164" cy="28" r="2.5" fill="#71717a" />
            </g>

            {/* ------------------------------------------------------------ */}
            {/* Station 2B: Screen question (x: 270, y: 222)                 */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(270, 222)" className="group cursor-default">
              <rect
                width="164"
                height="56"
                rx="12"
                fill="#ffffff"
                stroke="#e5e5e5"
                strokeWidth="1"
                filter="url(#dag-card-shadow)"
              />
              {/* Input Socket */}
              <circle
                cx="0"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="28" r="2.5" fill="#71717a" />

              <rect x="10" y="10" width="36" height="36" rx="8" fill="#f5f5f4" />
              <g transform="translate(18, 18)" stroke="#44403c">
                <IconScreen size={20} />
              </g>
              <text
                x="56"
                y="26"
                className="font-sans font-medium text-[13px] fill-neutral-900"
              >
                Screen question
              </text>
              <text
                x="56"
                y="42"
                className="font-mono text-[11px] fill-neutral-400"
              >
                Guardrail check
              </text>

              {/* Output Socket */}
              <circle
                cx="164"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="164" cy="28" r="2.5" fill="#71717a" />
            </g>

            {/* ------------------------------------------------------------ */}
            {/* Station 3: Deep Search Convergence (x: 506, y: 132)          */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(506, 132)" className="group cursor-default">
              <rect
                width="164"
                height="56"
                rx="12"
                fill="#ffffff"
                stroke="#e5e5e5"
                strokeWidth="1"
                filter="url(#dag-card-shadow)"
              />
              {/* Input Socket */}
              <circle
                cx="0"
                cy="28"
                r="6.5"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="28" r="2.5" fill="#52525b" />

              <rect x="10" y="10" width="36" height="36" rx="8" fill="#f5f5f4" />
              <g transform="translate(18, 18)" stroke="#44403c">
                <IconRetrieve size={20} />
              </g>
              <text
                x="56"
                y="26"
                className="font-sans font-medium text-[13px] fill-neutral-900"
              >
                Deep Search
              </text>
              <text
                x="56"
                y="42"
                className="font-mono text-[11px] fill-neutral-400"
              >
                Vector + Grep
              </text>

              {/* Output Socket */}
              <circle
                cx="164"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="164" cy="28" r="2.5" fill="#71717a" />
            </g>

            {/* ------------------------------------------------------------ */}
            {/* Station 4: Line Verifier Core (x: 742, y: 132) - Terracotta  */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(742, 132)" className="group cursor-default">
              <rect
                width="168"
                height="56"
                rx="12"
                fill="#fdf6f0"
                stroke="#d95829"
                strokeWidth="1.25"
                strokeOpacity="0.8"
                filter="url(#dag-verifier-shadow)"
              />
              {/* Input Socket */}
              <circle
                cx="0"
                cy="28"
                r="6.5"
                fill="#ffffff"
                stroke="#d95829"
                strokeWidth="1.75"
              />
              <circle cx="0" cy="28" r="2.5" fill="#d95829" />

              <rect x="10" y="10" width="36" height="36" rx="8" fill="#d95829" />
              <g transform="translate(18, 18)" stroke="#ffffff">
                <IconCheck size={20} />
              </g>
              <text
                x="56"
                y="26"
                className="font-sans font-semibold text-[13px] fill-neutral-900"
              >
                Line Verifier
              </text>
              <text
                x="56"
                y="42"
                className="font-mono font-medium text-[11px] fill-[#b9461c]"
              >
                Real file check
              </text>

              {/* Output Socket (Forks to Verified and Fallback) */}
              <circle
                cx="168"
                cy="28"
                r="6.5"
                fill="#ffffff"
                stroke="#d95829"
                strokeWidth="1.75"
              />
              <circle cx="168" cy="28" r="2.5" fill="#d95829" />
            </g>

            {/* ------------------------------------------------------------ */}
            {/* Station 5A: Verified answer (x: 982, y: 42) - Emerald        */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(982, 42)" className="group cursor-default">
              <rect
                width="164"
                height="56"
                rx="12"
                fill="#ffffff"
                stroke="#34d399"
                strokeWidth="1.25"
                strokeOpacity="0.85"
                filter="url(#dag-card-shadow)"
              />
              {/* Input Socket */}
              <circle
                cx="0"
                cy="28"
                r="6.5"
                fill="#ffffff"
                stroke="#10b981"
                strokeWidth="1.75"
              />
              <circle cx="0" cy="28" r="2.5" fill="#10b981" />

              <g transform="translate(12, 10)" stroke="#059669">
                <IconVerified size={18} />
              </g>
              <text
                x="35"
                y="24"
                className="font-sans font-semibold text-[12.5px] fill-neutral-900"
              >
                Verified answer
              </text>

              {/* Source Badge */}
              <rect
                x="12"
                y="31"
                width="96"
                height="18"
                rx="9"
                fill="#fdf6f0"
                stroke="#d95829"
                strokeOpacity="0.25"
              />
              <text
                x="60"
                y="43.5"
                textAnchor="middle"
                className="font-mono font-semibold text-[10px] fill-[#b9461c]"
              >
                refunds.md:3–5
              </text>
            </g>

            {/* ------------------------------------------------------------ */}
            {/* Station 5B: Fallback (x: 982, y: 222) - Neutral Guardrail    */}
            {/* ------------------------------------------------------------ */}
            <g transform="translate(982, 222)" className="group cursor-default">
              <rect
                width="164"
                height="56"
                rx="12"
                fill="#ffffff"
                stroke="#e5e5e5"
                strokeWidth="1"
                filter="url(#dag-card-shadow)"
              />
              {/* Input Socket */}
              <circle
                cx="0"
                cy="28"
                r="6"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="28" r="2.5" fill="#71717a" />

              <g transform="translate(12, 11)" stroke="#71717a">
                <IconFallback size={18} />
              </g>
              <text
                x="35"
                y="25"
                className="font-sans font-medium text-[12.5px] fill-neutral-700"
              >
                Fallback
              </text>
              <text
                x="14"
                y="43"
                className="font-mono text-[10.5px] fill-neutral-400"
              >
                Score &lt; 0.85
              </text>
            </g>
          </svg>
        </div>

        {/* ================================================================ */}
        {/* MOBILE GRAPH (Vertical Flow)                                     */}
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
                <div className="font-medium text-xs text-neutral-900">
                  Upload docs
                </div>
                <div className="font-mono text-[10px] text-neutral-400">
                  pricing.md
                </div>
              </div>
            </div>

            {/* 2. Number Lines */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconLines size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">
                  Number lines
                </div>
                <div className="font-mono text-[10px] text-neutral-400">
                  1..48 offsets
                </div>
              </div>
            </div>

            {/* 3. Visitor Asks */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconAsk size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">
                  Visitor asks
                </div>
                <div className="font-mono text-[10px] text-neutral-400">
                  Widget / API
                </div>
              </div>
            </div>

            {/* 4. Screen Question */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconScreen size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">
                  Screen question
                </div>
                <div className="font-mono text-[10px] text-neutral-400">
                  Guardrail check
                </div>
              </div>
            </div>

            {/* 5. Deep Search Convergence */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-neutral-200/90 bg-white shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400 border-2 border-white" />
              <div className="p-1 rounded-md bg-neutral-100 text-neutral-700">
                <IconRetrieve size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900">
                  Deep Search
                </div>
                <div className="font-mono text-[10px] text-neutral-400">
                  Vector + Grep
                </div>
              </div>
            </div>

            {/* 6. Line Verifier Core (Terracotta) */}
            <div className="relative flex items-center gap-2.5 p-2.5 rounded-xl border border-[#d95829]/60 bg-[#fbebe3]/40 shadow-2xs">
              <span className="absolute -left-[19px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#d95829] border-2 border-white" />
              <div className="p-1 rounded-md bg-[#d95829] text-white">
                <IconCheck size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900">
                  Line Verifier
                </div>
                <div className="font-mono text-[10px] text-[#b9461c]">
                  Real file check
                </div>
              </div>
            </div>

            {/* 7. Dual Output Resolution */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 rounded-xl border border-emerald-400 bg-white shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 mb-1">
                  <IconVerified size={15} className="text-emerald-600 shrink-0" />
                  <span className="truncate">Verified</span>
                </div>
                <div className="font-mono text-[9px] text-[#b9461c] bg-[#fbebe3] px-1.5 py-0.5 rounded-full inline-block border border-[#d95829]/20 font-semibold truncate max-w-full">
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
