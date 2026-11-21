import { useEffect, useId, useState, type ReactElement } from "react";
import { Stage, Text, type Act } from "@/components/stageshow/kit";
import {
  IconAsk,
  IconCheck,
  IconCite,
  IconFallback,
  IconLines,
  IconMemory,
  IconRetrieve,
  IconScore,
  IconScreen,
  IconUpload,
  IconVerified,
  type FlowIconProps,
} from "./docket-flow-icons";
import "./docket-flow-stage.css";

// One question's path through Docket, in four sections. The main line runs
// straight across at one height: nine stations, left to right. Only the last
// step forks, into a verified answer or the fallback message. Stations arrive
// in the order data moves; each arrow draws on toward the station it feeds and
// then keeps small dots travelling along it in that direction. Poster (server
// render, reduced motion) is the finished chart.

type Pt = { x: number; y: number };
type FlowState = { k: number };
type Icon = (p: FlowIconProps) => ReactElement;

// ---------------------------------------------------------------------------
// Wide design
// ---------------------------------------------------------------------------
const W = 1120;
const H = 296;
const GAP = 4; // clear air between a line's end and what it meets

const SECTIONS = [
  {
    name: "Your docs",
    x: 0,
    w: 288,
    first: 1,
    note: "Chunked, embedded and stored once.",
  },
  {
    name: "The question",
    x: 304,
    w: 288,
    first: 4,
    note: "Deep search can grep and read files too.",
  },
  {
    name: "The check",
    x: 608,
    w: 288,
    first: 7,
    note: "Each citation is read back from the real file.",
    key: true,
  },
  {
    name: "The answer",
    x: 912,
    w: 208,
    first: 10,
    note: "Every query is logged in Studio.",
  },
];

const PITCH = 88;
const ICON = 24;
const ICON_GAP = 10; // air between an icon and the line that meets it
const LINE_Y = 140;

interface Station {
  id: number;
  sec: number;
  i: number;
  Icon: Icon;
  label: string;
}

// Ids are the order the chart builds in, which is the order data moves.
const STATIONS: Station[] = [
  { id: 1, sec: 0, i: 0, Icon: IconUpload, label: "Upload docs" },
  { id: 2, sec: 0, i: 1, Icon: IconLines, label: "Number every line" },
  { id: 3, sec: 0, i: 2, Icon: IconMemory, label: "Store chunks" },
  { id: 4, sec: 1, i: 0, Icon: IconAsk, label: "Visitor asks" },
  { id: 5, sec: 1, i: 1, Icon: IconScreen, label: "Screen the question" },
  { id: 6, sec: 1, i: 2, Icon: IconRetrieve, label: "Retrieve lines" },
  { id: 7, sec: 2, i: 0, Icon: IconCite, label: "Write a cited answer" },
  { id: 8, sec: 2, i: 1, Icon: IconCheck, label: "Check each citation" },
  { id: 9, sec: 2, i: 2, Icon: IconScore, label: "Score passes?" },
];

const cx = (s: Station) => SECTIONS[s.sec].x + 12 + PITCH / 2 + s.i * PITCH;

// The two outcomes, stacked in the last section either side of the main line.
const OUTCOME_X = SECTIONS[3].x + 16;
const OUTCOME_W = 176;
const OUTCOME_H = 56;
const YES_Y = 84;
const NO_Y = 196;
const SPLIT_X = SECTIONS[2].x + SECTIONS[2].w + 8; // middle of the gap between sections 3 and 4
const LAST = 11;

interface Arrow {
  id: string;
  /** Shows once the chart has built up to this step. */
  at: number;
  pts: Pt[];
  quiet?: boolean;
}

const hop = (a: Station, b: Station): Arrow => ({
  id: `h${a.id}`,
  at: b.id,
  pts: [
    { x: cx(a) + ICON / 2 + ICON_GAP, y: LINE_Y },
    { x: cx(b) - ICON / 2 - ICON_GAP, y: LINE_Y },
  ],
});

const score = STATIONS[8];
const forkFrom: Pt = { x: cx(score) + ICON / 2 + ICON_GAP, y: LINE_Y };

const ARROWS: Arrow[] = [
  ...STATIONS.slice(0, -1).map((s, i) => hop(s, STATIONS[i + 1])),
  // No is drawn first so the shared stretch out of the score stays terracotta
  {
    id: "no",
    at: 11,
    quiet: true,
    pts: [
      forkFrom,
      { x: SPLIT_X, y: LINE_Y },
      { x: SPLIT_X, y: NO_Y },
      { x: OUTCOME_X - GAP, y: NO_Y },
    ],
  },
  {
    id: "yes",
    at: 10,
    pts: [
      forkFrom,
      { x: SPLIT_X, y: LINE_Y },
      { x: SPLIT_X, y: YES_Y },
      { x: OUTCOME_X - GAP, y: YES_Y },
    ],
  },
];

