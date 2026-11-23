import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  Check,
  ShieldCheck,
  ArrowRight,
  GitFork,
  Radio,
  FileCheck2,
  FileText,
  CornerDownRight,
} from 'lucide-react';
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
// Docket Data & Verification Pipeline
// An authentic industrial-grade pipeline architecture:
// Continuous conduit, flanged couplings, pressurized chambers, live telemetry,
// and a bifurcated quality delivery gate.
// ============================================================================

type ScenarioType = 'verified' | 'fallback';

interface PipelineStation {
  id: string;
  name: string;
  Icon: typeof IconUpload;
  description: string;
  badge: string;
}

interface PipelineChamber {
  index: string;
  phase: string;
  title: string;
  badge: string;
  badgeTone: 'default' | 'accent';
  summary: string;
  metric: { label: string; value: string };
  stations: PipelineStation[];
  samplePayload: {
    verified: { input: string; output: string; detail: string; tag: string };
    fallback: { input: string; output: string; detail: string; tag: string };
  };
}

const CHAMBERS: PipelineChamber[] = [
  {
    index: '01',
    phase: 'STAGE // 01 · INGESTION',
    title: 'Document Ingestion & Indexing',
    badge: 'Ingestion Pipeline',
    badgeTone: 'default',
    summary: 'Source files are parsed, mapped to immutable line coordinates, and vectorized into DB chunks.',
    metric: { label: 'Line Coordinates', value: '100% Deterministic' },
    stations: [
      { id: 'upload', name: 'Upload docs', Icon: IconUpload, description: 'Markdown, PDFs & specs ingested', badge: 'IO: IN' },
      { id: 'lines', name: 'Line indexing', Icon: IconLines, description: 'Every line stamped with file:line coords', badge: 'AST' },
      { id: 'memory', name: 'Store chunks', Icon: IconMemory, description: 'Vector chunks stored with line bounds', badge: 'DB' },
    ],
    samplePayload: {
      verified: {
        input: 'pricing.md (48 lines)',
        output: '8 semantic chunks indexed',
        detail: 'Lines 1–48 mapped with coordinate hash',
        tag: 'SHA256: 5c1a…e07b',
      },
      fallback: {
        input: 'pricing.md (48 lines)',
        output: '8 semantic chunks indexed',
        detail: 'Lines 1–48 mapped with coordinate hash',
        tag: 'SHA256: 5c1a…e07b',
      },
    },
  },
  {
    index: '02',
    phase: 'STAGE // 02 · RETRIEVAL',
    title: 'Query Screening & Deep Search',
    badge: 'Retrieval Pipeline',
    badgeTone: 'default',
    summary: 'The question is screened, matched to candidate lines, and validated through filesystem grep.',
    metric: { label: 'Retrieval Engine', value: '38ms · Grep + Vector' },
    stations: [
      { id: 'ask', name: 'Visitor asks', Icon: IconAsk, description: 'Question arrives via chat widget or API', badge: 'HTTP' },
      { id: 'screen', name: 'Screen question', Icon: IconScreen, description: 'Prompt defense & intent triage', badge: 'SHIELD' },
      { id: 'retrieve', name: 'Retrieve lines', Icon: IconRetrieve, description: 'Vector similarity + file-level grep', badge: 'GREP' },
    ],
    samplePayload: {
      verified: {
        input: '"What is your refund policy?"',
        output: 'Matched: refunds.md:3–5',
        detail: 'Cosine similarity: 0.94 · Grep confirmed',
        tag: 'LATENCY: 38ms',
      },
      fallback: {
        input: '"What is the CEO\'s personal phone number?"',
        output: 'Zero grounded line matches',
        detail: 'Similarity: 0.18 · No coordinate matches',
        tag: 'DEFENSE: SAFE',
      },
    },
  },
  {
    index: '03',
    phase: 'STAGE // 03 · VERIFICATION',
    title: 'Ground-Truth Verification Engine',
    badge: 'Docket Engine Core',
    badgeTone: 'accent',
    summary: 'Answer claims are cross-checked by re-reading exact source lines from physical disk before output.',
    metric: { label: 'Veracity Gate', value: 'Zero Hallucinations' },
    stations: [
      { id: 'cite', name: 'Draft cited answer', Icon: IconCite, description: 'Drafts response with line coordinates', badge: 'LLM' },
      { id: 'check', name: 'Check citations', Icon: IconCheck, description: 'Re-reads physical lines directly from disk', badge: 'FS-READ' },
      { id: 'score', name: 'Score veracity', Icon: IconScore, description: 'Validates 1:1 ground-truth fidelity', badge: 'GATE' },
    ],
    samplePayload: {
      verified: {
        input: 'Draft cites refunds.md:3–5',
        output: 'File re-read matches claim 1:1',
        detail: 'Score: 0.96 (Passes ≥0.85 threshold)',
        tag: 'FIDELITY: 99.4%',
      },
      fallback: {
        input: 'Draft lacks verifiable source line',
        output: 'Ground-truth check failed',
        detail: 'Score: 0.12 (Below 0.85 threshold)',
        tag: 'GATE: TRIPPED',
      },
    },
  },
];

