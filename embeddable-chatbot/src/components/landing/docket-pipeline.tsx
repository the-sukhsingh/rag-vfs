import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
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
// An elegant, continuous pipeline structure aligned with Docket's editorial
// design language: calm, neat, restrained, with a continuous conduit running
// through every station and forking into the verified answer or fallback.
// ============================================================================

interface Station {
  id: number;
  zone: number;
  name: string;
  sub: string;
  Icon: typeof IconUpload;
}

const STATIONS: Station[] = [
  // Zone 0: Your docs
  { id: 1, zone: 0, name: 'Upload docs', sub: 'Markdown, PDF, specs', Icon: IconUpload },
  { id: 2, zone: 0, name: 'Number every line', sub: 'Immutable AST offsets', Icon: IconLines },
  { id: 3, zone: 0, name: 'Store chunks', sub: 'Bounded vectors in DB', Icon: IconMemory },
  // Zone 1: The question
  { id: 4, zone: 1, name: 'Visitor asks', sub: 'Widget, SDK, or API', Icon: IconAsk },
  { id: 5, zone: 1, name: 'Screen question', sub: 'Triage & safety screen', Icon: IconScreen },
  { id: 6, zone: 1, name: 'Retrieve lines', sub: 'Vector match + grep', Icon: IconRetrieve },
  // Zone 2: The check (Docket engine core)
  { id: 7, zone: 2, name: 'Write cited answer', sub: 'Draft with line spans', Icon: IconCite },
  { id: 8, zone: 2, name: 'Check each citation', sub: 'Read back from real file', Icon: IconCheck },
  { id: 9, zone: 2, name: 'Score passes?', sub: 'Strict veracity threshold', Icon: IconScore },
];

const ZONES = [
  {
    idx: '01',
    name: 'Your docs',
    note: 'Uploaded, line-numbered, and stored in memory.',
    isKey: false,
  },
  {
    idx: '02',
    name: 'The question',
    note: 'Screened and matched to candidate lines with deep search.',
    isKey: false,
  },
  {
    idx: '03',
    name: 'The check',
    note: 'Each citation is read back from the real file before release.',
    isKey: true,
  },
  {
    idx: '04',
    name: 'The resolution',
    note: 'Only answers with verified proof reach the customer.',
    isKey: false,
  },
];

