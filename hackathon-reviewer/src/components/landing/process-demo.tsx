"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Stage, Window, Text, Meter, Badge, Icon, Code, States, Check, Button, clock, useReducedMotion, type Act } from "../stageshow";
import "./process-demo.css";

/**
 * One review run of StellarCinema in the Studio scorecard.
 * The window is full from the first frame; what changes is the run:
 *   0 Mount   code streams into the in-memory file view
 *   1 Score   the six disciplines fill one by one, the total rolls to 42
 *   2 Prove   the cited lines light up, the AST query resolves to Verified
 *   3 Rank    the leaderboard card arrives and StellarCinema climbs to 01
 * The loop resets on a visible cause: the status returns to Mounting.
 */

export type StepIndex = 0 | 1 | 2 | 3;

type S = { step: StepIndex; lines: number; scored: number; cited: boolean; board: boolean; ranked: boolean };

const START: S = { step: 0, lines: 0, scored: 0, cited: false, board: false, ranked: false };

const RUBRIC = [
  { name: "Authentication", pts: 10 },
  { name: "Route protection", pts: 8 },
  { name: "Concurrency and booking", pts: 8 },
  { name: "TypeScript architecture", pts: 6 },
  { name: "Starter extension", pts: 6 },
  { name: "UI and state management", pts: 4 },
];

const CODE = [
  "async generateTokens(userId: string, email: string) {",
  "  const payload = { sub: userId, email, iat: Date.now() };",
  "  const accessToken = await this.jwtService.signAsync(payload, {",
  '    secret: this.config.get("JWT_ACCESS_SECRET"),',
  '    expiresIn: "15m",',
  "  });",
  "  const refreshToken = await this.jwtService.signAsync(payload, {",
  '    secret: this.config.get("JWT_REFRESH_SECRET"),',
  '    expiresIn: "7d",',
  "  });",
  "  await this.tokenStore.persistRefreshHash(userId, hash(refreshToken));",
  "  return { accessToken, refreshToken };",
  "}",
];

const BOARD = [
  { name: "StellarCinema", pts: 42, from: 2 },
  { name: "CinemaFlow", pts: 38, from: 0 },
  { name: "BoxOffice-API", pts: 34, from: 1 },
];

const STATUS = {
  0: { label: "Mounting repo", tone: "neutral" },
  1: { label: "Scoring", tone: "accent" },
  2: { label: "Verifying lines", tone: "accent" },
  3: { label: "Ranked", tone: "success" },
} as const;

const POSTER: S = { step: 3, lines: CODE.length, scored: 6, cited: true, board: true, ranked: true };

const makeScript = (onStep: (n: StepIndex) => void) => async (a: Act<S>) => {
  const go = async (step: StepIndex) => {
    onStep(step);
    await a.set({ step });
  };
  onStep(0);
  await a.wait(400);
  for (let i = 1; i <= CODE.length; i++) {
    a.put({ lines: i });
    await a.wait(90);
  }
  await a.wait(500);

  await go(1);
  await a.wait(300);
  await a.stagger(RUBRIC, (_r, i) => a.put({ scored: i + 1 }), 320);
  await a.wait(1100);

  await go(2);
  await a.wait(500);
  a.put({ cited: true });
  await a.wait(2200);

  await go(3);
  a.put({ board: true });
  await a.wait(700);
  a.put({ ranked: true });
  await a.wait(3200);

  // A new run starts: everything falls back to the mounting state together
  onStep(0);
  await a.set({ ...START });
  await a.wait(400);
};

/**
 * A number that eases toward its target from wherever it is now, so a target
 * that changes mid-flight retargets smoothly instead of restarting. Going back
 * to zero (a new run) snaps, so the total never visibly counts down.
 */
function useTween(target: number, ms = 360) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  const now = useRef(target);
  useEffect(() => {
    if (reduced || target === 0) {
      now.current = target;
      setShown(target);
      return;
    }
    from.current = now.current;
    const t0 = clock.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (clock.now() - t0) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      now.current = from.current + (target - from.current) * e;
      setShown(Math.round(now.current));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduced]);
  return shown;
}

const ROW = 42;