export function DocketPipeline() {
  const reduceMotion = useReducedMotion();
  const [scenario, setScenario] = useState<ScenarioType>('verified');
  const [activeStage, setActiveStage] = useState<number>(2); // 0, 1, 2, or 3 (gate)
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const timerRef = useRef<number | null>(null);

  // Auto-advance loop when playing
  useEffect(() => {
    if (!isPlaying || reduceMotion) return;

    timerRef.current = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % 4);
    }, 4200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, reduceMotion]);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const resetFlow = () => {
    setActiveStage(0);
    setIsPlaying(true);
  };

  return (
    <div className="w-full space-y-8 font-sans">
      {/* ==================================================================== */}
      {/* 1. PIPELINE TELEMETRY CONTROL BAR                                    */}
      {/* ==================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#1c1917] text-white border border-neutral-800 shadow-md">
        {/* Left: Pipeline Mode & Live Pulse */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 font-mono text-[11px] text-neutral-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="tracking-wider uppercase font-semibold">PIPELINE ONLINE</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-400 font-mono">
            <span className="text-neutral-600">//</span>
            <span>MANIFOLD: 4-STAGE DETERMINISTIC</span>
            <span className="text-neutral-600">//</span>
            <span className="text-[#d95829]">GROUND-TRUTH: ACTIVE</span>
          </div>
        </div>

        {/* Right: Simulation Controls & Scenarios */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Scenario Selector */}
          <div className="flex items-center rounded-lg bg-neutral-900 p-0.5 border border-neutral-800 text-xs">
            <button
              type="button"
              onClick={() => {
                setScenario('verified');
                setActiveStage(0);
              }}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                scenario === 'verified'
                  ? 'bg-[#d95829] text-white shadow-xs'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Pass Route (Valid Query)
            </button>
            <button
              type="button"
              onClick={() => {
                setScenario('fallback');
                setActiveStage(0);
              }}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                scenario === 'fallback'
                  ? 'bg-neutral-800 text-white shadow-xs'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Fallback Route (Unknown Query)
            </button>
          </div>

          {/* Flow Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={togglePlay}
              className="p-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
              title={isPlaying ? 'Pause pipeline' : 'Play pipeline'}
              aria-label={isPlaying ? 'Pause pipeline' : 'Play pipeline'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={resetFlow}
              className="p-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
              title="Replay from start"
              aria-label="Replay from start"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. PIPELINE STAGE SELECTOR RAIL                                      */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {[
          { num: '01', label: 'Stage 1: Ingestion', sub: 'Docs & Embeddings' },
          { num: '02', label: 'Stage 2: Retrieval', sub: 'Screen & Grep' },
          { num: '03', label: 'Stage 3: Verification', sub: 'Line-by-Line Proof', isKey: true },
          { num: '04', label: 'Stage 4: Gateway', sub: scenario === 'verified' ? 'Verified Answer' : 'Fallback Shield' },
        ].map((step, idx) => {
          const isActive = activeStage === idx;
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => {
                setActiveStage(idx);
                setIsPlaying(false);
              }}
              className={`relative text-left p-3.5 rounded-xl border transition-all ${
                isActive
                  ? step.isKey
                    ? 'border-[#d95829] bg-[#d95829]/[0.06] shadow-xs'
                    : 'border-neutral-900 bg-neutral-50 shadow-xs'
                  : 'border-neutral-200/90 bg-white hover:border-neutral-300 hover:bg-neutral-50/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`font-mono text-xs font-semibold tracking-wider ${
                    isActive
                      ? step.isKey
                        ? 'text-[#d95829]'
                        : 'text-neutral-900'
                      : 'text-neutral-500'
                  }`}
                >
                  {step.label}
                </span>
                {isActive && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d95829] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#d95829]" />
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-600 truncate">{step.sub}</p>

              {/* Physical conduit bottom indicator */}
              {isActive && (
                <div
                  className={`absolute bottom-0 left-3 right-3 h-[2px] rounded-full ${
                    step.isKey ? 'bg-[#d95829]' : 'bg-neutral-900'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* 3. THE PIPELINE STRUCTURE (PHYSICAL CONDUIT & CHAMBERS)             */}
      {/* ==================================================================== */}
      <div className="relative rounded-2xl border border-neutral-200/90 bg-[#fafafa] p-5 sm:p-8 overflow-hidden">
        {/* Engineering Background Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #000 1px, transparent 1px), linear-gradient(to bottom, #000 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* ------------------------------------------------------------------ */}
        {/* CONTINUOUS PIPELINE CONDUIT MANIFOLD (DESKTOP)                     */}
        {/* ------------------------------------------------------------------ */}
        <div className="hidden lg:block relative mb-8">
          {/* Main Conduit Pipe */}
          <div className="relative h-7 w-full rounded-full bg-neutral-200 border border-neutral-300/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.08)] flex items-center px-3">
            {/* Inner Flow Channel with Liquid Traveling Beam */}
            <div className="relative h-2.5 w-full rounded-full bg-neutral-300/80 overflow-hidden">
              <div
                className="absolute inset-y-0 w-64 bg-gradient-to-r from-transparent via-[#d95829] to-transparent opacity-90 transition-all duration-700 ease-out"
                style={{
                  left: `${activeStage * 25}%`,
                }}
              />
            </div>

            {/* Pipe Couplings / Joint Flanges */}
            {[0, 1, 2, 3].map((pos) => {
              const passed = activeStage >= pos;
              return (
                <div
                  key={pos}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center transition-transform"
                  style={{ left: `${pos * 25 + 12.5}%` }}
                >
                  <div
                    className={`w-5 h-9 rounded-sm border transition-colors shadow-xs flex flex-col items-center justify-between py-1.5 ${
                      passed
                        ? 'bg-[#1c1917] border-neutral-800 text-[#d95829]'
                        : 'bg-neutral-100 border-neutral-300 text-neutral-400'
                    }`}
                  >
                    <span className="w-1 h-1 rounded-full bg-neutral-400" />
                    <span className="w-2 h-2 rounded-full bg-current transition-colors" />
                    <span className="w-1 h-1 rounded-full bg-neutral-400" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Conduit Direction Labels */}
          <div className="flex justify-around items-center pt-2.5 text-[10px] font-mono text-neutral-400 tracking-widest uppercase">
            <span>[ INTAKE FLANGE ]</span>
            <span>[ STAGE 1 ➔ 2 CONDUIT ]</span>
            <span>[ STAGE 2 ➔ 3 CONDUIT ]</span>
            <span>[ BIFURCATED GATE MANIFOLD ]</span>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* PIPELINE CHAMBERS 01, 02, 03                                       */}
        {/* ------------------------------------------------------------------ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
          {CHAMBERS.map((chamber, cIdx) => {
            const isCurrent = activeStage === cIdx;
            const isPast = activeStage > cIdx;
            const isAccent = chamber.badgeTone === 'accent';
            const payload = chamber.samplePayload[scenario];

            return (
              <div
                key={chamber.index}
                onClick={() => {
                  setActiveStage(cIdx);
                  setIsPlaying(false);
                }}
                className={`group relative rounded-xl border p-5 transition-all cursor-pointer flex flex-col justify-between ${
                  isCurrent
                    ? isAccent
                      ? 'bg-white border-[#d95829] shadow-[0_4px_24px_-4px_rgba(217,88,41,0.22)] ring-1 ring-[#d95829]/30'
                      : 'bg-white border-neutral-900 shadow-md ring-1 ring-neutral-900/10'
                    : isPast
                    ? 'bg-white border-neutral-300 shadow-2xs'
                    : 'bg-white/60 border-neutral-200/90 hover:bg-white hover:border-neutral-300'
                }`}
              >
                {/* Visual Pipe Inlets & Outlets on Chamber Borders (Desktop) */}
                <div
                  className={`hidden lg:block absolute -left-2 top-1/2 -translate-y-1/2 w-2 h-4 rounded-l-xs border-y border-l transition-colors ${
                    isPast || isCurrent ? 'bg-[#d95829] border-[#d95829]' : 'bg-neutral-300 border-neutral-400'
                  }`}
                  title="Pipeline Inlet"
                />
                <div
                  className={`hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 w-2 h-4 rounded-r-xs border-y border-r transition-colors ${
                    isPast ? 'bg-[#d95829] border-[#d95829]' : 'bg-neutral-300 border-neutral-400'
                  }`}
                  title="Pipeline Outlet"
                />

                {/* Chamber Station Header */}
                <div>
                  <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${
                          isCurrent
                            ? isAccent
                              ? 'bg-[#d95829] text-white'
                              : 'bg-neutral-900 text-white'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        {chamber.index}
                      </span>
                      <span className="font-mono text-[11px] tracking-wider text-neutral-500 uppercase">
                        {chamber.phase}
                      </span>
                    </div>

                    {/* Sensor LED Indicator */}
                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isCurrent
                            ? isAccent
                              ? 'bg-[#d95829] animate-pulse'
                              : 'bg-emerald-500 animate-pulse'
                            : isPast
                            ? 'bg-emerald-500'
                            : 'bg-neutral-300'
                        }`}
                      />
                      <span
                        className={
                          isCurrent
                            ? isAccent
                              ? 'text-[#d95829] font-medium'
                              : 'text-neutral-900 font-medium'
                            : 'text-neutral-500'
                        }
                      >
                        {isCurrent ? 'ACTIVE' : isPast ? 'VERIFIED' : 'READY'}
                      </span>
                    </div>
                  </div>

                  {/* Chamber Title & Functional Summary */}
                  <div className="space-y-1.5 mb-5">
                    <h3 className="text-base font-semibold text-neutral-900 leading-snug">
                      {chamber.title}
                    </h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      {chamber.summary}
                    </p>
                  </div>

                  {/* Internal Pipeline Micro-Nodes (Connected Along Internal Rail) */}
                  <div className="relative mb-6 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] font-mono tracking-wider text-neutral-400 uppercase">
                      <span>INTERNAL STATIONS</span>
                      <span>IN-PIPE FLOW ➔</span>
                    </div>

                    {/* Internal vertical rail line linking nodes */}
                    <div className="space-y-2 relative">
                      <div className="absolute left-[18px] top-3 bottom-3 w-[2px] bg-neutral-200 -z-0" />

                      {chamber.stations.map((st, stIdx) => {
                        const StIcon = st.Icon;
                        const isStationActive = isCurrent;
                        return (
                          <div
                            key={st.id}
                            className={`relative z-10 flex items-center gap-3 p-2 rounded-lg border text-xs transition-colors ${
                              isStationActive
                                ? isAccent
                                  ? 'bg-[#d95829]/[0.04] border-[#d95829]/30 text-neutral-900 shadow-2xs'
                                  : 'bg-neutral-50 border-neutral-200 text-neutral-900 shadow-2xs'
                                : 'bg-white/80 border-neutral-100 text-neutral-600'
                            }`}
                          >
                            <div
                              className={`p-1.5 rounded-md shrink-0 transition-colors ${
                                isStationActive
                                  ? isAccent
                                    ? 'bg-[#d95829] text-white shadow-xs'
                                    : 'bg-neutral-900 text-white shadow-xs'
                                  : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              <StIcon size={20} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="font-medium truncate text-neutral-900 flex items-center gap-1.5">
                                <span>{st.name}</span>
                              </div>
                              <div className="text-[11px] text-neutral-500 truncate">
                                {st.description}
                              </div>
                            </div>

                            <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600 shrink-0 font-medium">
                              {st.badge}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pipeline Telemetry Capsule */}
                <div
                  className={`rounded-lg p-3 font-mono text-[11px] border transition-colors mt-auto ${
                    isCurrent
                      ? isAccent
                        ? 'bg-[#d95829]/[0.05] border-[#d95829]/30 text-neutral-800'
                        : 'bg-neutral-100 border-neutral-200 text-neutral-800'
                      : 'bg-neutral-50 border-neutral-200/60 text-neutral-500'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 uppercase tracking-wider mb-1.5">
                    <span>CAPSULE TELEMETRY</span>
                    <span className="text-[#d95829] font-medium">{payload.tag}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="truncate">
                      <span className="text-neutral-400">IN: </span>
                      <span className="font-medium text-neutral-900">{payload.input}</span>
                    </div>
                    <div className="truncate">
                      <span className="text-neutral-400">OUT: </span>
                      <span className={isAccent ? 'text-[#d95829] font-medium' : 'text-neutral-900 font-medium'}>
                        {payload.output}
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-500 truncate pt-0.5">
                      {payload.detail}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* INTER-STAGE SPLIT MANIFOLD JUNCTION (STAGE 3 TO GATEWAY)           */}
        {/* ------------------------------------------------------------------ */}
        <div className="my-6 relative flex items-center justify-center">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-neutral-200" />
          <div className="relative z-10 flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-neutral-300 shadow-xs font-mono text-xs text-neutral-700">
            <span className="w-2 h-2 rounded-full bg-[#d95829] animate-ping" />
            <span className="font-semibold text-neutral-900">VERIFICATION MANIFOLD</span>
            <span className="text-neutral-400">➔</span>
            <span className="text-neutral-500">BIFURCATED QUALITY GATEWAY</span>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* STAGE 04: THE BIFURCATED QUALITY DELIVERY GATE (SPLIT MANIFOLD)   */}
        {/* Real dual-branch delivery gate with physical route representations  */}
        {/* ------------------------------------------------------------------ */}
        <div
          onClick={() => {
            setActiveStage(3);
            setIsPlaying(false);
          }}
          className={`relative rounded-xl border p-5 sm:p-7 transition-all cursor-pointer ${
            activeStage === 3
              ? 'bg-white border-neutral-900 shadow-md ring-1 ring-neutral-900/10'
              : 'bg-white/90 border-neutral-200/90 hover:border-neutral-300'
          }`}
        >
          {/* Gateway Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 pb-3 mb-5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-neutral-900 text-white">
                04
              </span>
              <span className="font-mono text-[11px] tracking-wider text-neutral-500 uppercase">
                STAGE // 04 · QUALITY GATEWAY
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="text-neutral-500">CONDITION:</span>
              <span className="px-2 py-0.5 rounded bg-neutral-100 font-semibold text-neutral-900 border border-neutral-200">
                SCORE ≥ 0.85 REQUIRED
              </span>
            </div>
          </div>

          {/* Dual Manifold Routes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* -------------------------------------------------------------- */}
            {/* ROUTE ALPHA: VERIFIED ANSWER (CONDUIT A)                       */}
            {/* -------------------------------------------------------------- */}
            <div
              className={`relative rounded-xl border p-4 sm:p-5 transition-all ${
                scenario === 'verified' && activeStage === 3
                  ? 'bg-emerald-500/[0.04] border-emerald-600/70 shadow-sm ring-1 ring-emerald-500/25'
                  : 'bg-neutral-50/60 border-neutral-200/80'
              }`}
            >
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-lg ${
                      scenario === 'verified'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    <IconVerified size={20} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-neutral-900">
                      Route Alpha: Verified Answer
                    </div>
                    <div className="text-[11px] text-neutral-500">
                      Score passes threshold (0.96 ≥ 0.85)
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                    scenario === 'verified'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  {scenario === 'verified' ? 'FLOWING' : 'IDLE'}
                </span>
              </div>

              {/* Verified Payload Card */}
              <div className="rounded-lg bg-white border border-neutral-200 p-3.5 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-800">Delivered to visitor:</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#fbebe3] text-[#b9461c] border border-[#d95829]/25">
                    refunds.md:3–5
                  </span>
                </div>
                <p className="text-xs text-neutral-700 leading-relaxed font-sans">
                  &ldquo;Refunds are processed within 14 days of purchase directly back to your
                  original payment method. Contact support with your invoice ID to initiate.&rdquo;
                </p>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 pt-1 border-t border-neutral-100">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Ground truth verified against real source lines</span>
                </div>
              </div>
            </div>

            {/* -------------------------------------------------------------- */}
            {/* ROUTE BETA: SHIELDED FALLBACK (CONDUIT B)                      */}
            {/* -------------------------------------------------------------- */}
            <div
              className={`relative rounded-xl border p-4 sm:p-5 transition-all ${
                scenario === 'fallback' && activeStage === 3
                  ? 'bg-amber-500/[0.04] border-amber-500/70 shadow-sm ring-1 ring-amber-500/25'
                  : 'bg-neutral-50/60 border-neutral-200/80'
              }`}
            >
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-lg ${
                      scenario === 'fallback'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    <IconFallback size={20} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-neutral-900">
                      Route Beta: Fallback Shield
                    </div>
                    <div className="text-[11px] text-neutral-500">
                      Score below threshold (0.12 &lt; 0.85)
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                    scenario === 'fallback'
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  {scenario === 'fallback' ? 'FLOWING' : 'IDLE'}
                </span>
              </div>

              {/* Fallback Payload Card */}
              <div className="rounded-lg bg-white border border-neutral-200 p-3.5 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-800">Delivered to visitor:</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono text-neutral-600 bg-neutral-100 border border-neutral-200">
                    Safe Fallback
                  </span>
                </div>
                <p className="text-xs text-neutral-700 leading-relaxed font-sans">
                  &ldquo;I don&apos;t have enough verified information in our documentation to answer
                  that accurately. Please email support@docket.dev for direct assistance.&rdquo;
                </p>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-600 pt-1 border-t border-neutral-100">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Zero hallucination · Query logged to Studio for review</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
