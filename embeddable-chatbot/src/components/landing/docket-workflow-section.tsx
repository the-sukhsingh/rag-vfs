import React, { useRef, useState } from 'react';
import { useAnimationFrame, useInView, useReducedMotion } from 'motion/react';

// ============================================================================
// One isometric workflow, drawn as solid, filled forms (no outlines).
// Same projection family as Hairline (2:1 isometric), but built as a single
// connected scene: docs flow into an in-memory partition, a question comes in
// from the widget, the caliper pins the exact lines, and the answer goes back
// with its citation. Where no lines match, the answer stops at a gate.
// ============================================================================

const W = 960;
const H = 440;
const OX = 140;
const OY = 96;

type V3 = [number, number, number];

// World -> screen. x runs down-right, y runs down-left, z is up.
const P = (x: number, y: number, z: number): [number, number] => [
  OX + (x - y),
  OY + (x + y) / 2 - z,
];
const pts = (a: [number, number][]) => a.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');

// ---------------------------------------------------------------------------
// Palette: warm neutrals, ink for hardware, terracotta only where data moves.
// ---------------------------------------------------------------------------
interface Tone {
  top: string;
  left: string;
  right: string;
}
const STONE: Tone = { top: '#f1eee7', left: '#dcd7cc', right: '#c7c1b4' };
const PAPER: Tone = { top: '#fffdf9', left: '#ebe7de', right: '#d9d3c7' };
const LANE: Tone = { top: '#d9d4c8', left: '#c4bdae', right: '#b0a999' };
const TINT: Tone = { top: '#f6d8c9', left: '#e6bba5', right: '#d3a28b' };
const INK: Tone = { top: '#3b3631', left: '#26221e', right: '#151210' };
const TERRA: Tone = { top: '#e8683a', left: '#c64f27', right: '#9d3c1a' };
const ARROW = '#d95829';

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------
interface BoxProps {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  tone: Tone;
}

// Seams between faces are hidden with a hairline stroke in the face's own colour.
const face = (points: [number, number][], fill: string) => (
  <polygon points={pts(points)} fill={fill} stroke={fill} strokeWidth={0.6} strokeLinejoin="round" />
);

function Box({ x, y, z, w, d, h, tone }: BoxProps) {
  return (
    <g>
      {face([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], tone.left)}
      {face([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], tone.right)}
      {face([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], tone.top)}
    </g>
  );
}

function Flat({ x, y, z, w, d, fill }: { x: number; y: number; z: number; w: number; d: number; fill: string }) {
  return <polygon points={pts([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)])} fill={fill} />;
}

// Solid direction arrows laid on a lane.
function Arrow({ x, y, z, dir }: { x: number; y: number; z: number; dir: '+x' | '+y' | '-y' }) {
  const shape: Record<string, [number, number][]> = {
    '+x': [[x - 5, y - 6], [x + 5, y], [x - 5, y + 6]],
    '+y': [[x - 6, y - 5], [x, y + 5], [x + 6, y - 5]],
    '-y': [[x - 6, y + 5], [x, y - 5], [x + 6, y + 5]],
  };
  return <polygon points={pts(shape[dir].map(([ax, ay]) => P(ax, ay, z)))} fill={ARROW} opacity={0.9} />;
}

// ---------------------------------------------------------------------------
// Scene units. layer: 0 ground, 1 raised on the plate, 2 objects. Within a
// layer they are painted far to near by `key` (centre depth).
// g is the workflow step a unit belongs to (0 = always full strength).
// ---------------------------------------------------------------------------
interface Unit {
  layer: number;
  key: number;
  g: number;
  node: React.ReactNode;
}

const SLAB_ROWS = [-78, -22, 34];
const PAGE_ROWS = [78, 64, 82, 70, 58, 80, 74, 66, 78, 52];

