"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Stage,
  Window,
  Text,
  Count,
  Meter,
  Badge,
  Icon,
  Code,
  type Act,
} from "../stageshow";
import "./process-demo.css";

/**
 * One review run, four beats: files mount, six criteria score, the cited
 * lines are verified, the project takes its rank. The sidebar is the
 * pipeline; the panel beside it shows the step that is running.
 */

export type StepIndex = 0 | 1 | 2 | 3;

type S = {
  step: StepIndex;
  /** files shown in the tree */
  files: number;
  /** criteria filled */
  scored: number;
  /** proof stamped */
  verified: boolean;
  /** rank settled */
  ranked: boolean;
};

const START: S = { step: 0, files: 0, scored: 0, verified: false, ranked: false };
const END: S = { step: 3, files: 7, scored: 6, verified: true, ranked: true };

const NAV = [
  { label: "Ingest", icon: "file" as const },
  { label: "Score", icon: "bolt" as const },
  { label: "Prove", icon: "lock" as const },
  { label: "Rank", icon: "star" as const },
];

const FILES = [
  "src/agent/loop.ts",
  "src/hooks/on-save.ts",
  "src/mcp/server.ts",
  ".kiro/specs/design.md",
  ".kiro/steering/rules.md",
  "package.json",
  "README.md",
];

const CRITERIA = [
  { name: "Kiro usage", pts: 9 },
  { name: "Technical depth", pts: 8 },
  { name: "Creativity", pts: 9 },
  { name: "Design", pts: 7 },
  { name: "Completeness", pts: 8 },
  { name: "Impact", pts: 8 },
];

const CODE = [
  "export async function run(task) {",
  "  const plan = await agent.plan(task)",
  "  for (const step of plan.steps) {",
  "    const out = await tools.call(step)",
  "    await memory.write(step.id, out)",
  "  }",
  "  return memory.summary()",
  "}",
];

// Leaderboard in final order; hauntlog starts fourth and climbs to first.
const BOARD = [
  { name: "hauntlog", pts: 49, me: true },
  { name: "ghostwriter", pts: 47 },
  { name: "crypt-kit", pts: 45 },
  { name: "spectral", pts: 41 },
  { name: "wraith-ui", pts: 38 },
];

const ROW_H = 40;

const script = (onStep: (n: StepIndex) => void) => async (a: Act<S>) => {
  const go = (n: StepIndex) => {
    onStep(n);
    return a.set({ step: n });
  };
  await a.wait(500);
  // 1. Ingest
  for (let i = 1; i <= FILES.length; i++) {
    a.put({ files: i });
    await a.wait(170);
  }
  await a.wait(900);
  // 2. Score
  await go(1);
  await a.wait(450);
  for (let i = 1; i <= CRITERIA.length; i++) {
    a.put({ scored: i });
    await a.wait(260);
  }
  await a.wait(1000);
  // 3. Prove
  await go(2);
  await a.wait(900);
  a.put({ verified: true });
  await a.wait(1700);
  // 4. Rank
  await go(3);
  await a.wait(900);
  a.put({ ranked: true });
  await a.wait(2600);
  // back to the start with a visible cause: a new run
  onStep(0);
  await a.set({ ...START });
};

function Sidebar({ s }: { s: S }) {
  return (
    <nav className="pd-side" aria-hidden>
      <span className="pd-side-label">Review run</span>
      {NAV.map((n, i) => {
        const done = i < s.step;
        const active = i === s.step;
        return (
          <span key={n.label} className="pd-nav" data-active={active || undefined} data-done={done || undefined}>
            <Icon name={done ? "check" : n.icon} size={14} />
            <Text>{n.label}</Text>
          </span>
        );
      })}
    </nav>
  );
}