const LABELS = [
  { text: "Yes", at: 10, x: SPLIT_X, y: (LINE_Y + YES_Y) / 2, ok: true },
  { text: "No", at: 11, x: SPLIT_X, y: (LINE_Y + NO_Y) / 2, ok: false },
];

// ---------------------------------------------------------------------------
// Compact design: the four sections stacked, one card each.
// ---------------------------------------------------------------------------
const CW = 358;
const CARD_H = 92;
const CARD_GAP = 36;
const CH = CARD_H * 4 + CARD_GAP * 3;

const CARDS: {
  Icon: Icon;
  name: string;
  body: string;
  at: number;
  key?: boolean;
}[] = [
  {
    Icon: IconLines,
    name: "Your docs",
    body: "Uploaded, numbered line by line, chunked and stored in the database.",
    at: 1,
  },
  {
    Icon: IconAsk,
    name: "The question",
    body: "Screened and matched to the best lines. Deep search can also grep and read files.",
    at: 4,
  },
  {
    Icon: IconCheck,
    name: "The check",
    body: "The answer cites a file and lines. Each citation is read back from the real file.",
    at: 7,
    key: true,
  },
  {
    Icon: IconVerified,
    name: "The answer",
    body: "Verified with its source, or your fallback message. Every query is logged in Studio.",
    at: 10,
  },
];

const cardY = (i: number) => i * (CARD_H + CARD_GAP);
const CARD_ARROWS: Arrow[] = [1, 2, 3].map((i) => ({
  id: `c${i}`,
  at: CARDS[i].at,
  pts: [
    { x: CW / 2, y: cardY(i - 1) + CARD_H + GAP },
    { x: CW / 2, y: cardY(i) - GAP },
  ],
}));

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------
function rounded(pts: Pt[], r = 10) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const a = pts[i - 1];
    const b = pts[i + 1];
    const d1 = Math.hypot(a.x - p.x, a.y - p.y);
    const d2 = Math.hypot(b.x - p.x, b.y - p.y);
    const k = Math.min(r, d1 / 2, d2 / 2);
    d += `L${p.x + ((a.x - p.x) / d1) * k} ${p.y + ((a.y - p.y) / d1) * k}`;
    d += `Q${p.x} ${p.y} ${p.x + ((b.x - p.x) / d2) * k} ${p.y + ((b.y - p.y) / d2) * k}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${last.x} ${last.y}`;
}

function head(pts: Pt[]) {
  const q = pts[pts.length - 1];
  const p = pts[pts.length - 2];
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const ux = (q.x - p.x) / len;
  const uy = (q.y - p.y) / len;
  return `M${q.x - ux * 6 - uy * 4} ${q.y - uy * 6 + ux * 4}L${q.x} ${q.y}L${q.x - ux * 6 + uy * 4} ${q.y - uy * 6 - ux * 4}`;
}

/** One route: a fixed line that draws on, then dots that keep travelling start to end. */
function Route({ arrow, on }: { arrow: Arrow; on: boolean }) {
  const mask = `df-${useId().replace(/:/g, "")}`;
  const d = rounded(arrow.pts);
  return (
    <g
      className="df-arrow"
      data-on={on || undefined}
      data-quiet={arrow.quiet || undefined}
    >
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse">
          <path className="df-reveal" d={d} pathLength={1} />
        </mask>
      </defs>
      <g mask={`url(#${mask})`}>
        <path className="df-under" d={d} />
        <path className="df-phase" d={d} />
      </g>
      <path className="df-head" d={head(arrow.pts)} />
    </g>
  );
}

function StationView({ s, on }: { s: Station; on: boolean }) {
  const Ico = s.Icon;
  return (
    <div
      className="df-station"
      data-pending={!on || undefined}
      data-key={SECTIONS[s.sec].key || undefined}
      style={{ left: cx(s) - PITCH / 2, top: LINE_Y - ICON / 2, width: PITCH }}
    >
      <Ico size={24} />
      <Text className="df-station__label" wrap>
        {s.label}
      </Text>
    </div>
  );
}

