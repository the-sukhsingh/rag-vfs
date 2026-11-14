import React, { useState } from 'react';

// ============================================================================
// HAIRLINE ISOMETRIC PROJECTION ENGINE (BASED ON @lucasmarkes/hairline)
// Clean, minimal, zero slop:
// - Cam(45, 0.5, S) 2:1 isometric view
// - No badges, no intermediate status bars
// - Geometry directly illustrates the step text
// ============================================================================

function createCamera(azDeg = 45, k = 0.5, S = 1.6, cx = 200, cy = 140) {
  const az = (azDeg * Math.PI) / 180;
  const c = Math.cos(az);
  const s = Math.sin(az);
  return (x: number, y: number, z: number): [number, number] => [
    cx + (x * c - y * s) * S,
    cy + (x * s + y * c) * k * S - z * S,
  ];
}

function poly(pts: [number, number][]): string {
  if (pts.length === 0) return '';
  return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} ` +
    pts.slice(1).map(p => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
}

function openPath(pts: [number, number][]): string {
  if (pts.length === 0) return '';
  return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} ` +
    pts.slice(1).map(p => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

// ============================================================================
// FIGURE 1: IN-MEMORY POSIX PARTITION
// Direct depiction: Documentation sheets (spec, auth, api) mounting into an
// in-memory virtual partition tray. Clean, restrained, minimal.
// ============================================================================
function PartitionFigure() {
  const [hovered, setHovered] = useState(false);
  const P = createCamera(45, 0.5, 1.5, 200, 140);

  // Mount base chassis
  const BW = 110, BH = 90, BD = 8;
  const baseTop: [number, number][] = [
    P(-BW / 2, -BH / 2, 0),
    P(BW / 2, -BH / 2, 0),
    P(BW / 2, BH / 2, 0),
    P(-BW / 2, BH / 2, 0),
  ];
  const baseFront: [number, number][] = [
    P(-BW / 2, BH / 2, 0),
    P(BW / 2, BH / 2, 0),
    P(BW / 2, BH / 2, -BD),
    P(-BW / 2, BH / 2, -BD),
  ];
  const baseRight: [number, number][] = [
    P(BW / 2, -BH / 2, 0),
    P(BW / 2, BH / 2, 0),
    P(BW / 2, BH / 2, -BD),
    P(BW / 2, -BH / 2, -BD),
  ];

  // 3 Document Partition Slabs slotting into the mount
  const sheets = [
    { id: 0, x: -24, y: -20, z: 8, label: 'spec.md' },
    { id: 1, x: -10, y: -6, z: 16, label: 'auth.ts' },
    { id: 2, x: 4, y: 8, z: 24, label: 'api.json' },
  ];
  const SW = 56, SH = 44, SD = 4;

  return (
    <div
      className="w-full aspect-[400/260] flex items-center justify-center bg-[#fbfaf8] rounded-[24px] border border-neutral-200/60 overflow-hidden select-none cursor-pointer transition-colors"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <svg viewBox="0 0 400 260" className="w-full h-full">
        {/* Mount Base */}
        <path d={poly(baseFront)} fill="#e5e3dc" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={poly(baseRight)} fill="#d5d3cb" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={poly(baseTop)} fill="#f3f2ee" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />

        {/* Inset Mounting Channel */}
        <path
          d={poly([
            P(-BW / 2 + 8, -BH / 2 + 8, 0.4),
            P(BW / 2 - 8, -BH / 2 + 8, 0.4),
            P(BW / 2 - 8, BH / 2 - 8, 0.4),
            P(-BW / 2 + 8, BH / 2 - 8, 0.4),
          ])}
          fill="#eae8e2"
          stroke="#1c1917"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* 3 Document Sheets */}
        {sheets.map((s, idx) => {
          const isTop = idx === 2;
          const liftZ = isTop && hovered ? s.z + 14 : s.z;
          const isHighlighted = isTop && hovered;

          const top: [number, number][] = [
            P(s.x, s.y, liftZ + SD),
            P(s.x + SW, s.y, liftZ + SD),
            P(s.x + SW, s.y + SH, liftZ + SD),
            P(s.x, s.y + SH, liftZ + SD),
          ];
          const front: [number, number][] = [
            P(s.x, s.y + SH, liftZ + SD),
            P(s.x + SW, s.y + SH, liftZ + SD),
            P(s.x + SW, s.y + SH, liftZ),
            P(s.x, s.y + SH, liftZ),
          ];
          const right: [number, number][] = [
            P(s.x + SW, s.y, liftZ + SD),
            P(s.x + SW, s.y + SH, liftZ + SD),
            P(s.x + SW, s.y + SH, liftZ),
            P(s.x + SW, s.y, liftZ),
          ];

          // Ruled line marks on document sheet
          const line1 = openPath([
            P(s.x + 8, s.y + 12, liftZ + SD),
            P(s.x + SW - 10, s.y + 12, liftZ + SD),
          ]);
          const line2 = openPath([
            P(s.x + 8, s.y + 22, liftZ + SD),
            P(s.x + SW - 18, s.y + 22, liftZ + SD),
          ]);

          return (
            <g key={s.id} className="transition-all duration-300">
              {/* Drop projection guide when lifted */}
              {isHighlighted && (
                <path
                  d={openPath([
                    P(s.x + SW / 2, s.y + SH / 2, liftZ),
                    P(s.x + SW / 2, s.y + SH / 2, 0.5),
                  ])}
                  fill="none"
                  stroke="#d95829"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              )}

              {/* Sheet Walls */}
              <path d={poly(front)} fill={isHighlighted ? '#b84218' : '#e0ded6'} stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
              <path d={poly(right)} fill={isHighlighted ? '#993512' : '#cfccc4'} stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
              {/* Sheet Face */}
              <path
                d={poly(top)}
                fill={isHighlighted ? '#ffffff' : '#faf9f6'}
                stroke={isHighlighted ? '#d95829' : '#1c1917'}
                strokeWidth={isHighlighted ? '1.8' : '1.2'}
                strokeLinejoin="round"
              />
              {/* Ruled lines */}
              <path d={line1} fill="none" stroke={isHighlighted ? '#d95829' : '#a8a59c'} strokeWidth="1" />
              <path d={line2} fill="none" stroke={isHighlighted ? '#d95829' : '#c2bfb6'} strokeWidth="0.8" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ============================================================================
// FIGURE 2: LINE-LEVEL CALIPER SEARCH
// Direct depiction: An isometric document page with ruled source lines, with an
// authentic caliper bracket isolating exact lines 42–68. Minimal, surgical.
// ============================================================================
function InspectFigure() {
  const [activeRange, setActiveRange] = useState<'early' | 'mid' | 'late'>('mid');
  const P = createCamera(45, 0.5, 1.5, 200, 140);

  // Document Page
  const PW = 95, PH = 115, PD = 5;
  const docTop: [number, number][] = [
    P(-PW / 2, -PH / 2, 0),
    P(PW / 2, -PH / 2, 0),
    P(PW / 2, PH / 2, 0),
    P(-PW / 2, PH / 2, 0),
  ];
  const docFront: [number, number][] = [
    P(-PW / 2, PH / 2, 0),
    P(PW / 2, PH / 2, 0),
    P(PW / 2, PH / 2, -PD),
    P(-PW / 2, PH / 2, -PD),
  ];
  const docRight: [number, number][] = [
    P(PW / 2, -PH / 2, 0),
    P(PW / 2, PH / 2, 0),
    P(PW / 2, PH / 2, -PD),
    P(PW / 2, -PH / 2, -PD),
  ];

  // Ruled text lines
  const lines = [
    { id: 1, y: -40, w: 68 },
    { id: 2, y: -26, w: 54 },
    { id: 3, y: -12, w: 74, target: true },
    { id: 4, y: 2, w: 70, target: true },
    { id: 5, y: 16, w: 58 },
    { id: 6, y: 30, w: 64 },
    { id: 7, y: 44, w: 46 },
  ];

  // Caliper Y position based on activeRange
  const caliperY = activeRange === 'early' ? -26 : activeRange === 'mid' ? -5 : 23;

  return (
    <div
      className="w-full aspect-[400/260] flex items-center justify-center bg-[#fbfaf8] rounded-[24px] border border-neutral-200/60 overflow-hidden select-none cursor-pointer"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const relY = (e.clientY - rect.top) / rect.height;
        if (relY < 0.4) setActiveRange('early');
        else if (relY < 0.65) setActiveRange('mid');
        else setActiveRange('late');
      }}
    >
      <svg viewBox="0 0 400 260" className="w-full h-full">
        {/* Document Slab */}
        <path d={poly(docFront)} fill="#e2dfd7" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={poly(docRight)} fill="#d0cdc4" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={poly(docTop)} fill="#ffffff" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />

        {/* Ruled lines */}
        {lines.map((l) => {
          const startX = -PW / 2 + 12;
          const endX = startX + l.w;
          const p1 = P(startX, l.y, 0.4);
          const p2 = P(endX, l.y, 0.4);
          const isTarget = l.target;

          return (
            <g key={l.id}>
              {isTarget && (
                /* Subtle terracotta highlight ribbon across lines 42-68 */
                <path
                  d={poly([
                    P(startX - 2, l.y - 4, 0.2),
                    P(endX + 3, l.y - 4, 0.2),
                    P(endX + 3, l.y + 4, 0.2),
                    P(startX - 2, l.y + 4, 0.2),
                  ])}
                  fill="rgba(217,88,41,0.12)"
                />
              )}
              <path
                d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`}
                stroke={isTarget ? '#d95829' : '#c8c5bc'}
                strokeWidth={isTarget ? '1.8' : '1.1'}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Surgical Caliper Brackets Isolating Line Range */}
        <g className="transition-transform duration-200">
          {/* Left bracket */}
          <path
            d={openPath([
              P(-PW / 2 + 4, caliperY - 14, 8),
              P(-PW / 2 - 6, caliperY - 14, 8),
              P(-PW / 2 - 6, caliperY + 14, 8),
              P(-PW / 2 + 4, caliperY + 14, 8),
            ])}
            fill="none"
            stroke="#d95829"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Right bracket */}
          <path
            d={openPath([
              P(PW / 2 - 4, caliperY - 14, 8),
              P(PW / 2 + 6, caliperY - 14, 8),
              P(PW / 2 + 6, caliperY + 14, 8),
              P(PW / 2 - 4, caliperY + 14, 8),
            ])}
            fill="none"
            stroke="#d95829"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Caliper alignment guide */}
          <path
            d={openPath([
              P(-PW / 2 - 6, caliperY, 8),
              P(PW / 2 + 6, caliperY, 8),
            ])}
            fill="none"
            stroke="#d95829"
            strokeWidth="0.8"
            strokeDasharray="2 3"
            opacity="0.6"
          />
        </g>
      </svg>
    </div>
  );
}

// ============================================================================
// FIGURE 3: AUDITED CLIENT ASSERTION
// Direct depiction: Embeddable chat widget card with an attached, verified
// citation pill locking into the answer. Pure, clean geometry.
// ============================================================================
function DeliverFigure() {
  const [elevated, setElevated] = useState(false);
  const P = createCamera(45, 0.5, 1.5, 200, 140);

  // Widget Base Frame
  const WW = 100, WH = 80, WD = 6;
  const widgetTop: [number, number][] = [
    P(-WW / 2, -WH / 2, 0),
    P(WW / 2, -WH / 2, 0),
    P(WW / 2, WH / 2, 0),
    P(-WW / 2, WH / 2, 0),
  ];
  const widgetFront: [number, number][] = [
    P(-WW / 2, WH / 2, 0),
    P(WW / 2, WH / 2, 0),
    P(WW / 2, WH / 2, -WD),
    P(-WW / 2, WH / 2, -WD),
  ];
  const widgetRight: [number, number][] = [
    P(WW / 2, -WH / 2, 0),
    P(WW / 2, WH / 2, 0),
    P(WW / 2, WH / 2, -WD),
    P(WW / 2, -WH / 2, -WD),
  ];

  // Chat message bubble resting on widget
  const bubbleTop: [number, number][] = [
    P(-38, -25, 8),
    P(38, -25, 8),
    P(38, 12, 8),
    P(-38, 12, 8),
  ];

  // Verified Citation Capsule (lifts on hover)
  const zLift = elevated ? 22 : 12;
  const tagTop: [number, number][] = [
    P(-24, 0, zLift + 4),
    P(32, 0, zLift + 4),
    P(32, 28, zLift + 4),
    P(-24, 28, zLift + 4),
  ];
  const tagFront: [number, number][] = [
    P(-24, 28, zLift + 4),
    P(32, 28, zLift + 4),
    P(32, 28, zLift),
    P(-24, 28, zLift),
  ];
  const tagRight: [number, number][] = [
    P(32, 0, zLift + 4),
    P(32, 28, zLift + 4),
    P(32, 28, zLift),
    P(32, 0, zLift),
  ];

  return (
    <div
      className="w-full aspect-[400/260] flex items-center justify-center bg-[#fbfaf8] rounded-[24px] border border-neutral-200/60 overflow-hidden select-none cursor-pointer"
      onMouseEnter={() => setElevated(true)}
      onMouseLeave={() => setElevated(false)}
    >
      <svg viewBox="0 0 400 260" className="w-full h-full">
        {/* Widget Dock Chassis */}
        <path d={poly(widgetFront)} fill="#e2dfd7" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={poly(widgetRight)} fill="#d0cdc4" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={poly(widgetTop)} fill="#f3f2ee" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />

        {/* Window Chrome Header line */}
        <path
          d={openPath([
            P(-WW / 2 + 6, -WH / 2 + 14, 0.4),
            P(WW / 2 - 6, -WH / 2 + 14, 0.4),
          ])}
          fill="none"
          stroke="#d2cfc7"
          strokeWidth="1"
        />

        {/* Chat message slab */}
        <path d={poly(bubbleTop)} fill="#ffffff" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
        
        {/* Message lines inside chat bubble */}
        <path
          d={openPath([
            P(-30, -16, 8.4),
            P(24, -16, 8.4),
          ])}
          fill="none"
          stroke="#1c1917"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d={openPath([
            P(-30, -6, 8.4),
            P(16, -6, 8.4),
          ])}
          fill="none"
          stroke="#9e9b92"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Verified Citation Capsule Docking into Response */}
        <g className="transition-all duration-300">
          {/* Guide when lifted */}
          {elevated && (
            <path
              d={openPath([
                P(4, 14, zLift),
                P(4, 14, 8.5),
              ])}
              fill="none"
              stroke="#d95829"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          )}

          <path d={poly(tagFront)} fill="#b84218" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={poly(tagRight)} fill="#993512" stroke="#1c1917" strokeWidth="1.2" strokeLinejoin="round" />
          <path
            d={poly(tagTop)}
            fill="#ffffff"
            stroke="#d95829"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Checkmark glyph on citation capsule */}
          <path
            d={openPath([
              P(-4, 14, zLift + 4.5),
              P(2, 20, zLift + 4.5),
              P(14, 8, zLift + 4.5),
            ])}
            fill="none"
            stroke="#d95829"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

// ============================================================================
// MAIN WORKFLOW SECTION
// Clean, minimal, zero badges, zero intermediate bars, pure Hallmark typography
// ============================================================================
export function DocketWorkflowSection() {
  return (
    <section id="workflow" className="w-full bg-white px-4 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-neutral-200/60">
      <div className="max-w-6xl mx-auto space-y-12 sm:space-y-16">
        
        {/* Section Header */}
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

        {/* 3 Steps: Clean illustration directly transitioning to text */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* STEP 1: MOUNT */}
          <div className="space-y-4 text-left">
            <PartitionFigure />

            <div className="space-y-1.5 pt-1 text-left">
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

          {/* STEP 2: INSPECT */}
          <div className="space-y-4 text-left">
            <InspectFigure />

            <div className="space-y-1.5 pt-1 text-left">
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

          {/* STEP 3: DELIVER */}
          <div className="space-y-4 text-left">
            <DeliverFigure />

            <div className="space-y-1.5 pt-1 text-left">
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