const UNITS: Unit[] = [
  // ---- layer 0: ground ------------------------------------------------------
  {
    layer: 0, key: 75, g: 0,
    node: <Box x={300} y={-330} z={0} w={150} d={100} h={8} tone={STONE} />,
  },
  {
    layer: 0, key: 105, g: 2,
    node: (
      <g>
        <Box x={12} y={-8} z={0} w={158} d={16} h={2} tone={LANE} />
        {[44, 84, 124].map((ax) => <Arrow key={ax} x={ax} y={0} z={2.2} dir="+x" />)}
      </g>
    ),
  },
  {
    layer: 0, key: 164, g: 3,
    node: (
      <g>
        <Box x={332} y={-230} z={0} w={16} d={110} h={2} tone={LANE} />
        {[-205, -175, -145].map((ay) => <Arrow key={ay} x={340} y={ay} z={2.2} dir="+y" />)}
      </g>
    ),
  },
  {
    layer: 0, key: 164.01, g: 5,
    node: (
      <g>
        <Box x={402} y={-230} z={0} w={16} d={110} h={2} tone={LANE} />
        {[-205, -175, -145].map((ay) => <Arrow key={ay} x={410} y={ay} z={2.2} dir="-y" />)}
      </g>
    ),
  },
  {
    layer: 0, key: 320, g: 0,
    node: <Box x={170} y={-120} z={0} w={350} d={240} h={10} tone={STONE} />,
  },

  // ---- layer 1: on the plate -------------------------------------------------
  {
    layer: 1, key: 188, g: 2,
    node: (
      <g>
        <Box x={170} y={-8} z={10} w={40} d={16} h={1.5} tone={LANE} />
        <Arrow x={188} y={0} z={11.7} dir="+x" />
      </g>
    ),
  },
  {
    layer: 1, key: 238, g: 3,
    node: (
      <g>
        <Box x={332} y={-120} z={10} w={16} d={36} h={1.5} tone={LANE} />
        <Arrow x={340} y={-104} z={11.7} dir="+y" />
      </g>
    ),
  },
  {
    layer: 1, key: 308, g: 5,
    node: (
      <g>
        <Box x={402} y={-120} z={10} w={16} d={36} h={1.5} tone={LANE} />
        <Arrow x={410} y={-104} z={11.7} dir="-y" />
      </g>
    ),
  },
  {
    layer: 1, key: 320, g: 2,
    node: <Box x={206} y={-84} z={10} w={228} d={168} h={6} tone={INK} />,
  },
  {
    layer: 1, key: 543, g: 6,
    node: (
      <g>
        <Box x={434} y={62} z={10} w={78} d={16} h={1.5} tone={LANE} />
        {[452, 474].map((ax) => <Arrow key={ax} x={ax} y={70} z={11.7} dir="+x" />)}
      </g>
    ),
  },

  // ---- layer 2: objects ------------------------------------------------------
  // 1. Source docs: three files stacked
  {
    layer: 2, key: -24, g: 1,
    node: (
      <g>
        <Box x={-72} y={-44} z={0} w={76} d={92} h={7} tone={PAPER} />
        <Box x={-66} y={-40} z={7} w={70} d={86} h={7} tone={TINT} />
        <Box x={-60} y={-36} z={14} w={64} d={80} h={7} tone={INK} />
        {[-26, -16, -6, 4].map((ly, i) => (
          <Flat key={ly} x={-52} y={ly} z={21.1} w={[44, 36, 40, 26][i]} d={2.4} fill="#6b645c" />
        ))}
      </g>
    ),
  },
  // 3. The widget on the customer's site
  {
    layer: 2, key: 95, g: 3,
    node: <Box x={318} y={-318} z={8} w={114} d={76} h={14} tone={PAPER} />,
  },
  {
    layer: 2, key: 95.01, g: 3,
    node: <Box x={388} y={-312} z={22} w={36} d={12} h={3} tone={INK} />,
  },
  {
    layer: 2, key: 95.02, g: 5,
    node: (
      <g>
        <Box x={326} y={-296} z={22} w={70} d={34} h={3} tone={TINT} />
        <Flat x={334} y={-290} z={25.1} w={46} d={2.6} fill="#3b3631" />
        <Flat x={334} y={-282} z={25.1} w={34} d={2.6} fill="#9a9388" />
      </g>
    ),
  },
  {
    layer: 2, key: 95.03, g: 5,
    node: <Box x={334} y={-274} z={25} w={26} d={8} h={3} tone={TERRA} />,
  },
  // 2. Sealed documents inside the memory partition
  ...SLAB_ROWS.map((sy): Unit => ({
    layer: 2, key: 257 + sy, g: 2,
    node: (
      <g>
        <Box x={222} y={sy} z={16} w={70} d={44} h={5} tone={PAPER} />
        <Flat x={230} y={sy + 12} z={21.1} w={30} d={2.4} fill="#bdb6a8" />
        <Flat x={230} y={sy + 22} z={21.1} w={22} d={2.4} fill="#d3cdc0" />
        <Box x={276} y={sy + 6} z={21} w={10} d={10} h={2.5} tone={TERRA} />
      </g>
    ),
  })),
  // 4. The pinned page and the caliper that clamps the exact lines
  {
    layer: 2, key: 384, g: 4,
    node: (
      <g>
        <Box x={326} y={-44} z={16} w={104} d={100} h={6} tone={PAPER} />
        <Flat x={330} y={-12} z={22.05} w={96} d={38} fill="#f6d8c9" />
        {PAGE_ROWS.map((rw, i) => (
          <Flat
            key={i}
            x={334}
            y={-36 + i * 9}
            z={22.1}
            w={rw}
            d={2.4}
            fill={i >= 3 && i <= 6 ? ARROW : '#cfc8ba'}
          />
        ))}
        <Box x={322} y={-17} z={22} w={78} d={5} h={10} tone={INK} />
        <Box x={322} y={26} z={22} w={78} d={5} h={10} tone={INK} />
        <Box x={322} y={-17} z={32} w={8} d={48} h={6} tone={INK} />
      </g>
    ),
  },
  // 6. The gate where an unsupported answer stops
  {
    layer: 2, key: 561, g: 6,
    node: (
      <g>
        <Box x={486} y={54} z={10} w={8} d={8} h={26} tone={INK} />
        <Box x={488} y={62} z={11.5} w={6} d={16} h={8} tone={TERRA} />
        <Box x={486} y={78} z={10} w={8} d={8} h={26} tone={INK} />
      </g>
    ),
  },
];

