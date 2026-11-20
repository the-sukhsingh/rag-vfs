'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { Check, ExternalLink, Loader2, Trophy, X } from 'lucide-react';
import { BattleFeed } from '@/components/open-innovation/battle-feed';
import { ColoredButton } from '@/components/ui/colored-button';
import type { Hackathon } from '@/lib/hackathon-types';
import type { ArenaMatch, MatchSide } from '@/lib/open-innovation/types';

interface ArenaData {
  matches: ArenaMatch[];
  signedIn: boolean;
  canManage: boolean;
}

type Which = 'a' | 'b';

/* ---------- Bracket geometry ---------- */

const BOX_W = 300;
const BOX_H = 69;
const GAP_X = 64;
const GAP_Y = 20;
const PAD = 20;
const LABEL_H = 26;

function roundName(round: number, rounds: number) {
  const fromEnd = rounds - round;
  return fromEnd === 0 ? 'Final' : fromEnd === 1 ? 'Semifinal' : fromEnd === 2 ? 'Quarterfinal' : `Round ${round}`;
}

interface Placed {
  m: ArenaMatch;
  x: number;
  cy: number;
}

/** Lay the tree out: leaves on the left, the final on the right, each parent centred between its two children. */
function layout(matches: ArenaMatch[]) {
  const tree = matches.filter((m) => m.round > 0);
  const rounds = tree.reduce((n, m) => Math.max(n, m.round), 0);
  const byRound: ArenaMatch[][] = [];
  for (let r = 1; r <= rounds; r++) byRound.push(tree.filter((m) => m.round === r).sort((a, b) => a.slot - b.slot));
  const leaves = byRound[0]?.length ?? 0;

  const placed = new Map<string, Placed>();
  byRound.forEach((list, ri) => {
    list.forEach((m, i) => {
      const x = PAD + ri * (BOX_W + GAP_X);
      let cy: number;
      if (ri === 0) cy = PAD + LABEL_H + i * (BOX_H + GAP_Y) + BOX_H / 2;
      else {
        const kids = [placed.get(byRound[ri - 1][i * 2]?.id), placed.get(byRound[ri - 1][i * 2 + 1]?.id)].filter(Boolean) as Placed[];
        cy = kids.length ? kids.reduce((n, k) => n + k.cy, 0) / kids.length : PAD + LABEL_H + BOX_H / 2;
      }
      placed.set(m.id, { m, x, cy });
    });
  });

  const width = PAD * 2 + rounds * BOX_W + Math.max(0, rounds - 1) * GAP_X;
  const height = PAD * 2 + LABEL_H + leaves * BOX_H + Math.max(0, leaves - 1) * GAP_Y;
  return { byRound, rounds, placed, width, height };
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/* ---------- Bracket ---------- */

function MatchNode({
  p,
  active,
  highlight,
  onClick,
}: {
  p: Placed;
  active: boolean;
  highlight: boolean;
  onClick: () => void;
}) {
  const { m } = p;
  const live = m.status === 'open';
  const done = m.status === 'closed' || m.status === 'bye';

  // One cell per project; a winner arriving from an earlier round slides in
  const cell = (side: MatchSide | null, key: string) => {
    if (!side)
      return (
        <div key={key} className="h-[34px] pl-3 pr-16 flex items-center text-[13px] italic text-muted-foreground/70">
          {m.status === 'bye' ? 'Bye' : 'To be decided'}
        </div>
      );
    const won = done && m.winnerId === side.submissionId;
    const lost = m.status === 'closed' && !won;
    return (
      <div
        key={`${key}-${side.submissionId}`}
        className={`h-[34px] pl-3 pr-16 flex items-center gap-2 text-[13px] animate-in fade-in-0 slide-in-from-left-6 duration-700 motion-reduce:animate-none ${
          won ? 'bg-[#1E66F5]/10 font-bold text-foreground' : lost ? 'text-muted-foreground line-through decoration-1' : 'font-semibold text-foreground'
        }`}
      >
        <span className="truncate min-w-0" title={side.teamName}>
          {side.teamName}
        </span>
        {won && <Trophy className="size-3.5 shrink-0 text-[#1E66F5]" aria-hidden />}
      </div>
    );
  };

  const caption =
    m.status === 'open'
      ? 'Live'
      : m.status === 'ready'
        ? 'Ready'
        : m.status === 'closed'
          ? 'Decided'
          : m.status === 'bye'
            ? 'Bye'
            : 'Waiting';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick())}
      aria-label={`${m.a?.teamName ?? 'To be decided'} versus ${m.b?.teamName ?? 'to be decided'}, ${caption}`}
      style={{ left: p.x, top: p.cy - BOX_H / 2, width: BOX_W, height: BOX_H }}
      className={`absolute rounded-xl border bg-card overflow-hidden cursor-pointer text-left transition-[border-color,box-shadow,transform] duration-200 hover:border-[#1E66F5]/60 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E66F5]/50 ${
        live
          ? 'border-red-500/70 shadow-[0_0_0_3px_rgba(239,68,68,0.15)]'
          : active
            ? 'border-[#1E66F5] shadow-[0_0_0_3px_rgba(30,102,245,0.15)]'
            : m.status === 'pending'
              ? 'border-dashed border-border'
              : 'border-border/80'
      } ${highlight ? 'ring-2 ring-emerald-500/70 animate-pulse' : ''}`}
    >
      {cell(m.a, 'a')}
      <div className="h-px bg-border/80" />
      {cell(m.b, 'b')}
      <span
        className={`absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full px-1.5 h-4 text-[9px] font-semibold uppercase tracking-wide border bg-card ${
          live ? 'text-red-500 border-red-500/40' : 'text-muted-foreground border-border/80'
        }`}
      >
        {live && (
          <span className="relative flex size-1.5" aria-hidden>
            <span className="absolute inline-flex size-full rounded-full bg-red-500 opacity-70 animate-ping motion-reduce:animate-none" />
            <span className="relative inline-flex size-1.5 rounded-full bg-red-500" />
          </span>
        )}
        {caption}
      </span>
    </div>
  );
}
function Bracket({
  matches,
  focusId,
  liveId,
  highlightIds,
  onFocus,
  children,
}: {
  matches: ArenaMatch[];
  focusId: string | null;
  liveId: string | null;
  highlightIds: Set<string>;
  onFocus: (id: string | null) => void;
  /** Rendered over the viewport, e.g. the match card */
  children?: React.ReactNode;
}) {
  const [ref, cw] = useWidth();
  const { byRound, rounds, placed, width, height } = useMemo(() => layout(matches), [matches]);
  const fit = Math.min(1, (cw - 8) / width);
  const vh = Math.max(Math.round(height * fit) + 8, 460);

  const targetId = liveId ?? focusId;
  const target = targetId ? placed.get(targetId) : undefined;
  let z = fit;
  let tx = (cw - width * fit) / 2;
  let ty = (vh - height * fit) / 2;
  if (target) {
    z = Math.min(2.2, Math.max(fit, (0.5 * cw) / BOX_W));
    tx = cw / 2 - (target.x + BOX_W / 2) * z;
    ty = vh * (liveId ? 0.5 : 0.34) - target.cy * z;
  }

  const lines: React.ReactNode[] = [];
  byRound.forEach((list, ri) => {
    if (ri === 0) return;
    list.forEach((parent, i) => {
      const pp = placed.get(parent.id)!;
      for (const kid of [byRound[ri - 1][i * 2], byRound[ri - 1][i * 2 + 1]]) {
        const kp = kid && placed.get(kid.id);
        if (!kp) continue;
        const x1 = kp.x + BOX_W;
        const x2 = pp.x;
        const mid = x1 + GAP_X / 2;
        const through = kid.status === 'closed' || kid.status === 'bye';
        lines.push(
          <path
            key={`${kid.id}-${parent.id}`}
            d={`M ${x1} ${kp.cy} H ${mid} V ${pp.cy} H ${x2}`}
            fill="none"
            strokeWidth={2}
            strokeLinejoin="round"
            className={`transition-[stroke] duration-700 ${through ? 'stroke-[#1E66F5]' : 'stroke-border'}`}
          />,
        );
      }
    });
  });

  return (
    <div
      ref={ref}
      style={{ height: vh }}
      className="relative overflow-hidden rounded-2xl border border-border/70 bg-muted/20 select-none transition-[height] duration-500"
      onClick={() => !liveId && focusId && onFocus(null)}
    >
      <div
        style={{ width, height, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0' }}
        className="absolute left-0 top-0 transition-transform [transition-duration:800ms] [transition-timing-function:cubic-bezier(0.22,0.8,0.2,1)] motion-reduce:transition-none will-change-transform"
      >
        {Array.from({ length: rounds }, (_, ri) => (
          <span
            key={ri}
            style={{ left: PAD + ri * (BOX_W + GAP_X), top: PAD, width: BOX_W }}
            className="absolute text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
          >
            {roundName(ri + 1, rounds)}
          </span>
        ))}
        <svg width={width} height={height} className="absolute left-0 top-0 pointer-events-none" aria-hidden>
          {lines}
        </svg>
        {[...placed.values()].map((p) => (
          <div key={p.m.id} onClick={(e) => e.stopPropagation()}>
            <MatchNode
              p={p}
              active={focusId === p.m.id}
              highlight={highlightIds.has(p.m.id)}
              onClick={() => !liveId && onFocus(focusId === p.m.id ? null : p.m.id)}
            />
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

/* ---------- Match card (zoomed-in view of one node) ---------- */

function MatchCard({
  m,
  rounds,
  canManage,
  busy,
  onStart,
  onWatch,
  onBack,
}: {
  m: ArenaMatch;
  rounds: number;
  canManage: boolean;
  busy: boolean;
  onStart: () => void;
  onWatch: () => void;
  onBack: () => void;
}) {
  const winner = m.status === 'closed' || m.status === 'bye' ? [m.a, m.b].find((s) => s?.submissionId === m.winnerId) : null;
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[30rem] rounded-2xl border border-border/80 bg-card/95 backdrop-blur p-4 shadow-lg space-y-3 animate-in fade-in-0 slide-in-from-bottom-3 duration-500"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{roundName(m.round, rounds)}</p>
          <p className="text-sm font-semibold text-foreground truncate">
            {m.a?.teamName ?? 'To be decided'} <span className="text-muted-foreground font-normal">vs</span> {m.b?.teamName ?? (m.status === 'bye' ? 'Bye' : 'To be decided')}
          </p>
        </div>
        <button type="button" onClick={onBack} className="text-xs font-medium text-muted-foreground hover:text-foreground shrink-0">
          Full tree
        </button>
      </div>

      {m.status === 'ready' &&
        (canManage ? (
          <ColoredButton type="button" color="blue" size="lg" className="w-full" onClick={onStart} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" aria-label="Starting" /> : 'Start battle'}
          </ColoredButton>
        ) : (
          <p className="text-xs text-muted-foreground">The organizers will start this battle. The debate and voting open when they do.</p>
        ))}
      {m.status === 'pending' && <p className="text-xs text-muted-foreground">This match is waiting for the earlier matches to finish.</p>}
      {m.status === 'bye' && <p className="text-xs text-muted-foreground">{winner?.teamName} has a bye and moves straight to the next round.</p>}
      {m.status === 'closed' && (
        <div className="space-y-2">
          {winner && (
            <p className="text-xs text-foreground inline-flex items-center gap-1.5">
              <Trophy className="size-3.5 text-[#1E66F5]" aria-hidden />
              {winner.teamName} won and moved on.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[m.a, m.b].map(
              (s) =>
                s && (
                  <p key={s.submissionId} className="rounded-lg bg-muted/50 px-2.5 py-1.5 tabular-nums text-muted-foreground">
                    <span className="block font-semibold text-foreground truncate">{s.teamName}</span>
                    Judges {s.judgeScore ?? '–'} · Votes {s.votes ?? 0} · {s.combined ?? '–'}%
                  </p>
                ),
            )}
          </div>
          <button type="button" onClick={onWatch} className="text-xs font-medium text-[#1E66F5] hover:underline">
            Read the debate
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Battle interface ---------- */

/** Project A is the site blue, project B a neutral, so the two sides read apart without extra colours. */
const SIDE: Record<Which, { dot: string; bar: string }> = {
  a: { dot: 'bg-[#1E66F5]', bar: 'bg-[#1E66F5]' },
  b: { dot: 'bg-foreground/60', bar: 'bg-foreground/60' },
};

/** One project in the side column: who they are, their links, and either the vote or the result. */
function Fighter({
  side,
  match,
  which,
  onVote,
  voting,
  signedIn,
}: {
  side: MatchSide;
  match: ArenaMatch;
  which: Which;
  onVote: (which: Which) => void;
  voting: boolean;
  signedIn: boolean;
}) {
  const live = match.status === 'open';
  const mine = match.myVote === which;
  const won = !live && match.winnerId === side.submissionId;
  return (
    <div className="py-5 first:pt-0 space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          <span className={`size-1.5 rounded-full ${SIDE[which].dot}`} aria-hidden />
          Project {which.toUpperCase()}
        </span>
        {won && (
          <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400 text-[11px] font-semibold shrink-0">
            <Trophy className="size-3" aria-hidden />
            Winner
          </span>
        )}
      </div>

      <div className="space-y-1">
        <Link
          href={`/submissions/${side.submissionId}`}
          className="block text-base font-semibold tracking-tight text-foreground hover:text-[#1E66F5] truncate transition-colors duration-150"
        >
          {side.teamName}
        </Link>
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 [text-wrap:pretty]">{side.pitch}</p>
      </div>

      <div className="flex items-center gap-4 text-xs">
        <a href={side.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors duration-150">
          Demo <ExternalLink className="size-3" aria-hidden />
        </a>
        {side.liveUrl && (
          <a href={side.liveUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors duration-150">
            Live <ExternalLink className="size-3" aria-hidden />
          </a>
        )}
        <a href={side.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors duration-150">
          Code <ExternalLink className="size-3" aria-hidden />
        </a>
      </div>

      {!live ? (
        <dl className="grid grid-cols-3 gap-2 pt-1 text-xs">
          <div>
            <dt className="text-muted-foreground">Judges</dt>
            <dd className="font-mono tabular-nums text-foreground">{side.judgeScore ?? '–'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Votes</dt>
            <dd className="font-mono tabular-nums text-foreground">{side.votes ?? 0}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Result</dt>
            <dd className={`font-mono tabular-nums font-semibold ${won ? 'text-[#1E66F5] dark:text-blue-400' : 'text-foreground'}`}>{side.combined ?? '–'}%</dd>
          </div>
        </dl>
      ) : match.ownMatch ? (
        <p className="text-xs text-muted-foreground">Your project is in this match, so you can’t vote.</p>
      ) : match.myVote ? (
        mine ? (
          <p className="h-9 inline-flex items-center gap-1.5 text-sm font-medium text-[#1E66F5] dark:text-blue-400">
            <Check className="size-4" aria-hidden />
            Your vote
          </p>
        ) : null
      ) : signedIn ? (
        <ColoredButton type="button" color="neutral" size="lg" className="h-9 w-full" disabled={voting} onClick={() => onVote(which)}>
          Vote for {side.teamName}
        </ColoredButton>
      ) : (
        <button type="button" disabled className="h-9 w-full rounded-full text-sm font-medium border border-border/70 text-muted-foreground cursor-not-allowed">
          Sign in to vote
        </button>
      )}
    </div>
  );
}

/** Organizer-only live tally: one bar per project, growing with its share of the votes. */
function LiveVotes({ m }: { m: ArenaMatch }) {
  const live = m.liveVotes ?? { a: 0, b: 0 };
  const total = live.a + live.b;
  const rows: { key: Which; name: string; n: number }[] = [
    { key: 'a', name: m.a?.teamName ?? '', n: live.a },
    { key: 'b', name: m.b?.teamName ?? '', n: live.b },
  ];
  return (
    <section className="py-5 space-y-3" aria-label="Live votes">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-foreground">
          Live votes <span className="font-normal text-muted-foreground">· organizers only</span>
        </span>
        <span className="text-muted-foreground tabular-nums">
          {total} {total === 1 ? 'vote' : 'votes'}
        </span>
      </div>
      {rows.map((r) => {
        const pct = total ? Math.round((r.n / total) * 100) : 0;
        return (
          <div key={r.key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="truncate text-foreground">{r.name}</span>
              <span className="font-mono tabular-nums text-muted-foreground">
                {r.n} · {pct}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div className={`h-full rounded-full ${SIDE[r.key].bar} transition-[width] duration-500 ease-out`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </section>
  );
}

/**
 * The battle, full screen over the bracket. A side column holds the two projects,
 * the vote or the result, and the organizer's controls; the debate fills the rest.
 */
function BattlePanel({
  m,
  rounds,
  data,
  busy,
  vote,
  end,
  onClose,
}: {
  m: ArenaMatch;
  rounds: number;
  data: ArenaData;
  busy: string | null;
  vote: (id: string, side: Which) => void;
  end: (id: string) => void;
  onClose?: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!confirm) return;
    const t = setTimeout(() => setConfirm(false), 4000);
    return () => clearTimeout(t);
  }, [confirm]);

  // The bracket behind stays still: lock page scroll while the battle is up
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', esc);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', esc);
    };
  }, [onClose]);

  if (!m.a || !m.b) return null;
  const live = m.status === 'open';
  const winner = !live ? [m.a, m.b].find((s) => s.submissionId === m.winnerId) : null;
  // Portalled to the body: a transformed ancestor would otherwise anchor `fixed` to itself and shift the overlay
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${m.a.teamName} versus ${m.b.teamName}`}
      className="fixed inset-0 z-[60] flex flex-col bg-background animate-in fade-in-0 duration-300 motion-reduce:animate-none"
    >
      <header className="h-14 shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 border-b border-border/60">
        <div className="flex items-center gap-2.5 min-w-0">
          {live ? (
            <span className="inline-flex items-center gap-1.5 h-5 px-2 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-[11px] font-semibold shrink-0">
              <span className="relative flex size-1.5" aria-hidden>
                <span className="absolute inline-flex size-full rounded-full bg-red-500 opacity-70 animate-ping motion-reduce:animate-none" />
                <span className="relative inline-flex size-1.5 rounded-full bg-red-500" />
              </span>
              Live
            </span>
          ) : (
            <span className="inline-flex items-center h-5 px-2 rounded-full bg-muted text-muted-foreground text-[11px] font-semibold shrink-0">Decided</span>
          )}
          <h2 className="text-sm font-semibold text-foreground shrink-0">{m.round > 0 ? roundName(m.round, rounds) : 'Earlier match'}</h2>
          <span className="hidden sm:inline-flex items-center gap-2 min-w-0 text-sm text-muted-foreground">
            <span className="text-border" aria-hidden>
              /
            </span>
            <span className="truncate text-foreground">{m.a.teamName}</span>
            <span className="shrink-0">vs</span>
            <span className="truncate text-foreground">{m.b.teamName}</span>
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {winner && <span className="hidden md:inline text-xs text-muted-foreground">Won by <span className="font-medium text-foreground">{winner.teamName}</span></span>}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close the battle"
              className="size-8 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 enabled:active:scale-[0.96] transition-[background-color,color,transform] duration-150"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain lg:overflow-hidden lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)]">
        <aside className="border-b lg:border-b-0 lg:border-r border-border/60 lg:overflow-y-auto lg:overscroll-contain flex flex-col">
          <div className="px-5 sm:px-6 pt-6 divide-y divide-border/60">
            <Fighter side={m.a} match={m} which="a" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
            <Fighter side={m.b} match={m} which="b" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
            {live && data.canManage && <LiveVotes m={m} />}
          </div>

          {live && (
            <div className="mt-auto px-5 sm:px-6 py-5 border-t border-border/60 space-y-3">
              <p className="text-xs leading-relaxed text-muted-foreground">
                One vote per person. The result is {m.judgeWeight}% judges and {100 - m.judgeWeight}% votes, and the winner moves on.
              </p>
              {data.canManage &&
                (confirm ? (
                  <button
                    type="button"
                    onClick={() => end(m.id)}
                    disabled={busy === `end-${m.id}`}
                    className="h-9 w-full rounded-full text-sm font-semibold bg-destructive text-white hover:bg-destructive/90 enabled:active:scale-[0.96] transition-[background-color,transform] duration-150 disabled:opacity-50"
                  >
                    Confirm: end the battle
                  </button>
                ) : (
                  <ColoredButton type="button" color="dark" size="lg" className="h-9 w-full" onClick={() => setConfirm(true)} disabled={busy === `end-${m.id}`}>
                    End battle and pick the winner
                  </ColoredButton>
                ))}
            </div>
          )}
        </aside>

        <main className="min-w-0 lg:min-h-0 lg:flex lg:flex-col">
          <BattleFeed matchId={m.id} nameA={m.a.teamName} nameB={m.b.teamName} fill />
        </main>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Page section ---------- */

export function ArenaBoard({
  hackathon,
  extras = true,
}: {
  hackathon: Hackathon;
  /** The eliminated list and earlier matches under the bracket. Off on the participant page, which shows the bracket only */
  extras?: boolean;
}) {
  const hackathonId = hackathon.id;
  const [data, setData] = useState<ArenaData | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [highlightIds, setHighlightIds] = useState<Set<string>>(new Set());
  const seen = useRef<Map<string, ArenaMatch['status']>>(new Map());
  const section = useRef<HTMLDivElement>(null);
  const litTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/arena?hackathonId=${encodeURIComponent(hackathonId)}`, { cache: 'no-store' });
      const d = await res.json();
      if (d.success) setData(d);
    } catch {}
  }, [hackathonId]);

  useEffect(() => {
    setData(null);
    seen.current = new Map();
    load();
    // Everyone's screen follows the battle: poll while the tab is visible
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 3000);
    return () => clearInterval(timer);
  }, [load]);

  const matches = data?.matches ?? [];
  const tree = useMemo(() => matches.filter((m) => m.round > 0), [matches]);
  const legacy = matches.filter((m) => m.round === 0 && m.status === 'closed');
  const rounds = tree.reduce((n, m) => Math.max(n, m.round), 0);
  const live = matches.find((m) => m.status === 'open') ?? null;
  const liveInTree = live && live.round > 0 ? live : null;
  const started = tree.some((m) => m.status === 'open' || m.status === 'closed');

  // A battle going live pulls everyone in; a battle ending sends everyone back to the full tree,
  // with the winner's new place lit up.
  useEffect(() => {
    if (!data) return;
    const prev = seen.current;
    const lit = new Set<string>();
    for (const m of data.matches) {
      if (prev.get(m.id) === 'open' && m.status === 'closed' && m.round > 0) {
        const next = data.matches.find((x) => x.round === m.round + 1 && x.slot === Math.floor(m.slot / 2));
        lit.add((next ?? m).id);
      }
      if (prev.get(m.id) !== 'open' && m.status === 'open') {
        setFocusId(null);
        setReviewId(null);
        section.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
    seen.current = new Map(data.matches.map((m) => [m.id, m.status]));
    if (lit.size) {
      setFocusId(null);
      setHighlightIds(lit);
      clearTimeout(litTimer.current);
      litTimer.current = setTimeout(() => setHighlightIds(new Set()), 7000);
    }
  }, [data]);

  useEffect(() => () => clearTimeout(litTimer.current), []);

  const post = async (key: string, url: string, body?: unknown) => {
    setBusy(key);
    setMessage(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const d = await res.json();
      if (!d.success) setMessage({ tone: 'error', text: d.error ?? 'Something went wrong.' });
      return d;
    } finally {
      setBusy(null);
      load();
    }
  };

  const vote = async (matchId: string, side: Which) => {
    // Optimistic: the vote is final on the first click
    setData((d) => (d ? { ...d, matches: d.matches.map((m) => (m.id === matchId ? { ...m, myVote: side } : m)) } : d));
    await post(`vote-${matchId}`, `/api/arena/matches/${matchId}/vote`, { side });
  };

  const generate = async () => {
    const d = await post('generate', '/api/arena', { hackathonId });
    if (d?.success) {
      setFocusId(null);
      setMessage({ tone: 'info', text: `Bracket ready: ${d.created} ${d.created === 1 ? 'match' : 'matches'} over ${d.rounds} ${d.rounds === 1 ? 'round' : 'rounds'}. Pick a match to start its battle.` });
    }
  };

  const start = async (id: string) => {
    const d = await post(`start-${id}`, `/api/arena/matches/${id}/start`);
    if (d?.success) {
      setFocusId(null);
      if (d.debateError) setMessage({ tone: 'error', text: d.debateError });
    }
  };

  const end = (id: string) => post(`end-${id}`, `/api/arena/matches/${id}/close`);

  const jw = hackathon.config.arena.judgeWeight;
  const finalMatch = tree.find((m) => m.round === rounds && m.slot === 0);
  const champion =
    finalMatch?.status === 'closed' ? [finalMatch.a, finalMatch.b].find((s) => s?.submissionId === finalMatch.winnerId) : null;
  const eliminated = tree
    .filter((m) => m.status === 'closed' && m.a && m.b)
    .sort((x, y) => (x.closedAt ?? '').localeCompare(y.closedAt ?? ''))
    .map((m) => ({ side: [m.a, m.b].find((s) => s?.submissionId !== m.winnerId)!, round: m.round }));

  const focused = focusId ? tree.find((m) => m.id === focusId) : null;
  const reviewing = reviewId ? matches.find((m) => m.id === reviewId) : null;

  return (
    <div ref={section} className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 id="arena-h" className="text-lg font-bold tracking-tight text-foreground">Arena</h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            A knockout bracket. Projects are seeded by overall score, so each first match is between projects of similar strength. In every
            battle the crowd gets one vote, and the result is {jw}% judges and {100 - jw}% votes.
          </p>
        </div>
        {data?.canManage &&
          !started &&
          (tree.length ? (
            <button
              type="button"
              onClick={generate}
              disabled={busy === 'generate'}
              className="h-9 px-4 rounded-full text-sm font-semibold border border-border/70 bg-card text-foreground hover:bg-muted/60 enabled:active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-60 shrink-0"
            >
              {busy === 'generate' ? <Loader2 className="size-3.5 animate-spin" aria-label="Building" /> : 'Rebuild matchups'}
            </button>
          ) : (
            <ColoredButton type="button" color="blue" size="lg" className="h-9" onClick={generate} disabled={busy === 'generate'}>
              {busy === 'generate' ? <Loader2 className="animate-spin" aria-label="Building" /> : 'Create matchups'}
            </ColoredButton>
          ))}
      </header>

      {message && (
        <p role={message.tone === 'error' ? 'alert' : 'status'} className={`text-sm ${message.tone === 'error' ? 'text-destructive' : 'text-foreground'}`}>
          {message.text}
        </p>
      )}

      {!data ? (
        <p className="text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin inline mr-2" aria-hidden />
          Loading the bracket
        </p>
      ) : tree.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-1">
          <p className="text-sm font-medium text-foreground">No bracket yet</p>
          <p className="text-sm text-muted-foreground">
            {data.canManage ? 'Create matchups once at least two projects have been judged.' : 'The bracket appears here once the organizers create the matchups.'}
          </p>
        </div>
      ) : (
        <>
          {champion && (
            <p className="inline-flex items-center gap-2 rounded-full bg-[#1E66F5]/10 text-[#1E66F5] px-4 py-1.5 text-sm font-semibold">
              <Trophy className="size-4" aria-hidden />
              Champion: {champion.teamName}
            </p>
          )}

          <Bracket matches={tree} focusId={focused?.id ?? null} liveId={liveInTree?.id ?? null} highlightIds={highlightIds} onFocus={setFocusId}>
            {focused && !liveInTree && (
              <MatchCard
                key={focused.id}
                m={focused}
                rounds={rounds}
                canManage={data.canManage}
                busy={busy === `start-${focused.id}`}
                onStart={() => start(focused.id)}
                onWatch={() => setReviewId(focused.id)}
                onBack={() => setFocusId(null)}
              />
            )}
          </Bracket>

          {extras && (
          <section aria-labelledby="out-h" className="space-y-2">
            <h3 id="out-h" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Eliminated{eliminated.length ? ` (${eliminated.length})` : ''}
            </h3>
            {eliminated.length === 0 ? (
              <p className="text-sm text-muted-foreground">No one is out yet.</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {eliminated.map(({ side, round }) => (
                  <li key={`${round}-${side.submissionId}`} className="rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs text-muted-foreground animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
                    <Link href={`/submissions/${side.submissionId}`} className="font-medium text-foreground hover:text-[#1E66F5]">
                      {side.teamName}
                    </Link>{' '}
                    · out in the {roundName(round, rounds).toLowerCase()}
                  </li>
                ))}
              </ul>
            )}
          </section>
          )}
        </>
      )}

      {extras && legacy.length > 0 && (
        <section aria-labelledby="old-h" className="space-y-2">
          <h3 id="old-h" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Earlier matches</h3>
          <ul className="space-y-1.5">
            {legacy.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-xs">
                <span className="truncate text-foreground">
                  {m.a?.teamName} <span className="text-muted-foreground">vs</span> {m.b?.teamName}
                  <span className="text-muted-foreground"> · won by {[m.a, m.b].find((s) => s?.submissionId === m.winnerId)?.teamName}</span>
                </span>
                <button type="button" onClick={() => setReviewId(m.id)} className="font-medium text-[#1E66F5] hover:underline shrink-0">
                  Read the debate
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data && live && <BattlePanel key={live.id} m={live} rounds={rounds} data={data} busy={busy} vote={vote} end={end} />}
      {data && !live && reviewing && <BattlePanel key={reviewing.id} m={reviewing} rounds={rounds} data={data} busy={busy} vote={vote} end={end} onClose={() => setReviewId(null)} />}
    </div>
  );
}