export function DocketPipeline() {
  const reduceMotion = useReducedMotion();
  const [activeStation, setActiveStation] = useState<number>(8); // 1..11
  const [activeZone, setActiveZone] = useState<number>(2); // 0..3
  const timerRef = useRef<number | null>(null);

  // Smooth continuous cycling across stations
  useEffect(() => {
    if (reduceMotion) {
      setActiveStation(10);
      setActiveZone(3);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setActiveStation((prev) => {
        const next = prev >= 11 ? 1 : prev + 1;
        if (next <= 3) setActiveZone(0);
        else if (next <= 6) setActiveZone(1);
        else if (next <= 9) setActiveZone(2);
        else setActiveZone(3);
        return next;
      });
    }, 2400);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [reduceMotion]);

  return (
    <div className="w-full font-sans select-none">
      {/* ------------------------------------------------------------------ */}
      {/* PIPELINE CONTAINER: Calm, restrained, soft warm well surface       */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative rounded-2xl border border-neutral-200/80 bg-[#fbfaf8] p-6 sm:p-8 lg:p-10 text-left overflow-hidden">
        {/* Header Telemetry Line */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/70 pb-5 mb-8">
          <div className="flex items-center gap-3">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d95829] opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#d95829]" />
            </span>
            <span className="font-mono text-xs font-semibold tracking-wider text-neutral-800 uppercase">
              Continuous Line-Verification Pipeline
            </span>
            <span className="hidden sm:inline text-neutral-300">|</span>
            <span className="hidden sm:inline font-mono text-[11px] text-neutral-500">
              One-way deterministic data flow
            </span>
          </div>

          <div className="flex items-center gap-2">
            {ZONES.map((zone, zIdx) => {
              const isCurrent = activeZone === zIdx;
              return (
                <button
                  key={zone.idx}
                  type="button"
                  onClick={() => {
                    setActiveZone(zIdx);
                    setActiveStation(zIdx === 0 ? 2 : zIdx === 1 ? 5 : zIdx === 2 ? 8 : 10);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors ${
                    isCurrent
                      ? zone.isKey
                        ? 'bg-[#fbebe3] text-[#b9461c] font-semibold border border-[#d95829]/30'
                        : 'bg-white text-neutral-900 font-semibold border border-neutral-200 shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <span className="text-neutral-400">{zone.idx}</span>
                  <span className="hidden md:inline">{zone.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ================================================================== */}
        {/* DESKTOP PIPELINE: Continuous unbroken conduit across 4 zones       */}
        {/* ================================================================== */}
        <div className="hidden lg:block relative">
          {/* 4 Pipeline Zone Column Backdrops */}
          <div className="grid grid-cols-12 gap-5 mb-6">
            {/* Zone 1: Your docs (Cols 1-3) */}
            <div className="col-span-3 rounded-xl border border-neutral-200/60 bg-white/60 p-4 transition-colors">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs font-semibold text-neutral-500">01</span>
                <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">Zone 1</span>
              </div>
              <div className="font-semibold text-sm text-neutral-900">{ZONES[0].name}</div>
              <div className="text-xs text-neutral-500 leading-relaxed mt-0.5">{ZONES[0].note}</div>
            </div>

            {/* Zone 2: The question (Cols 4-6) */}
            <div className="col-span-3 rounded-xl border border-neutral-200/60 bg-white/60 p-4 transition-colors">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs font-semibold text-neutral-500">02</span>
                <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">Zone 2</span>
              </div>
              <div className="font-semibold text-sm text-neutral-900">{ZONES[1].name}</div>
              <div className="text-xs text-neutral-500 leading-relaxed mt-0.5">{ZONES[1].note}</div>
            </div>

            {/* Zone 3: The check (Cols 7-9) - Terracotta key accent */}
            <div className="col-span-3 rounded-xl border border-[#d95829]/25 bg-[#fbebe3]/30 p-4 transition-colors">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs font-semibold text-[#b9461c]">03</span>
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-mono font-medium bg-[#d95829] text-white">
                  Core Engine
                </span>
              </div>
              <div className="font-semibold text-sm text-neutral-900">{ZONES[2].name}</div>
              <div className="text-xs text-neutral-600 leading-relaxed mt-0.5">{ZONES[2].note}</div>
            </div>

            {/* Zone 4: The resolution (Cols 10-12) */}
            <div className="col-span-3 rounded-xl border border-neutral-200/60 bg-white/60 p-4 transition-colors">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs font-semibold text-neutral-500">04</span>
                <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">Gateway</span>
              </div>
              <div className="font-semibold text-sm text-neutral-900">{ZONES[3].name}</div>
              <div className="text-xs text-neutral-500 leading-relaxed mt-0.5">{ZONES[3].note}</div>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* THE CONTINUOUS PIPELINE MANIFOLD (PHYSICAL PIPE + STATIONS)       */}
          {/* ---------------------------------------------------------------- */}
          <div className="relative pt-6 pb-4">
            {/* The SVG Pipe Conduit System */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ minHeight: '190px' }}
              viewBox="0 0 1000 180"
              fill="none"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="pipe-pulse" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#d95829" stopOpacity="0" />
                  <stop offset="50%" stopColor="#d95829" stopOpacity="1" />
                  <stop offset="100%" stopColor="#d95829" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* 1. Main Straight Pipeline Conduit (Left through Station 9) */}
              <line
                x1="20"
                y1="68"
                x2="735"
                y2="68"
                stroke="#e5e5e5"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <line
                x1="20"
                y1="68"
                x2="735"
                y2="68"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* 2. Bifurcated Y-Manifold Conduit (Splits out of Station 9) */}
              {/* Upper Branch: Into Verified Answer */}
              <path
                d="M 735 68 C 760 68, 770 36, 790 36 L 805 36"
                stroke="#e5e5e5"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M 735 68 C 760 68, 770 36, 790 36 L 805 36"
                stroke={activeStation >= 10 ? '#10b981' : '#ffffff'}
                strokeWidth="2"
                strokeLinecap="round"
                className="transition-colors duration-300"
              />

              {/* Lower Branch: Into Fallback Message */}
              <path
                d="M 735 68 C 760 68, 770 100, 790 100 L 805 100"
                stroke="#e5e5e5"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M 735 68 C 760 68, 770 100, 790 100 L 805 100"
                stroke={activeStation >= 11 ? '#a8a29e' : '#ffffff'}
                strokeWidth="2"
                strokeLinecap="round"
                className="transition-colors duration-300"
              />

              {/* Animated Terracotta Traveling Flow Pulse inside Pipe */}
              {!reduceMotion && (
                <line
                  x1="20"
                  y1="68"
                  x2="735"
                  y2="68"
                  stroke="#d95829"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="40 180"
                  className="transition-all"
                  style={{
                    animation: 'pipeline-stream 3s linear infinite',
                  }}
                />
              )}

              {/* Pipe Couplings / Joint Collars between Zones */}
              <rect x="238" y="61" width="6" height="14" rx="1.5" fill="#d4d4d4" stroke="#a3a3a3" strokeWidth="1" />
              <rect x="488" y="61" width="6" height="14" rx="1.5" fill="#d4d4d4" stroke="#a3a3a3" strokeWidth="1" />
              <rect x="732" y="61" width="6" height="14" rx="1.5" fill="#d95829" stroke="#b9461c" strokeWidth="1" />
            </svg>

            {/* Pipeline Stations (01 to 09) & Gate Outcomes (10 & 11) */}
            <div className="grid grid-cols-12 gap-5 relative z-10 items-start">
              {/* Zone 1: Stations 1, 2, 3 */}
              <div className="col-span-3 grid grid-cols-3 gap-2">
                {STATIONS.slice(0, 3).map((st) => {
                  const StIcon = st.Icon;
                  const isActive = activeStation === st.id;
                  const isPassed = activeStation > st.id;
                  return (
                    <div
                      key={st.id}
                      onClick={() => setActiveStation(st.id)}
                      className="flex flex-col items-center text-center group cursor-pointer"
                    >
                      {/* Station Hub mounted on pipe */}
                      <div
                        className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-[#1c1917] border-neutral-900 text-white shadow-xs scale-105'
                            : isPassed
                            ? 'bg-white border-neutral-300 text-neutral-800'
                            : 'bg-white border-neutral-200 text-neutral-500 group-hover:border-neutral-300'
                        }`}
                      >
                        <StIcon size={20} />
                      </div>
                      <span className="font-mono text-[10px] text-neutral-400 mt-2">.{st.id}</span>
                      <span className="text-[11px] font-medium text-neutral-900 leading-snug max-w-[76px] mt-0.5">
                        {st.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Zone 2: Stations 4, 5, 6 */}
              <div className="col-span-3 grid grid-cols-3 gap-2">
                {STATIONS.slice(3, 6).map((st) => {
                  const StIcon = st.Icon;
                  const isActive = activeStation === st.id;
                  const isPassed = activeStation > st.id;
                  return (
                    <div
                      key={st.id}
                      onClick={() => setActiveStation(st.id)}
                      className="flex flex-col items-center text-center group cursor-pointer"
                    >
                      <div
                        className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-[#1c1917] border-neutral-900 text-white shadow-xs scale-105'
                            : isPassed
                            ? 'bg-white border-neutral-300 text-neutral-800'
                            : 'bg-white border-neutral-200 text-neutral-500 group-hover:border-neutral-300'
                        }`}
                      >
                        <StIcon size={20} />
                      </div>
                      <span className="font-mono text-[10px] text-neutral-400 mt-2">.{st.id}</span>
                      <span className="text-[11px] font-medium text-neutral-900 leading-snug max-w-[76px] mt-0.5">
                        {st.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Zone 3: Stations 7, 8, 9 (The Check - Terracotta core) */}
              <div className="col-span-3 grid grid-cols-3 gap-2">
                {STATIONS.slice(6, 9).map((st) => {
                  const StIcon = st.Icon;
                  const isActive = activeStation === st.id;
                  const isPassed = activeStation > st.id;
                  return (
                    <div
                      key={st.id}
                      onClick={() => setActiveStation(st.id)}
                      className="flex flex-col items-center text-center group cursor-pointer"
                    >
                      <div
                        className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-[#d95829] border-[#d95829] text-white shadow-xs scale-105'
                            : isPassed
                            ? 'bg-[#fbebe3] border-[#d95829]/40 text-[#b9461c]'
                            : 'bg-white border-[#d95829]/30 text-neutral-700 group-hover:border-[#d95829]'
                        }`}
                      >
                        <StIcon size={20} />
                      </div>
                      <span className="font-mono text-[10px] text-[#b9461c] mt-2 font-medium">.{st.id}</span>
                      <span className="text-[11px] font-medium text-neutral-900 leading-snug max-w-[76px] mt-0.5">
                        {st.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Zone 4: The 2 Bifurcated Resolution Outcomes */}
              <div className="col-span-3 flex flex-col gap-3">
                {/* Upper Fork: Verified Answer */}
                <div
                  onClick={() => setActiveStation(10)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    activeStation === 10
                      ? 'bg-white border-emerald-500 shadow-2xs ring-1 ring-emerald-500/20'
                      : 'bg-white/80 border-neutral-200/80 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <IconVerified size={18} className="text-emerald-600 shrink-0" />
                    <span className="font-semibold text-xs text-neutral-900">Verified answer</span>
                    <span className="ml-auto font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-[#fbebe3] text-[#b9461c] border border-[#d95829]/20">
                      refunds.md:3–5
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-500 pl-6">
                    Read back & checked from real file
                  </div>
                </div>

                {/* Lower Fork: Fallback Message */}
                <div
                  onClick={() => setActiveStation(11)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    activeStation === 11
                      ? 'bg-white border-neutral-400 shadow-2xs'
                      : 'bg-white/60 border-neutral-200/60 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <IconFallback size={18} className="text-neutral-500 shrink-0" />
                    <span className="font-semibold text-xs text-neutral-800">Fallback message</span>
                  </div>
                  <div className="text-[11px] text-neutral-500 pl-6">
                    Written by you · Logged in Studio
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* MOBILE / TABLET VIEW: Continuous Vertical Pipeline Conduit         */}
        {/* ================================================================== */}
        <div className="block lg:hidden relative">
          <div className="space-y-6">
            {ZONES.map((zone, zIdx) => {
              const zoneStations = STATIONS.filter((s) => s.zone === zIdx);
              const isKey = zone.isKey;

              return (
                <div
                  key={zone.idx}
                  className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                    isKey
                      ? 'bg-[#fbebe3]/30 border-[#d95829]/30'
                      : 'bg-white border-neutral-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 border-b border-neutral-200/60 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${
                          isKey ? 'bg-[#d95829] text-white' : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        {zone.idx}
                      </span>
                      <span className="font-semibold text-sm text-neutral-900">{zone.name}</span>
                    </div>
                    <span className="text-[11px] font-mono text-neutral-400">
                      {isKey ? 'CRITICAL CHECK' : 'PIPELINE'}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-600 mb-4">{zone.note}</p>

                  {/* Stations in this zone */}
                  {zoneStations.length > 0 && (
                    <div className="space-y-2.5 relative pl-4 border-l-2 border-neutral-200 ml-3">
                      {zoneStations.map((st) => {
                        const StIcon = st.Icon;
                        const isActive = activeStation === st.id;
                        return (
                          <div
                            key={st.id}
                            onClick={() => setActiveStation(st.id)}
                            className={`flex items-center gap-3 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                              isActive
                                ? isKey
                                  ? 'bg-white border-[#d95829] text-neutral-900 shadow-2xs'
                                  : 'bg-white border-neutral-800 text-neutral-900 shadow-2xs'
                                : 'bg-white/70 border-neutral-100 text-neutral-600 hover:bg-white'
                            }`}
                          >
                            <div
                              className={`p-1.5 rounded-md shrink-0 ${
                                isActive
                                  ? isKey
                                    ? 'bg-[#d95829] text-white'
                                    : 'bg-neutral-900 text-white'
                                  : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              <StIcon size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-neutral-900">{st.name}</div>
                              <div className="text-[11px] text-neutral-500">{st.sub}</div>
                            </div>
                            <span className="font-mono text-[10px] text-neutral-400">.{st.id}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Gateway Outcomes in Zone 4 */}
                  {zIdx === 3 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                      <div className="p-3 rounded-lg border border-emerald-300 bg-white">
                        <div className="flex items-center gap-2 mb-1 text-xs font-semibold text-neutral-900">
                          <IconVerified size={18} className="text-emerald-600" />
                          <span>Verified answer</span>
                          <span className="font-mono text-[10px] bg-[#fbebe3] text-[#b9461c] px-1.5 py-0.2 rounded-full border border-[#d95829]/20">
                            refunds.md:3–5
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-500">Read back from real file</div>
                      </div>

                      <div className="p-3 rounded-lg border border-neutral-200 bg-white">
                        <div className="flex items-center gap-2 mb-1 text-xs font-semibold text-neutral-800">
                          <IconFallback size={18} className="text-neutral-500" />
                          <span>Fallback message</span>
                        </div>
                        <div className="text-[11px] text-neutral-500">Written by you · Logged</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Footnote / Provenance Line (Matches Docket Editorial Style)        */}
        {/* ------------------------------------------------------------------ */}
        <div className="mt-8 pt-4 border-t border-neutral-200/60 flex flex-wrap items-center justify-between text-xs text-neutral-500 font-sans gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-neutral-400">AST PARSER //</span>
            <span>Files are mounted line by line. Every statement is checked against the raw text.</span>
          </div>
          <div className="font-mono text-[11px] text-neutral-500">
            Latency &lt; 110ms · Zero-copy RAM
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pipeline-stream {
          from {
            stroke-dashoffset: 220;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}
