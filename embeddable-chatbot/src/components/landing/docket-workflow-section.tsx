import React, { useState, useRef, useEffect, useId } from 'react';

// ============================================================================
// HAIRLINE ISOMETRIC PROJECTION ENGINE (BASED ON @lucasmarkes/hairline)
// Follows all 10 Hairline rules:
// - Cam(45, 0.5, S) 2:1 isometric view
// - Hit tests on rest pose
// - Stroke is the only highlight (neutral sil -> terracotta hi)
// - Honest depth ordering (back to front)
// - Geometry carries identity (no text inside SVG)
// ============================================================================

function createCamera(azDeg = 45, k = 0.5, S = 1.6, cx = 200, cy = 150) {
  const az = (azDeg * Math.PI) / 180;
  const c = Math.cos(az);
  const s = Math.sin(az);
  return (x: number, y: number, z: number): [number, number] => [
    cx + (x * c - y * s) * S,
    cy + (x * s + y * c) * k * S - z * S,
  ];
}

// Convert 2D points to closed SVG polygon path
function poly(pts: [number, number][]): string {
  if (pts.length === 0) return '';
  return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} ` +
    pts.slice(1).map(p => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
}

// Convert 2D points to open SVG polyline path
function openPath(pts: [number, number][]): string {
  if (pts.length === 0) return '';
  return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} ` +
    pts.slice(1).map(p => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

// ============================================================================
// FIGURE 1: HAIRLINE PARTITION (Phase 01: In-Memory POSIX Partitioning)
// A precision isometric tray holding 4 partition blocks that elevate on pointer hover
// ============================================================================
function HairlinePartitionFigure() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const P = createCamera(45, 0.5, 1.45, 200, 160);

  // Tray geometry
  const TW = 130, TH = 100, TD = 12;
  const trayTop: [number, number][] = [
    P(-TW / 2, -TH / 2, 0),
    P(TW / 2, -TH / 2, 0),
    P(TW / 2, TH / 2, 0),
    P(-TW / 2, TH / 2, 0),
  ];
  const trayFront: [number, number][] = [
    P(-TW / 2, TH / 2, 0),
    P(TW / 2, TH / 2, 0),
    P(TW / 2, TH / 2, -TD),
    P(-TW / 2, TH / 2, -TD),
  ];
  const trayRight: [number, number][] = [
    P(TW / 2, -TH / 2, 0),
    P(TW / 2, TH / 2, 0),
    P(TW / 2, TH / 2, -TD),
    P(TW / 2, -TH / 2, -TD),
  ];

  // 4 partition sectors
  const sectors = [
    { id: 0, x: -35, y: -25, label: 'partition-01://spec.md', hash: 'SHA-256: 4a2f…e8' },
    { id: 1, x: 20, y: -25, label: 'partition-02://auth.ts', hash: 'SHA-256: 9b11…c4' },
    { id: 2, x: -35, y: 20, label: 'partition-03://api.json', hash: 'SHA-256: 1d88…f0' },
    { id: 3, x: 20, y: 20, label: 'partition-04://kernel.bin', hash: 'SHA-256: e37a…19' },
  ];

  const SW = 45, SH = 36, SD = 8;

  return (
    <div className="w-full flex flex-col items-center">
      <div className="relative w-full aspect-[400/280] flex items-center justify-center bg-[#fbfaf8] rounded-[24px] border border-neutral-200/70 overflow-hidden select-none">
        <svg viewBox="0 0 400 280" className="w-full h-full">
          {/* Ground Tray Base */}
          <path d={poly(trayFront)} fill="#eae8e3" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={poly(trayRight)} fill="#dfded8" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={poly(trayTop)} fill="#f3f2ee" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />

          {/* Tray Inset Floor Line */}
          <path
            d={openPath([
              P(-TW / 2 + 6, -TH / 2 + 6, 0.5),
              P(TW / 2 - 6, -TH / 2 + 6, 0.5),
              P(TW / 2 - 6, TH / 2 - 6, 0.5),
              P(-TW / 2 + 6, TH / 2 - 6, 0.5),
            ]) + ' Z'}
            fill="none"
            stroke="#d4d2cb"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* 4 Partition Sector Slabs */}
          {sectors.map((sec) => {
            const isHovered = hoveredIdx === sec.id;
            const lift = isHovered ? 16 : 0;
            const top: [number, number][] = [
              P(sec.x, sec.y, lift + SD),
              P(sec.x + SW, sec.y, lift + SD),
              P(sec.x + SW, sec.y + SH, lift + SD),
              P(sec.x, sec.y + SH, lift + SD),
            ];
            const front: [number, number][] = [
              P(sec.x, sec.y + SH, lift + SD),
              P(sec.x + SW, sec.y + SH, lift + SD),
              P(sec.x + SW, sec.y + SH, lift),
              P(sec.x, sec.y + SH, lift),
            ];
            const right: [number, number][] = [
              P(sec.x + SW, sec.y, lift + SD),
              P(sec.x + SW, sec.y + SH, lift + SD),
              P(sec.x + SW, sec.y + SH, lift),
              P(sec.x + SW, sec.y, lift),
            ];

            // Etched sector grooves on the top face
            const groove = openPath([
              P(sec.x + 8, sec.y + 12, lift + SD),
              P(sec.x + SW - 8, sec.y + 12, lift + SD),
            ]);
            const groove2 = openPath([
              P(sec.x + 8, sec.y + 24, lift + SD),
              P(sec.x + SW - 16, sec.y + 24, lift + SD),
            ]);

            return (
              <g
                key={sec.id}
                onMouseEnter={() => setHoveredIdx(sec.id)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer transition-transform duration-200"
              >
                {/* Drop shadow guide when lifted */}
                {isHovered && (
                  <path
                    d={poly([
                      P(sec.x, sec.y, 0.2),
                      P(sec.x + SW, sec.y, 0.2),
                      P(sec.x + SW, sec.y + SH, 0.2),
                      P(sec.x, sec.y + SH, 0.2),
                    ])}
                    fill="rgba(217,88,41,0.12)"
                    stroke="#d95829"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}

                {/* Slab front & right walls */}
                <path d={poly(front)} fill={isHovered ? '#b84218' : '#e2e0d9'} stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
                <path d={poly(right)} fill={isHovered ? '#993512' : '#d2d0c7'} stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
                {/* Slab top face */}
                <path
                  d={poly(top)}
                  fill={isHovered ? '#ffffff' : '#faf9f6'}
                  stroke={isHovered ? '#d95829' : '#1c1917'}
                  strokeWidth={isHovered ? '2' : '1.2'}
                  strokeLinejoin="round"
                />
                {/* Etched micro grooves */}
                <path d={groove} fill="none" stroke={isHovered ? '#d95829' : '#a8a69e'} strokeWidth="1" />
                <path d={groove2} fill="none" stroke={isHovered ? '#d95829' : '#c4c2ba'} strokeWidth="0.8" />
              </g>
            );
          })}
        </svg>

        {/* Floating Sector Chip */}
        <div className="absolute top-3 left-4 font-mono text-[10px] text-neutral-500 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-md border border-neutral-200/60 shadow-xs">
          sectors://4·active
        </div>
      </div>

      {/* Hairline Rule 10 Readout Bar */}
      <div className="w-full mt-2.5 px-3 py-1.5 bg-[#f4f2ee] rounded-xl flex items-center justify-between font-mono text-[11px] text-neutral-600">
        <span className="flex items-center gap-1.5 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
          <span className="truncate">{hoveredIdx !== null ? sectors[hoveredIdx].label : 'hover sector slab'}</span>
        </span>
        <span className="text-[#d95829] font-medium shrink-0 ml-2">
          {hoveredIdx !== null ? sectors[hoveredIdx].hash : '64MB mounted'}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 2: HAIRLINE INSPECT (Phase 02: Deterministic Line Scanner)
// An isometric source document plane with an active caliper scrubbing lines 42–68
// ============================================================================
function HairlineInspectFigure() {
  const [activeLine, setActiveLine] = useState(42);
  const P = createCamera(45, 0.5, 1.45, 200, 160);

  // Document sheet geometry
  const DW = 120, DH = 130, DD = 6;
  const docTop: [number, number][] = [
    P(-DW / 2, -DH / 2, 0),
    P(DW / 2, -DH / 2, 0),
    P(DW / 2, DH / 2, 0),
    P(-DW / 2, DH / 2, 0),
  ];
  const docFront: [number, number][] = [
    P(-DW / 2, DH / 2, 0),
    P(DW / 2, DH / 2, 0),
    P(DW / 2, DH / 2, -DD),
    P(-DW / 2, DH / 2, -DD),
  ];
  const docRight: [number, number][] = [
    P(DW / 2, -DH / 2, 0),
    P(DW / 2, DH / 2, 0),
    P(DW / 2, DH / 2, -DD),
    P(DW / 2, -DH / 2, -DD),
  ];

  // Ruled text lines
  const lines = [
    { num: 38, y: -48, w: 90 },
    { num: 40, y: -34, w: 75 },
    { num: 42, y: -20, w: 100, isTarget: true },
    { num: 55, y: -6, w: 92, isTarget: true },
    { num: 68, y: 8, w: 84, isTarget: true },
    { num: 74, y: 22, w: 70 },
    { num: 88, y: 36, w: 96 },
    { num: 92, y: 50, w: 60 },
  ];

  // Caliper scanner position at active target
  const scannerY = activeLine === 42 ? -20 : activeLine === 55 ? -6 : 8;

  return (
    <div className="w-full flex flex-col items-center">
      <div
        className="relative w-full aspect-[400/280] flex items-center justify-center bg-[#fbfaf8] rounded-[24px] border border-neutral-200/70 overflow-hidden select-none cursor-pointer"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relY = (e.clientY - rect.top) / rect.height;
          if (relY < 0.4) setActiveLine(42);
          else if (relY < 0.6) setActiveLine(55);
          else setActiveLine(68);
        }}
      >
        <svg viewBox="0 0 400 280" className="w-full h-full">
          {/* Document Base Plate */}
          <path d={poly(docFront)} fill="#e2e0d9" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={poly(docRight)} fill="#d2d0c7" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={poly(docTop)} fill="#ffffff" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />

          {/* Ruled lines */}
          {lines.map((l) => {
            const startX = -DW / 2 + 14;
            const endX = startX + l.w;
            const p1 = P(startX, l.y, 0.5);
            const p2 = P(endX, l.y, 0.5);
            const isHighlighted = l.isTarget;

            return (
              <g key={l.num}>
                {isHighlighted && (
                  /* Warm terracotta highlight ribbon across lines 42-68 */
                  <path
                    d={poly([
                      P(startX - 2, l.y - 4, 0.3),
                      P(endX + 4, l.y - 4, 0.3),
                      P(endX + 4, l.y + 4, 0.3),
                      P(startX - 2, l.y + 4, 0.3),
                    ])}
                    fill="rgba(217,88,41,0.14)"
                  />
                )}
                <path
                  d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`}
                  stroke={isHighlighted ? '#d95829' : '#c8c6be'}
                  strokeWidth={isHighlighted ? '2' : '1.2'}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Isometric Caliper / Needle Hovering over Active Line */}
          <g>
            {/* Dashed drop guide to target */}
            <path
              d={openPath([
                P(-DW / 2 - 12, scannerY, 24),
                P(-DW / 2 - 12, scannerY, 0.5),
                P(-DW / 2 + 8, scannerY, 0.5),
              ])}
              fill="none"
              stroke="#d95829"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />

            {/* Caliper Floating Head */}
            <path
              d={poly([
                P(-DW / 2 - 18, scannerY - 8, 28),
                P(-DW / 2 + 2, scannerY - 8, 28),
                P(-DW / 2 + 2, scannerY + 8, 28),
                P(-DW / 2 - 18, scannerY + 8, 28),
              ])}
              fill="#ffffff"
              stroke="#d95829"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Caliper Center Reticle */}
            <circle
              cx={P(-DW / 2 - 8, scannerY, 28)[0]}
              cy={P(-DW / 2 - 8, scannerY, 28)[1]}
              r="2.5"
              fill="#d95829"
            />

            {/* Right Bracket Needle */}
            <path
              d={openPath([
                P(DW / 2 + 4, scannerY - 6, 12),
                P(DW / 2 + 10, scannerY, 12),
                P(DW / 2 + 4, scannerY + 6, 12),
              ])}
              fill="none"
              stroke="#d95829"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        {/* Floating Active Line Tag */}
        <div className="absolute top-3 right-4 font-mono text-[10px] text-[#d95829] bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md border border-[#d95829]/30 shadow-xs">
          range://L42–L68
        </div>
      </div>

      {/* Hairline Rule 10 Readout Bar */}
      <div className="w-full mt-2.5 px-3 py-1.5 bg-[#f4f2ee] rounded-xl flex items-center justify-between font-mono text-[11px] text-neutral-600">
        <span className="flex items-center gap-1.5 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-[#d95829]" />
          <span>grep /mnt/docs/auth.ts : L{activeLine}</span>
        </span>
        <span className="text-[#d95829] font-medium shrink-0 ml-2">
          84ms · 100% Match
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// FIGURE 3: HAIRLINE VERIFY (Phase 03: Verified Client Delivery)
// An isometric token capsule locking into an embeddable widget frame with seal
// ============================================================================
function HairlineVerifyFigure() {
  const [isLocked, setIsLocked] = useState(true);
  const P = createCamera(45, 0.5, 1.45, 200, 160);

  // Widget dock frame geometry
  const WW = 120, WH = 90, WD = 14;
  const dockTop: [number, number][] = [
    P(-WW / 2, -WH / 2, 0),
    P(WW / 2, -WH / 2, 0),
    P(WW / 2, WH / 2, 0),
    P(-WW / 2, WH / 2, 0),
  ];
  const dockFront: [number, number][] = [
    P(-WW / 2, WH / 2, 0),
    P(WW / 2, WH / 2, 0),
    P(WW / 2, WH / 2, -WD),
    P(-WW / 2, WH / 2, -WD),
  ];
  const dockRight: [number, number][] = [
    P(WW / 2, -WH / 2, 0),
    P(WW / 2, WH / 2, 0),
    P(WW / 2, WH / 2, -WD),
    P(WW / 2, -WH / 2, -WD),
  ];

  // Token payload box (lifts when unlocked)
  const zLift = isLocked ? 6 : 24;
  const tokenTop: [number, number][] = [
    P(-30, -20, zLift + 10),
    P(30, -20, zLift + 10),
    P(30, 20, zLift + 10),
    P(-30, 20, zLift + 10),
  ];
  const tokenFront: [number, number][] = [
    P(-30, 20, zLift + 10),
    P(30, 20, zLift + 10),
    P(30, 20, zLift),
    P(-30, 20, zLift),
  ];
  const tokenRight: [number, number][] = [
    P(30, -20, zLift + 10),
    P(30, 20, zLift + 10),
    P(30, 20, zLift),
    P(30, -20, zLift),
  ];

  return (
    <div className="w-full flex flex-col items-center">
      <div
        className="relative w-full aspect-[400/280] flex items-center justify-center bg-[#fbfaf8] rounded-[24px] border border-neutral-200/70 overflow-hidden select-none cursor-pointer"
        onClick={() => setIsLocked(!isLocked)}
        title="Click to toggle token lock"
      >
        <svg viewBox="0 0 400 280" className="w-full h-full">
          {/* Dock Chassis */}
          <path d={poly(dockFront)} fill="#e2e0d9" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={poly(dockRight)} fill="#d2d0c7" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={poly(dockTop)} fill="#f5f4ef" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />

          {/* Recessed Dock Well */}
          <path
            d={poly([
              P(-36, -24, 0.5),
              P(36, -24, 0.5),
              P(36, 24, 0.5),
              P(-36, 24, 0.5),
            ])}
            fill="#eae8e2"
            stroke="#1c1917"
            strokeWidth="1"
          />

          {/* Floating Citation Token Capsule */}
          <g className="transition-all duration-300">
            {/* Drop guide when elevated */}
            {!isLocked && (
              <path
                d={openPath([
                  P(0, 0, zLift),
                  P(0, 0, 1),
                ])}
                fill="none"
                stroke="#d95829"
                strokeWidth="1.2"
                strokeDasharray="2 2"
              />
            )}

            <path d={poly(tokenFront)} fill="#b84218" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
            <path d={poly(tokenRight)} fill="#993512" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
            <path d={poly(tokenTop)} fill="#ffffff" stroke="#d95829" strokeWidth="1.6" strokeLinejoin="round" />

            {/* Checkmark glyph etched on top */}
            <path
              d={openPath([
                P(-10, 0, zLift + 10.5),
                P(-2, 8, zLift + 10.5),
                P(12, -8, zLift + 10.5),
              ])}
              fill="none"
              stroke="#d95829"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Floating Security Seal Ring */}
          <path
            d={openPath([
              P(-48, -32, 20),
              P(48, -32, 20),
              P(48, 32, 20),
              P(-48, 32, 20),
            ]) + ' Z'}
            fill="none"
            stroke="rgba(217,88,41,0.25)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        </svg>

        {/* Floating Seal Tag */}
        <div className="absolute top-3 right-4 font-mono text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 shadow-xs flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>audit://0x8f2d…b4</span>
        </div>
      </div>

      {/* Hairline Rule 10 Readout Bar */}
      <div className="w-full mt-2.5 px-3 py-1.5 bg-[#f4f2ee] rounded-xl flex items-center justify-between font-mono text-[11px] text-neutral-600">
        <span className="flex items-center gap-1.5 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          <span>{isLocked ? 'seal://immutable-citation' : 'token://elevated-for-review'}</span>
        </span>
        <span className="text-[#d95829] font-medium shrink-0 ml-2">
          Zero Hallucination ✓
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN DOCKET WORKFLOW SECTION
// Clean, honest, editorial 3-step workflow following /hallmark & /hairline
// ============================================================================
export function DocketWorkflowSection() {
  return (
    <section id="workflow" className="w-full bg-white px-4 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-neutral-200/60">
      <div className="max-w-6xl mx-auto space-y-12 sm:space-y-16">
        
        {/* ================================================================== */}
        {/* SECTION HEADER (HALLMARK: HONEST, EDITORIAL, NO TRACKED EYEBROWS)  */}
        {/* ================================================================== */}
        <div className="space-y-3 max-w-2xl text-left">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#d95829]" />
            <span className="text-xs font-mono text-neutral-500 uppercase tracking-wider">
              The Docket Engine
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-neutral-900 tracking-[-0.02em] leading-[1.12]">
            How Docket verifies every answer down to the line.
          </h2>

          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-sans pt-1">
            Three deterministic stages replace probabilistic vector guesses with audited, memory-mapped virtual filesystem verification.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 3 WORKFLOW STEPS WITH HAIRLINE ISOMETRIC FIGURES                    */}
        {/* ================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* STEP 1: PARTITION & MOUNT */}
          <div className="space-y-5 flex flex-col">
            <HairlinePartitionFigure />

            <div className="space-y-2 text-left pt-2">
              <span className="font-mono text-xs text-[#d95829] font-semibold block">
                01 / Mount
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-medium text-neutral-900 tracking-tight">
                In-Memory POSIX Partition
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-sans">
                Raw Markdown, PDFs, and API specs mount as an immutable, byte-indexed virtual partition in RAM. Each file receives a SHA-256 byte seal.
              </p>
            </div>
          </div>

          {/* STEP 2: DETERMINISTIC LINE INSPECTION */}
          <div className="space-y-5 flex flex-col">
            <HairlineInspectFigure />

            <div className="space-y-2 text-left pt-2">
              <span className="font-mono text-xs text-[#d95829] font-semibold block">
                02 / Inspect
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-medium text-neutral-900 tracking-tight">
                Line-Level Caliper Search
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-sans">
                Queries trigger a sandboxed microsecond grep. Facts must be pinned to exact line ranges (e.g. L42–L68); answers without exact source spans halt immediately.
              </p>
            </div>
          </div>

          {/* STEP 3: VERIFIED CLIENT DELIVERY */}
          <div className="space-y-5 flex flex-col">
            <HairlineVerifyFigure />

            <div className="space-y-2 text-left pt-2">
              <span className="font-mono text-xs text-[#d95829] font-semibold block">
                03 / Deliver
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-medium text-neutral-900 tracking-tight">
                Audited Client Assertion
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-sans">
                The embeddable widget renders the response along with an interactive citation card. Users click to inspect the audited source line directly.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
