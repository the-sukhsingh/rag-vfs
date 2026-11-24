import type { ReactNode } from 'react';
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
// Docket verification pipeline. One SVG coordinate space (no DOM measuring), so
// wires always meet the cards. Styling follows the rest of the homepage: white
// surface, hairline neutral borders, terracotta (#d95829) only on the verifier.
// ============================================================================

const W = 164;
const H = 60;
const NEUTRAL = '#d4d4d8';
const TERRACOTTA = '#d95829';
const EMERALD = '#10b981';

type Tone = 'neutral' | 'accent' | 'success';

const TONES: Record<Tone, { fill: string; stroke: string; tile: string; icon: string; sub: string }> = {
  neutral: { fill: '#ffffff', stroke: '#e5e5e5', tile: '#f5f5f4', icon: 'text-neutral-600', sub: 'fill-neutral-400' },
  accent: { fill: '#fdf6f0', stroke: TERRACOTTA, tile: TERRACOTTA, icon: 'text-white', sub: 'fill-[#b9461c]' },
  success: { fill: '#ffffff', stroke: '#6ee7b7', tile: '#ecfdf5', icon: 'text-emerald-600', sub: 'fill-[#b9461c]' },
};

function Node({
  x,
  y,
  title,
  sub,
  icon,
  tone = 'neutral',
}: {
  x: number;
  y: number;
  title: string;
  sub: string;
  icon: ReactNode;
  tone?: Tone;
}) {
  const t = TONES[tone];
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width={W} height={H} rx="14" fill={t.fill} stroke={t.stroke} strokeWidth="1" />
      <rect x="12" y="12" width="36" height="36" rx="9" fill={t.tile} />
      <g transform="translate(20, 20)" className={t.icon}>
        {icon}
      </g>
      <text x="60" y="28" className="font-sans font-medium text-[13px] fill-neutral-900">
        {title}
      </text>
      <text x="60" y="44" className={`font-mono text-[10.5px] ${t.sub}`}>
        {sub}
      </text>
    </g>
  );
}

function Wire({ d, color = NEUTRAL, dashed = false }: { d: string; color?: string; dashed?: boolean }) {
  return (
    <path
      d={d}
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeDasharray={dashed ? '4 5' : undefined}
    />
  );
}

// Small end caps where a wire meets a card edge.
function Port({ x, y, color = NEUTRAL }: { x: number; y: number; color?: string }) {
  return <circle cx={x} cy={y} r="3.5" fill="#ffffff" stroke={color} strokeWidth="1.5" />;
}