function Scorecard({ s, compact }: { s: S; compact: boolean }) {
  const total = useTween(RUBRIC.slice(0, s.scored).reduce((n, r) => n + r.pts, 0));
  // One highlight for the whole list: it follows the row being scored, then
  // settles on Authentication for the proof step.
  const focus = s.step === 1 ? Math.max(0, s.scored - 1) : s.step >= 2 ? 0 : -1;
  return (
    <section className="pd-card">
      <header className="pd-card-head">
        <div className="pd-repo">
          <Text className="pd-repo-name">StellarCinema</Text>
          <Text className="pd-repo-meta">github.com/alex/stellar-cinema</Text>
        </div>
        <div className="pd-total">
          <span className="pd-total-num">{total}</span>
          <span className="pd-total-of">/ 60</span>
        </div>
      </header>
      <ul className="pd-rubric">
        <li
          className="pd-rubric-hl"
          aria-hidden
          data-on={(focus >= 0 && s.scored > 0) || undefined}
          style={{ transform: `translateY(${Math.max(0, focus) * ROW}px)` }}
        />
        {RUBRIC.map((r, i) => {
          const on = s.scored > i;
          return (
            <li key={r.name} className="pd-rubric-row">
              <Text className="pd-rubric-name">{r.name}</Text>
              <Meter value={on ? r.pts / 10 : 0} className="pd-meter" />
              <span className="pd-rubric-pts" data-on={on || undefined}>
                <span className="pd-pts-dash" aria-hidden>
                  –
                </span>
                <span className="pd-pts-num">{r.pts}</span>
              </span>
            </li>
          );
        })}
      </ul>
      {!compact && (<footer className="pd-card-foot">
        <Button size="small" variant="ghost"><span>Re-run</span></Button>
        <Button size="small" variant="primary" trailingIcon={<Icon name="arrow" size={14} />}>
          <span>Open scorecard</span>
        </Button>
      </footer>)}
    </section>
  );
}

function CodeWell({ s }: { s: S }) {
  return (
    <section className="pd-well" data-receded={s.board || undefined}>
      <header className="pd-well-head">
        <Icon name="file" size={14} />
        <Text className="pd-well-file">src/auth/auth.service.ts</Text>
        <span className="pd-cite" data-on={s.cited || undefined}>
          L56–L63
        </span>
        <span className="pd-verdict" data-on={s.cited || undefined}>
          <Check on={s.cited} pending={s.step === 2 && !s.cited} size={14} />
          <span>Verified</span>
        </span>
      </header>
      <div className="pd-well-query">
        <Text className="pd-query">AST(MethodDefinition[name=&quot;generateTokens&quot;])</Text>
      </div>
      <div className="pd-well-code">
        <span className="pd-band" data-on={s.cited || undefined} aria-hidden />
        <Code lines={CODE} start={54} count={s.lines} />
      </div>
    </section>
  );
}

function Leaderboard({ s }: { s: S }) {
  return (
    <aside className="pd-board" data-on={s.board || undefined}>
      <div className="pd-board-head">
        <Text>Leaderboard</Text>
        <Text className="pd-board-sub">Grand Final 2026</Text>
      </div>
      <div className="pd-board-rows">
        {BOARD.map((b, i) => {
          const pos = s.ranked ? i : b.from;
          const me = i === 0;
          return (
            <div
              key={b.name}
              className="pd-board-row"
              data-me={me || undefined}
              style={{ transform: `translateY(${pos * 38}px)` }}
            >
              <span className="pd-board-rank">0{pos + 1}</span>
              <Text className="pd-board-name">{b.name}</Text>
              <span className="pd-board-pts">{me && !s.ranked ? "–" : b.pts}</span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

function Scene({ s, compact }: { s: S; compact: boolean }) {
  const status = STATUS[s.step];
  const toolbar = (
    <Badge tone={status.tone} className="pd-status">
      <States
        value={String(s.step)}
        align="center"
        states={{
          "0": STATUS[0].label,
          "1": STATUS[1].label,
          "2": STATUS[2].label,
          "3": STATUS[3].label,
        }}
      />
    </Badge>
  );
  return (
    <>
      <Window className="pd-window" title="Scorecard" toolbar={toolbar} body={{ className: "pd-body" }}>
        <div className="pd-grid">
          <Scorecard s={s} compact={compact} />
          {!compact && <CodeWell s={s} />}
        </div>
      </Window>
      <Leaderboard s={s} />
    </>
  );
}

export function ProcessDemo({ onStep }: { onStep?: (n: StepIndex) => void }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const cb = useRef(onStep);
  cb.current = onStep;
  const script = useRef(makeScript((n) => cb.current?.(n))).current;

  return (
    <div className="pd">
      <Stage<S>
        width={1088}
        height={440}
        compact={{ below: 720, width: 358, height: 560 }}
        initial={START}
        poster={POSTER}
        play="loop"
        script={script}
        theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
        greys="cool"
        tokens={{
          "--ss-accent": "#1E66F5",
          "--ss-accent-2": "#1E66F5",
          "--ss-font": "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          "--ss-mono": "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",
        }}
        className="pd-stage"
      >
        {(s, _rect, layout) => <Scene s={s} compact={layout === "compact"} />}
      </Stage>
    </div>
  );
}