function IngestPanel({ s }: { s: S }) {
  return (
    <div className="pd-panel" data-on={s.step === 0 || undefined}>
      <div className="pd-cols">
        <div className="pd-tree">
          {FILES.map((f, i) => (
            <div key={f} className="pd-file" data-in={s.files > i || undefined}>
              <Icon name="file" size={13} />
              <span className="pd-mono">{f}</span>
              <span className="pd-file-tag">AST</span>
            </div>
          ))}
        </div>
        <div className="pd-stats">
          <div className="pd-stat">
            <span className="pd-stat-label">AST nodes</span>
            <Count className="pd-stat-num" value={Math.round((s.files / FILES.length) * 4812)} duration={400} />
          </div>
          <div className="pd-stat">
            <span className="pd-stat-label">Written to disk</span>
            <span className="pd-stat-num">0 B</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScorePanel({ s }: { s: S }) {
  const total = CRITERIA.slice(0, s.scored).reduce((n, c) => n + c.pts, 0);
  return (
    <div className="pd-panel" data-on={s.step === 1 || undefined}>
      <div className="pd-score-head">
        <span className="pd-stat-label">Total</span>
        <span className="pd-total">
          <Count value={total} duration={300} />
          <span className="pd-total-of"> / 60</span>
        </span>
      </div>
      <div className="pd-criteria">
        {CRITERIA.map((c, i) => {
          const on = s.scored > i;
          return (
            <div key={c.name} className="pd-criterion">
              <Text className="pd-criterion-name">{c.name}</Text>
              <Meter value={on ? c.pts / 10 : 0} />
              <span className="pd-pts">{on ? c.pts : "·"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProvePanel({ s }: { s: S }) {
  return (
    <div className="pd-panel" data-on={s.step === 2 || undefined}>
      <div className="pd-proof-head">
        <Text className="pd-mono pd-proof-file">src/agent/loop.ts</Text>
        <Badge tone={s.verified ? "success" : "neutral"} icon={s.verified ? <Icon name="check" size={12} /> : undefined}>
          {s.verified ? "Verified L2–L5" : "Checking"}
        </Badge>
      </div>
      <div className="pd-code" data-verified={s.verified || undefined}>
        <Code
          lines={CODE.map((text, i) => ({ text, kind: s.verified && i >= 1 && i <= 4 ? ("add" as const) : undefined }))}
        />
      </div>
      <div className="pd-claim" data-in={s.verified || undefined}>
        <Icon name="check" size={13} />
        <Text>Claim: “plans, calls tools, remembers each step”</Text>
      </div>
    </div>
  );
}

function RankPanel({ s }: { s: S }) {
  // Before ranking, hauntlog sits fourth; after, first. Others shift to make room.
  const initial = [3, 0, 1, 2, 4];
  return (
    <div className="pd-panel" data-on={s.step === 3 || undefined}>
      <div className="pd-board" style={{ height: ROW_H * BOARD.length }}>
        {BOARD.map((b, i) => {
          const pos = s.ranked ? i : initial[i];
          return (
            <div
              key={b.name}
              className="pd-lb-row"
              data-me={b.me || undefined}
              style={{ transform: `translateY(${pos * ROW_H}px)`, height: ROW_H - 6 }}
            >
              <span className="pd-lb-rank">{pos + 1}</span>
              <Text className="pd-lb-name">{b.name}</Text>
              <span className="pd-lb-pts">{b.pts}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Scene({ s, compact }: { s: S; compact: boolean }) {
  const panels = (
    <div className="pd-panels">
      <IngestPanel s={s} />
      <ScorePanel s={s} />
      <ProvePanel s={s} />
      <RankPanel s={s} />
    </div>
  );
  if (compact) {
    return (
      <Window className="pd-window pd-window--compact" title={NAV[s.step].label} body={{ className: "pd-body" }}>
        {panels}
      </Window>
    );
  }
  return (
    <Window
      className="pd-window"
      title="nightshade/hauntlog"
      sidebar={<Sidebar s={s} />}
      sidebarWidth={176}
      body={{ className: "pd-body" }}
    >
      {panels}
    </Window>
  );
}

export function ProcessDemo({ onStep }: { onStep?: (n: StepIndex) => void }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const cb = useRef(onStep);
  cb.current = onStep;
  const scriptRef = useRef(script((n) => cb.current?.(n)));

  return (
    <div className="pd-frame" data-ss-fill>
      <Stage<S>
        width={980}
        height={400}
        compact={{ below: 640, width: 358, height: 420 }}
        initial={START}
        poster={END}
        play="loop"
        script={scriptRef.current}
        theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
        greys="cool"
        className="pd-stage"
      >
        {(s, _rect, layout) => <Scene s={s} compact={layout === "compact"} />}
      </Stage>
    </div>
  );
}