export function DocketPipelineGraph() {
  const reduceMotion = useReducedMotion();

  // Column x positions and row centres (card top = centre - H/2).
  const c1 = 32;
  const c2 = 266;
  const c3 = 500;
  const c4 = 734;
  const c5 = 984;
  const top = 30;
  const mid = 130;
  const bot = 230;
  const cy = (row: number) => row + H / 2;

  return (
    <div className="w-full font-sans select-none text-left">
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 lg:p-8">
        {/* Desktop */}
        <div className="hidden md:block">
          <svg
            viewBox="0 0 1180 320"
            className="block h-auto w-full"
            fill="none"
            role="img"
            aria-label="Docs are numbered and indexed, questions are screened, both feed Deep Search, the Line Verifier checks citations against the real file, then the visitor gets a verified answer or the fallback message."
          >
            {/* Wires */}
            <Wire d={`M ${c1 + W} ${cy(top)} L ${c2} ${cy(top)}`} />
            <Wire d={`M ${c1 + W} ${cy(bot)} L ${c2} ${cy(bot)}`} />
            <Wire d={`M ${c2 + W} ${cy(top)} C ${c2 + W + 36} ${cy(top)}, ${c3 - 36} ${cy(mid)}, ${c3} ${cy(mid)}`} />
            <Wire d={`M ${c2 + W} ${cy(bot)} C ${c2 + W + 36} ${cy(bot)}, ${c3 - 36} ${cy(mid)}, ${c3} ${cy(mid)}`} />
            <Wire d={`M ${c3 + W} ${cy(mid)} L ${c4} ${cy(mid)}`} color={TERRACOTTA} />
            <Wire
              d={`M ${c4 + W} ${cy(mid)} C ${c4 + W + 36} ${cy(mid)}, ${c5 - 36} ${cy(top)}, ${c5} ${cy(top)}`}
              color={EMERALD}
            />
            <Wire
              d={`M ${c4 + W} ${cy(mid)} C ${c4 + W + 36} ${cy(mid)}, ${c5 - 36} ${cy(bot)}, ${c5} ${cy(bot)}`}
              dashed
            />

            {/* Ports */}
            {[
              [c1 + W, cy(top)],
              [c2, cy(top)],
              [c1 + W, cy(bot)],
              [c2, cy(bot)],
              [c2 + W, cy(top)],
              [c2 + W, cy(bot)],
              [c3, cy(mid)],
            ].map(([x, y]) => (
              <Port key={`${x}-${y}`} x={x} y={y} />
            ))}
            <Port x={c3 + W} y={cy(mid)} color={TERRACOTTA} />
            <Port x={c4} y={cy(mid)} color={TERRACOTTA} />
            <Port x={c4 + W} y={cy(mid)} color={TERRACOTTA} />
            <Port x={c5} y={cy(top)} color={EMERALD} />
            <Port x={c5} y={cy(bot)} />

            {/* Moving dots */}
            {!reduceMotion && (
              <>
                <circle r="3" fill={TERRACOTTA}>
                  <animateMotion
                    path={`M ${c1 + W} ${cy(top)} L ${c2} ${cy(top)} M ${c2 + W} ${cy(top)} C ${c2 + W + 36} ${cy(top)}, ${c3 - 36} ${cy(mid)}, ${c3} ${cy(mid)}`}
                    dur="3.2s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle r="3" fill={TERRACOTTA}>
                  <animateMotion
                    path={`M ${c1 + W} ${cy(bot)} L ${c2} ${cy(bot)} M ${c2 + W} ${cy(bot)} C ${c2 + W + 36} ${cy(bot)}, ${c3 - 36} ${cy(mid)}, ${c3} ${cy(mid)}`}
                    dur="3.2s"
                    begin="1.2s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle r="3" fill={EMERALD}>
                  <animateMotion
                    path={`M ${c4 + W} ${cy(mid)} C ${c4 + W + 36} ${cy(mid)}, ${c5 - 36} ${cy(top)}, ${c5} ${cy(top)}`}
                    dur="2.2s"
                    repeatCount="indefinite"
                  />
                </circle>
              </>
            )}

            {/* Nodes */}
            <Node x={c1} y={top} title="Upload docs" sub="pricing.md" icon={<IconUpload size={20} />} />
            <Node x={c2} y={top} title="Number lines" sub="1..48 offsets" icon={<IconLines size={20} />} />
            <Node x={c1} y={bot} title="Visitor asks" sub="Widget / API" icon={<IconAsk size={20} />} />
            <Node x={c2} y={bot} title="Screen question" sub="Guardrail check" icon={<IconScreen size={20} />} />
            <Node x={c3} y={mid} title="Deep Search" sub="Vector + Grep" icon={<IconRetrieve size={20} />} />
            <g transform={`translate(${c4}, ${mid})`}>
              <rect width={W + 4} height={H} rx="14" fill="#fdf6f0" stroke={TERRACOTTA} strokeWidth="1.25" />
              <rect x="12" y="12" width="36" height="36" rx="9" fill={TERRACOTTA} />
              <g transform="translate(20, 20)" className="text-white">
                <IconCheck size={20} />
              </g>
              <text x="60" y="28" className="font-sans font-semibold text-[13px] fill-neutral-900">
                Line Verifier
              </text>
              <text x="60" y="44" className="font-mono text-[10.5px] fill-[#b9461c]">
                Real file check
              </text>
            </g>
            <g transform={`translate(${c5}, ${top})`}>
              <rect width={W} height={H} rx="14" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1" />
              <g transform="translate(14, 12)" className="text-emerald-600">
                <IconVerified size={20} />
              </g>
              <text x="42" y="28" className="font-sans font-semibold text-[13px] fill-neutral-900">
                Verified answer
              </text>
              <rect x="14" y="36" width="100" height="16" rx="8" fill="#fdf6f0" stroke={TERRACOTTA} strokeOpacity="0.25" />
              <text x="64" y="47.5" textAnchor="middle" className="font-mono font-medium text-[10px] fill-[#b9461c]">
                refunds.md:3–5
              </text>
            </g>
            <g transform={`translate(${c5}, ${bot})`}>
              <rect width={W} height={H} rx="14" fill="#fafaf9" stroke="#e5e5e5" strokeWidth="1" />
              <g transform="translate(14, 12)" className="text-neutral-500">
                <IconFallback size={20} />
              </g>
              <text x="42" y="28" className="font-sans font-medium text-[13px] fill-neutral-700">
                Fallback
              </text>
              <text x="14" y="48" className="font-mono text-[10.5px] fill-neutral-400">
                Score &lt; 0.85
              </text>
            </g>
          </svg>
        </div>

        {/* Mobile: vertical list */}
        <ol className="md:hidden space-y-2">
          {[
            { t: 'Upload docs', s: 'pricing.md', i: <IconUpload size={20} /> },
            { t: 'Number lines', s: '1..48 offsets', i: <IconLines size={20} /> },
            { t: 'Visitor asks', s: 'Widget / API', i: <IconAsk size={20} /> },
            { t: 'Screen question', s: 'Guardrail check', i: <IconScreen size={20} /> },
            { t: 'Deep Search', s: 'Vector + Grep', i: <IconRetrieve size={20} /> },
          ].map((n) => (
            <li key={n.t} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                {n.i}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-neutral-900">{n.t}</span>
                <span className="block font-mono text-[11px] text-neutral-400">{n.s}</span>
              </span>
            </li>
          ))}
          <li className="flex items-center gap-3 rounded-xl border border-[#d95829] bg-[#fdf6f0] p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#d95829] text-white">
              <IconCheck size={20} />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-neutral-900">Line Verifier</span>
              <span className="block font-mono text-[11px] text-[#b9461c]">Real file check</span>
            </span>
          </li>
          <li className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-xl border border-emerald-300 bg-white p-3">
              <div className="mb-1 flex items-center gap-1.5 text-[13px] font-semibold text-neutral-900">
                <IconVerified size={20} className="shrink-0 text-emerald-600" />
                <span className="truncate">Verified</span>
              </div>
              <span className="inline-block max-w-full truncate rounded-full border border-[#d95829]/25 bg-[#fdf6f0] px-2 py-0.5 font-mono text-[10px] font-medium text-[#b9461c]">
                refunds.md:3–5
              </span>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
              <div className="mb-1 flex items-center gap-1.5 text-[13px] font-medium text-neutral-700">
                <IconFallback size={20} className="shrink-0 text-neutral-500" />
                <span className="truncate">Fallback</span>
              </div>
              <div className="truncate font-mono text-[11px] text-neutral-400">Score &lt; 0.85</div>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}