const SORTED_UNITS = [...UNITS].sort((a, b) => a.layer - b.layer || a.key - b.key);

// ---------------------------------------------------------------------------
// Moving data
// ---------------------------------------------------------------------------
interface Route {
  pts: [number, number][];
  cum: number[];
  len: number;
}

function makeRoute(path: V3[]): Route {
  const screen = path.map(([x, y, z]) => P(x, y, z));
  const cum = [0];
  for (let i = 1; i < screen.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(screen[i][0] - screen[i - 1][0], screen[i][1] - screen[i - 1][1]));
  }
  return { pts: screen, cum, len: cum[cum.length - 1] };
}

function pointAt(route: Route, dist: number): [number, number] {
  const d = Math.min(Math.max(dist, 0), route.len);
  let i = 1;
  while (i < route.cum.length - 1 && route.cum[i] < d) i++;
  const span = route.cum[i] - route.cum[i - 1] || 1;
  const t = (d - route.cum[i - 1]) / span;
  const [x0, y0] = route.pts[i - 1];
  const [x1, y1] = route.pts[i];
  return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
}

const ROUTES = {
  ingest: makeRoute([[20, 0, 2.5], [165, 0, 2.5], [176, 0, 12], [208, 0, 12], [222, 0, 22]]),
  query: makeRoute([[340, -236, 2.5], [340, -124, 2.5], [340, -112, 12], [340, -86, 12], [340, -76, 18], [340, -48, 24]]),
  answer: makeRoute([[410, 4, 24], [410, -44, 24], [410, -76, 18], [410, -90, 12], [410, -114, 12], [410, -126, 2.5], [410, -236, 2.5]]),
  halt: makeRoute([[372, 66, 17.5], [428, 70, 17.5], [440, 70, 13], [474, 70, 13]]),
};

