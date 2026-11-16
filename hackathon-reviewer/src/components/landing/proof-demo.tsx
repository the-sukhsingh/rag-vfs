"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { Stage, Window, Text, Field, Icon, Code, Check, Badge, type Act } from "../stageshow";
import type { Proof } from "./proof-data";
import "./proof-demo.css";

/**
 * One fact-check, played once per claim:
 *   the claim from the demo is typed, the walk slides down the code's
 *   structure to where it lives, the evidence lights, the cited lines light in
 *   the source, and the receipt (when it was said, the lines exist) settles.
 */

type S = {
  typed: string;
  /** index into the walk (path nodes, then the match); -1 before the run */
  at: number;
  matched: boolean;
  receipt: boolean;
};

const START: S = { typed: "", at: -1, matched: false, receipt: false };
const TREE_ROW = 36;

function walkOf(p: Proof) {
  const path = p.tree.flatMap((n, i) => (n.role === "path" ? [i] : []));
  const match = p.tree.findIndex((n) => n.role === "match");
  return [...path, match];
}

const makeScript = (p: Proof) => async (a: Act<S>) => {
  const walk = walkOf(p);
  await a.wait(350);
  await a.type("typed", p.claim, { interval: 22 });
  await a.wait(260);
  for (let i = 0; i < walk.length; i++) {
    a.put({ at: i });
    await a.wait(220);
  }
  await a.wait(120);
  a.put({ matched: true });
  await a.wait(520);
  await a.set({ receipt: true });
};

function Tree({ p, s }: { p: Proof; s: S }) {
  const walk = walkOf(p);
  const row = s.at >= 0 ? walk[s.at] : -1;
  const visited = new Set(walk.slice(0, Math.max(0, s.at + 1)));
  return (
    <div className="pf-tree">
      <span
        className="pf-tree-hl"
        aria-hidden
        data-on={row >= 0 || undefined}
        data-matched={s.matched || undefined}
        style={{ transform: `translateY(${Math.max(0, row) * TREE_ROW}px)` }}
      />
      {p.tree.map((n, i) => {
        const lit =
          (n.role === "evidence" && s.matched) || (n.role === "match" && s.matched) || visited.has(i);
        return (
          <div
            key={`${n.kind}-${n.name}`}
            className="pf-node"
            data-role={n.role}
            data-lit={lit || undefined}
            data-matched={s.matched || undefined}
            style={{ paddingLeft: 12 + n.depth * 16 }}
          >
            <span className="pf-node-kind">{n.kind}</span>
            <Text className="pf-node-name">{n.name}</Text>
            {n.role === "evidence" && (
              <span className="pf-node-check" data-on={s.matched || undefined}>
                <Check on={s.matched} size={12} />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Source({ p, s }: { p: Proof; s: S }) {
  const [a, b] = p.cited;
  const first = a - p.lineStart;
  const count = b - a + 1;
  return (
    <div className="pf-src">
      <div className="pf-src-head">
        <Icon name="file" size={14} />
        <Text className="pf-src-file">{p.file}</Text>
        <span className="pf-cite" data-on={s.matched || undefined}>
          L{a}–L{b}
        </span>
      </div>
      <div className="pf-src-code">
        <span
          className="pf-band"
          aria-hidden
          data-on={s.matched || undefined}
          style={{ top: 12 + first * 20, height: count * 20 }}
        />
        <Code lines={p.code} start={p.lineStart} />
      </div>
    </div>
  );
}

function Scene({ p, s, compact }: { p: Proof; s: S; compact: boolean }) {
  return (
    <Window className="pf-window" title={`Fact-check: ${p.title}`} body={{ className: "pf-body" }}>
      <div className="pf-query">
        <Field
          value={s.typed}
          focused={s.at < 0}
          placeholder="Claim from the demo"
          leading={<Icon name="search" size={14} />}
          className="pf-field"
        />
      </div>
      <div className="pf-main">
        <Tree p={p} s={s} />
        {!compact && <Source p={p} s={s} />}
      </div>
      <div className="pf-receipt" data-on={s.receipt || undefined}>
        <span className="pf-receipt-item">Said at {p.at} in the demo</span>
        {!compact && (
          <span className="pf-receipt-item pf-mono">
            {p.file.split("/").pop()}:L{p.cited[0]}–L{p.cited[1]} exists in the clone
          </span>
        )}
        <Badge tone="success" className="pf-points" icon={<Icon name="check" size={12} />}>
          Supported
        </Badge>
      </div>
    </Window>
  );
}

export function ProofDemo({ proof }: { proof: Proof }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const script = useMemo(() => makeScript(proof), [proof]);
  const poster = useMemo<S>(
    () => ({ typed: proof.claim, at: walkOf(proof).length - 1, matched: true, receipt: true }),
    [proof],
  );

  return (
    <div className="pf">
      <Stage<S>
        key={proof.id}
        width={1088}
        height={460}
        compact={{ below: 720, width: 358, height: 420 }}
        initial={START}
        poster={poster}
        play="once"
        script={script}
        theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
        greys="cool"
        tokens={{
          "--ss-accent": "#1E66F5",
          "--ss-accent-2": "#1E66F5",
          "--ss-font": "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          "--ss-mono": "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",
        }}
        className="pf-stage"
      >
        {(s, _rect, layout) => <Scene p={proof} s={s} compact={layout === "compact"} />}
      </Stage>
    </div>
  );
}