function Outcome({
  y,
  on,
  Icon: Ico,
  title,
  sub,
  cite,
  ok,
}: {
  y: number;
  on: boolean;
  Icon: Icon;
  title: string;
  sub?: string;
  cite?: string;
  ok?: boolean;
}) {
  return (
    <div
      className="df-outcome"
      data-pending={!on || undefined}
      data-ok={ok || undefined}
      style={{
        left: OUTCOME_X,
        top: y - OUTCOME_H / 2,
        width: OUTCOME_W,
        height: OUTCOME_H,
      }}
    >
      <Ico size={20} className="df-outcome__icon" />
      <span className="df-outcome__text">
        <Text className="df-outcome__title">{title}</Text>
        {cite ? (
          <span className="df-cite">{cite}</span>
        ) : (
          <Text className="df-outcome__sub">{sub ?? ""}</Text>
        )}
      </span>
    </div>
  );
}

/**
 * Set once the build-up has started. The stage resets a scene that is scrolled away before it
 * finishes and replays it on return, and a remount (coming back to the page) starts over too;
 * after the first run, every later run jumps straight to the finished chart instead.
 */
let played = false;

async function script(a: Act<FlowState>) {
  if (played) {
    await a.snap({ k: LAST });
    return;
  }
  played = true;
  a.mark("start");
  await a.wait(500);
  for (let k = 1; k <= LAST; k++) {
    await a.set({ k });
    // a beat longer where a section ends, so each reads as its own step
    await a.wait(k === 3 || k === 6 || k === 9 ? 900 : 600);
  }
}

export function DocketFlowStage() {
  // The build-up only hides things once the client runs; the server render and a
  // page without scripts show the finished chart.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  return (
    <div data-js={live || undefined}>
      <Stage
        width={W}
        height={H}
        compact={{ below: 900, width: CW, height: CH }}
        initial={{ k: played ? LAST : 0 }}
        poster={{ k: LAST }}
        script={script}
        play="once"
        className="df"
        tokens={{
          "--ss-font": '"Plus Jakarta Sans", system-ui, sans-serif',
          "--ss-accent": "#d95829",
          "--ss-accent-soft": "#fbebe3",
          "--ss-well": "#f5f3f0",
        }}
      >
        {(state, _rect, layout) => {
          const { k } = state;
          if (layout === "compact") {
            return (
              <>
                <svg className="df-route" aria-hidden>
                  {CARD_ARROWS.map((a) => (
                    <Route key={a.id} arrow={a} on={k >= a.at} />
                  ))}
                </svg>
                {CARDS.map((c, i) => {
                  const Ico = c.Icon;
                  return (
                    <div
                      key={c.name}
                      className="df-card"
                      data-on={k >= c.at || undefined}
                      data-pending={k < c.at || undefined}
                      data-key={c.key || undefined}
                      style={{ top: cardY(i), height: CARD_H }}
                    >
                      <span className="df-card__text">
                        <span className="df-card__head">
                          <span className="df-sec__num">{i + 1}</span>
                          <Text className="df-card__title">{c.name}</Text>
                          <Ico size={20} className="df-card__icon" />
                        </span>
                        <Text className="df-card__body" wrap>
                          {c.body}
                        </Text>
                      </span>
                    </div>
                  );
                })}
              </>
            );
          }
          return (
            <>
              {SECTIONS.map((s, i) => (
                <div
                  key={s.name}
                  className="df-sec"
                  data-on={k >= s.first || undefined}
                  data-key={s.key || undefined}
                  style={{ left: s.x, width: s.w }}
                >
                  <span className="df-sec__head">
                    <span className="df-sec__num">{i + 1}</span>
                    <Text className="df-sec__name">{s.name}</Text>
                  </span>
                  <Text className="df-sec__note" wrap>
                    {s.note}
                  </Text>
                </div>
              ))}
              <svg className="df-route" aria-hidden>
                {ARROWS.map((a) => (
                  <Route key={a.id} arrow={a} on={k >= a.at} />
                ))}
              </svg>
              {STATIONS.map((s) => (
                <StationView key={s.id} s={s} on={k >= s.id} />
              ))}
              <Outcome
                y={YES_Y}
                on={k >= 10}
                Icon={IconVerified}
                title="Verified answer"
                cite={"refunds.md:3\u20135"}
                ok
              />
              <Outcome
                y={NO_Y}
                on={k >= 11}
                Icon={IconFallback}
                title="Fallback message"
                sub="Written by you"
              />
              {LABELS.map((l) => (
                <span
                  key={l.text}
                  className="df-label"
                  data-pending={k < l.at || undefined}
                  data-ok={l.ok || undefined}
                  style={{ left: l.x, top: l.y }}
                >
                  {l.text}
                </span>
              ))}
            </>
          );
        }}
      </Stage>
    </div>
  );
}