// A small solid cube, drawn around the origin of its own group.
const CUBE = (() => {
  const [bx, by] = P(0, 0, 0);
  const rel = (x: number, y: number, z: number): [number, number] => {
    const [sx, sy] = P(x, y, z);
    return [sx - bx, sy - by];
  };
  const s = 5;
  const h = 8;
  return {
    left: [rel(-s, s, h), rel(s, s, h), rel(s, s, 0), rel(-s, s, 0)],
    right: [rel(s, -s, h), rel(s, s, h), rel(s, s, 0), rel(s, -s, 0)],
    top: [rel(-s, -s, h), rel(s, -s, h), rel(s, s, h), rel(-s, s, h)],
  };
})();

interface PacketProps {
  route: Route;
  tone: Tone;
  g: number;
  dim: boolean;
  playing: boolean;
  reduce: boolean;
  speed?: number;
  gap?: number;
  offset?: number;
  hold?: boolean;
}

function Packet({ route, tone, g, dim, playing, reduce, speed = 64, gap = 110, offset = 0, hold = false }: PacketProps) {
  const ref = useRef<SVGGElement>(null);
  const restAt = pointAt(route, route.len * 0.55);

  useAnimationFrame((t) => {
    const el = ref.current;
    if (!el || reduce || !playing) return;
    const cycle = route.len + gap;
    const d = ((t * speed) / 1000 + offset) % cycle;
    const [px, py] = pointAt(route, d);
    let opacity: number;
    if (d <= route.len) {
      opacity = Math.min(1, d / 14, (route.len - d) / (hold ? 1 : 16) + (hold ? 1 : 0));
    } else if (hold) {
      opacity = 1 - Math.min(1, Math.max(0, (d - route.len - gap * 0.65) / (gap * 0.35)));
    } else {
      opacity = 0;
    }
    el.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
    el.setAttribute('opacity', Math.max(0, opacity).toFixed(2));
  });

  return (
    <g style={{ opacity: dim ? 0.25 : 1, transition: 'opacity 200ms ease-out' }} data-step={g}>
      <g ref={ref} transform={`translate(${restAt[0].toFixed(1)} ${restAt[1].toFixed(1)})`} opacity={reduce ? 1 : 0}>
        {face(CUBE.left as [number, number][], tone.left)}
        {face(CUBE.right as [number, number][], tone.right)}
        {face(CUBE.top as [number, number][], tone.top)}
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Steps, in the order data moves
// ---------------------------------------------------------------------------
const STEPS = [
  { n: 1, title: 'Drop in your docs', body: 'Markdown, PDF and JSON go in exactly as they are.', pin: [-24, 0, 34] as V3 },
  { n: 2, title: 'Seal them in memory', body: 'Each file is mounted in an in-memory partition and sealed with SHA-256.', pin: [257, -22, 34] as V3 },
  { n: 3, title: 'Ask from your site', body: 'The embedded widget sends the visitor’s question in.', pin: [408, -306, 38] as V3 },
  { n: 4, title: 'Pin it to the lines', body: 'A sandboxed search finds the exact line range that backs the answer.', pin: [361, 8, 56] as V3 },
  { n: 5, title: 'Reply with a citation', body: 'The answer goes back to the widget, linked to the lines it came from.', pin: [410, -165, 26] as V3 },
  { n: 6, title: 'No lines, no answer', body: 'If nothing matches an exact span, the answer stops at the gate.', pin: [491, 70, 46] as V3 },
];

// ---------------------------------------------------------------------------
// Section
// ---------------------------------------------------------------------------
export function DocketWorkflowSection() {
  const [active, setActive] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: '-10% 0px -10% 0px' });
  const reduce = useReducedMotion() ?? false;

  const dim = (g: number) => active !== null && g !== 0 && g !== active;

  const packetProps = { playing: inView, reduce };

  return (
    <section id="workflow" className="w-full bg-white px-4 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-neutral-200/60">
      <div className="max-w-6xl mx-auto space-y-10 sm:space-y-12">
        <div className="space-y-3 max-w-2xl text-left">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-neutral-900 tracking-[-0.02em] leading-[1.12]">
            How Docket verifies every answer down to the line.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed font-sans">
            Your docs are held in memory, searched line by line, and only answered from when an exact source exists.
          </p>
        </div>

        {/* The workflow illustration */}
        <div className="rounded-[28px] border border-neutral-200/60 bg-[#faf9f6] overflow-x-auto">
          <div ref={stageRef} className="relative min-w-[720px] select-none" onMouseLeave={() => setActive(null)}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="block w-full h-auto"
              role="img"
              aria-label="Documents flow into an in-memory partition. A question arrives from the widget, the exact source lines are pinned, and the cited answer returns to the widget. If no lines match, the answer stops at a gate."
            >
              {SORTED_UNITS.map((u, i) => (
                <g key={i} style={{ opacity: dim(u.g) ? 0.25 : 1, transition: 'opacity 200ms ease-out' }}>
                  {u.node}
                </g>
              ))}

              {/* Data in motion, drawn above the scene */}
              {[0, 1, 2].map((i) => (
                <Packet
                  key={`ingest-${i}`}
                  route={ROUTES.ingest}
                  tone={[PAPER, TINT, INK][i]}
                  g={2}
                  dim={dim(2)}
                  offset={(i * (ROUTES.ingest.len + 110)) / 3}
                  {...packetProps}
                />
              ))}
              <Packet route={ROUTES.query} tone={INK} g={3} dim={dim(3)} offset={40} {...packetProps} />
              <Packet route={ROUTES.answer} tone={TERRA} g={5} dim={dim(5)} offset={0} {...packetProps} />
              <Packet route={ROUTES.halt} tone={LANE} g={6} dim={dim(6)} offset={20} gap={150} hold {...packetProps} />
            </svg>

            {/* Step pins */}
            {STEPS.map((s) => {
              const [sx, sy] = P(...s.pin);
              const isActive = active === s.n;
              return (
                <button
                  key={s.n}
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onMouseEnter={() => setActive(s.n)}
                  style={{ left: `${(sx / W) * 100}%`, top: `${(sy / H) * 100}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full text-[11px] font-medium text-white inline-flex items-center justify-center transition-[background-color,transform] duration-150 ease-out cursor-default ${
                    isActive ? 'bg-[#d95829] scale-110' : 'bg-neutral-900'
                  }`}
                >
                  {s.n}
                </button>
              );
            })}
          </div>
        </div>

        {/* The same steps, in words */}
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-7">
          {STEPS.map((s) => {
            const isActive = active === s.n;
            return (
              <li key={s.n}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(s.n)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(s.n)}
                  onBlur={() => setActive(null)}
                  className="group flex w-full items-start gap-3 rounded-xl text-left cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-4"
                >
                  <span
                    className={`mt-0.5 h-6 w-6 shrink-0 rounded-full text-[11px] font-medium text-white inline-flex items-center justify-center transition-colors duration-150 ${
                      isActive ? 'bg-[#d95829]' : 'bg-neutral-900'
                    }`}
                  >
                    {s.n}
                  </span>
                  <span className="space-y-1">
                    <span className="block font-sans text-[15px] font-medium text-neutral-900">{s.title}</span>
                    <span className="block font-sans text-sm text-neutral-600 leading-relaxed">{s.body}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
