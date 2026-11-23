import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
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
// Wires are dynamically anchored to socket port DOM elements to guarantee
// 100% precision with zero drift across any screen resolution.
// ============================================================================

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface Point {
  x: number;
  y: number;
}

interface WirePaths {
  wUploadToLines: string;
  wLinesToSearch: string;
  wAskToScreen: string;
  wScreenToSearch: string;
  wSearchToVerify: string;
  wVerifyToVerified: string;
  wVerifyToFallback: string;
  particleDocs: string;
  particleQuestion: string;
  particleVerify: string;
}

function createSmoothCurve(p1: Point, p2: Point, targetInset = 6): string {
  const targetX = p2.x - targetInset;
  const targetY = p2.y;
  const dx = Math.max(16, targetX - p1.x);
  const cx = dx * 0.45;
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${(p1.x + cx).toFixed(1)} ${p1.y.toFixed(1)}, ${(targetX - cx).toFixed(1)} ${targetY.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;
}

// Initial fallback coordinates for a standard 1000x320 container during SSR
const INITIAL_PATHS: WirePaths = {
  wUploadToLines: createSmoothCurve({ x: 175, y: 70 }, { x: 225, y: 70 }, 6),
  wLinesToSearch: createSmoothCurve({ x: 375, y: 70 }, { x: 423, y: 160 }, 6),
  wAskToScreen: createSmoothCurve({ x: 175, y: 250 }, { x: 225, y: 250 }, 6),
  wScreenToSearch: createSmoothCurve({ x: 375, y: 250 }, { x: 423, y: 160 }, 6),
  wSearchToVerify: createSmoothCurve({ x: 578, y: 160 }, { x: 623, y: 160 }, 6),
  wVerifyToVerified: createSmoothCurve({ x: 778, y: 160 }, { x: 825, y: 70 }, 6),
  wVerifyToFallback: createSmoothCurve({ x: 778, y: 160 }, { x: 825, y: 250 }, 6),
  particleDocs: 'M 175 70 L 375 70 C 396 70, 402 160, 423 160',
  particleQuestion: 'M 175 250 L 375 250 C 396 250, 402 160, 423 160',
  particleVerify: 'M 578 160 L 778 160 C 799 160, 804 70, 825 70',
};

export function DocketPipelineGraph() {
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<WirePaths>(INITIAL_PATHS);
  const [mounted, setMounted] = useState(false);
  const markerId = useId().replace(/:/g, '');

  const updateWires = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const contRect = container.getBoundingClientRect();
    if (contRect.width === 0 || contRect.height === 0) return;

    const getPort = (id: string): Point | null => {
      const el = container.querySelector<HTMLElement>(`[data-socket="${id}"]`);
      if (!el) return null;
      const elRect = el.getBoundingClientRect();
      return {
        x: elRect.left + elRect.width / 2 - contRect.left,
        y: elRect.top + elRect.height / 2 - contRect.top,
      };
    };

    const pUploadOut = getPort('upload-out');
    const pLinesIn = getPort('lines-in');
    const pLinesOut = getPort('lines-out');
    const pAskOut = getPort('ask-out');
    const pScreenIn = getPort('screen-in');
    const pScreenOut = getPort('screen-out');
    const pSearchIn = getPort('search-in');
    const pSearchOut = getPort('search-out');
    const pVerifyIn = getPort('verify-in');
    const pVerifyOut = getPort('verify-out');
    const pVerifiedIn = getPort('verified-in');
    const pFallbackIn = getPort('fallback-in');

    if (
      !pUploadOut ||
      !pLinesIn ||
      !pLinesOut ||
      !pAskOut ||
      !pScreenIn ||
      !pScreenOut ||
      !pSearchIn ||
      !pSearchOut ||
      !pVerifyIn ||
      !pVerifyOut ||
      !pVerifiedIn ||
      !pFallbackIn
    ) {
      return;
    }

    // Individual wires with exact arrowhead socket offsets
    const wUploadToLines = createSmoothCurve(pUploadOut, pLinesIn, 6);
    const wLinesToSearch = createSmoothCurve(pLinesOut, pSearchIn, 6);
    const wAskToScreen = createSmoothCurve(pAskOut, pScreenIn, 6);
    const wScreenToSearch = createSmoothCurve(pScreenOut, pSearchIn, 6);
    const wSearchToVerify = createSmoothCurve(pSearchOut, pVerifyIn, 6);
    const wVerifyToVerified = createSmoothCurve(pVerifyOut, pVerifiedIn, 6);
    const wVerifyToFallback = createSmoothCurve(pVerifyOut, pFallbackIn, 6);

    // Continuous flow paths for traveling data particles
    const particleDocs = `${createSmoothCurve(pUploadOut, pLinesIn, 0)} L ${pLinesOut.x.toFixed(1)} ${pLinesOut.y.toFixed(1)} ${createSmoothCurve(pLinesOut, pSearchIn, 0).replace(/^M [^C]+/, '')}`;
    const particleQuestion = `${createSmoothCurve(pAskOut, pScreenIn, 0)} L ${pScreenOut.x.toFixed(1)} ${pScreenOut.y.toFixed(1)} ${createSmoothCurve(pScreenOut, pSearchIn, 0).replace(/^M [^C]+/, '')}`;
    const particleVerify = `${createSmoothCurve(pSearchOut, pVerifyIn, 0)} L ${pVerifyOut.x.toFixed(1)} ${pVerifyOut.y.toFixed(1)} ${createSmoothCurve(pVerifyOut, pVerifiedIn, 0).replace(/^M [^C]+/, '')}`;

    setPaths({
      wUploadToLines,
      wLinesToSearch,
      wAskToScreen,
      wScreenToSearch,
      wSearchToVerify,
      wVerifyToVerified,
      wVerifyToFallback,
      particleDocs,
      particleQuestion,
      particleVerify,
    });
  }, []);

  useIsomorphicLayoutEffect(() => {
    setMounted(true);
    updateWires();

    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      updateWires();
    });
    ro.observe(container);

    window.addEventListener('resize', updateWires);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateWires);
    };
  }, [updateWires]);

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
        {/* 5 balanced columns (10%, 30%, 50%, 70%, 90%) with dynamic wires  */}
        {/* ================================================================ */}
        <div
          ref={containerRef}
          className="hidden md:block relative h-[320px] w-full"
        >
          {/* SVG Connector Splines - 1:1 pixel overlay matching container */}
          <svg
            className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-200 ${
              mounted ? 'opacity-100' : 'opacity-80'
            }`}
            style={{ overflow: 'visible' }}
          >
            <defs>
              {/* Neutral Arrowhead */}
              <marker
                id={`dag-arrow-${markerId}`}
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 1 2 L 7 5 L 1 8 z" fill="#cbd5e1" />
              </marker>

              {/* Emerald Arrowhead */}
              <marker
                id={`dag-arrow-emerald-${markerId}`}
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

            {/* Wire 1: Upload docs -> Number lines */}
            <path
              d={paths.wUploadToLines}
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd={`url(#dag-arrow-${markerId})`}
            />

            {/* Wire 2: Number lines -> Deep Search [Curves Down] */}
            <path
              d={paths.wLinesToSearch}
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd={`url(#dag-arrow-${markerId})`}
            />

            {/* Wire 3: Visitor asks -> Screen question */}
            <path
              d={paths.wAskToScreen}
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd={`url(#dag-arrow-${markerId})`}
            />

            {/* Wire 4: Screen question -> Deep Search [Curves Up] */}
            <path
              d={paths.wScreenToSearch}
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd={`url(#dag-arrow-${markerId})`}
            />

            {/* Wire 5: Deep Search -> Line Verifier */}
            <path
              d={paths.wSearchToVerify}
              stroke="#e2e8f0"
              strokeWidth="1.75"
              strokeLinecap="round"
              markerEnd={`url(#dag-arrow-${markerId})`}
            />

            {/* Wire 6: Line Verifier -> Verified Answer [Curves Up - Emerald] */}
            <path
              d={paths.wVerifyToVerified}
              stroke="#10b981"
              strokeWidth="1.75"
              strokeOpacity="0.85"
              strokeLinecap="round"
              markerEnd={`url(#dag-arrow-emerald-${markerId})`}
            />

            {/* Wire 7: Line Verifier -> Fallback Message [Curves Down - Dashed] */}
            <path
              d={paths.wVerifyToFallback}
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
              markerEnd={`url(#dag-arrow-${markerId})`}
            />

            {/* --- Animated Data Flow Particles along the Wires --- */}
            {!reduceMotion && (
              <>
                {/* Particle along Docs Stream into Deep Search */}
                <circle r="3" fill="#d95829">
                  <animateMotion
                    key={paths.particleDocs}
                    path={paths.particleDocs}
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                </circle>

                {/* Particle along Question Stream into Deep Search */}
                <circle r="3" fill="#d95829">
                  <animateMotion
                    key={paths.particleQuestion}
                    path={paths.particleQuestion}
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                </circle>

                {/* Particle along Verification into Verified Answer */}
                <circle r="3" fill="#10b981">
                  <animateMotion
                    key={paths.particleVerify}
                    path={paths.particleVerify}
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              </>
            )}
          </svg>

          {/* ================================================================ */}
          {/* HTML GRAPH NODES (Evenly balanced 5 columns: 10, 30, 50, 70, 90)  */}
          {/* ================================================================ */}

          {/* Column 1, Row 1: Upload docs */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '10%', top: '22%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-all hover:scale-[1.01]">
              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconUpload size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">
                  Upload docs
                </div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">
                  pricing.md
                </div>
              </div>

              {/* Right Output Socket */}
              <span
                data-socket="upload-out"
                className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Column 2, Row 1: Number lines */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '30%', top: '22%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-all hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span
                data-socket="lines-in"
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconLines size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">
                  Number lines
                </div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">
                  1..48 offsets
                </div>
              </div>

              {/* Right Output Socket */}
              <span
                data-socket="lines-out"
                className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Column 1, Row 3: Visitor asks */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '10%', top: '78%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-all hover:scale-[1.01]">
              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconAsk size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">
                  Visitor asks
                </div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">
                  Widget / API
                </div>
              </div>

              {/* Right Output Socket */}
              <span
                data-socket="ask-out"
                className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Column 2, Row 3: Screen question */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '30%', top: '78%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-all hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span
                data-socket="screen-in"
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconScreen size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">
                  Screen question
                </div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">
                  Guardrail check
                </div>
              </div>

              {/* Right Output Socket */}
              <span
                data-socket="screen-out"
                className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Column 3, Row 2: Deep Search Convergence */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[155px]"
            style={{ left: '50%', top: '50%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-neutral-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-neutral-300 transition-all hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span
                data-socket="search-in"
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" />
              </span>

              <span className="p-1.5 rounded-lg bg-neutral-100 text-neutral-700 shrink-0">
                <IconRetrieve size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-xs text-neutral-900 truncate">
                  Deep Search
                </div>
                <div className="font-mono text-[10px] text-neutral-400 truncate">
                  Vector + Grep
                </div>
              </div>

              {/* Right Output Socket */}
              <span
                data-socket="search-out"
                className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
              </span>
            </div>
          </div>

          {/* Column 4, Row 2: Ground-Truth Line Verifier (Terracotta Core) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[155px]"
            style={{ left: '70%', top: '50%' }}
          >
            <div className="relative flex items-center gap-2.5 rounded-xl border border-[#d95829]/60 bg-[#fbebe3]/40 px-3 py-2.5 shadow-[0_2px_8px_rgba(217,88,41,0.08)] hover:border-[#d95829] transition-all hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span
                data-socket="verify-in"
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border border-[#d95829] shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
              </span>

              <span className="p-1.5 rounded-lg bg-[#d95829] text-white shrink-0 shadow-2xs">
                <IconCheck size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-neutral-900 truncate">
                  Line Verifier
                </div>
                <div className="font-mono text-[10px] text-[#b9461c] font-medium truncate">
                  Real file check
                </div>
              </div>

              {/* Right Output Socket (Forks to Verified and Fallback) */}
              <span
                data-socket="verify-out"
                className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border border-[#d95829] shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
              </span>
            </div>
          </div>

          {/* Column 5, Row 1: Verified Answer (Success Outcome) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '90%', top: '22%' }}
          >
            <div className="relative rounded-xl border border-emerald-400/80 bg-white p-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-emerald-500 transition-all hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span
                data-socket="verified-in"
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-emerald-500 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </span>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 mb-1">
                <IconVerified size={15} className="text-emerald-600 shrink-0" />
                <span className="truncate">Verified answer</span>
              </div>
              <div className="font-mono text-[10px] text-[#b9461c] bg-[#fbebe3] px-1.5 py-0.5 rounded-full inline-block border border-[#d95829]/20 font-semibold truncate max-w-full">
                refunds.md:3–5
              </div>
            </div>
          </div>

          {/* Column 5, Row 3: Fallback Message (Guardrail Outcome) */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 w-[150px]"
            style={{ left: '90%', top: '78%' }}
          >
            <div className="relative rounded-xl border border-neutral-200/90 bg-white/90 p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-neutral-300 transition-all hover:scale-[1.01]">
              {/* Left Input Socket */}
              <span
                data-socket="fallback-in"
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border border-neutral-300 shadow-2xs z-10 flex items-center justify-center pointer-events-none"
              >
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
