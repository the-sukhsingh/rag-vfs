'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { Check, ExternalLink, Loader2, Trophy, X } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';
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
        {won && <Trophy className="size-3.5 shrink-0 text-[#1E66F5] dark:text-blue-400" aria-hidden />}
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
        <Morph>{caption}</Morph>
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
          <p className="text-xs text-muted-foreground">The organizers will start this battle. Voting opens when they do.</p>
        ))}
      {m.status === 'pending' && <p className="text-xs text-muted-foreground">This match is waiting for the earlier matches to finish.</p>}
      {m.status === 'bye' && <p className="text-xs text-muted-foreground">{winner?.teamName} has a bye and moves straight to the next round.</p>}
      {m.status === 'closed' && (
        <div className="space-y-2">
          {winner && (
            <p className="text-xs text-foreground inline-flex items-center gap-1.5">
              <Trophy className="size-3.5 text-[#1E66F5] dark:text-blue-400" aria-hidden />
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
          <button type="button" onClick={onWatch} className="text-xs font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
            See the full result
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

/** One project in its own column: who they are, their links, and either the vote or the result. */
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
    <div className="p-5 xl:p-6 space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-3 min-h-5">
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
          className="block text-base font-semibold tracking-tight text-foreground hover:text-[#1E66F5] dark:hover:text-blue-400 truncate transition-colors duration-150"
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

/**
 * The battle, full screen over the bracket: project A in the left column, project B
 * in the right, each pinned to the top, and the vote, comparison and result in the centre.
 */
function BattlePanel({
  m,
  rounds,
  data,
  busy,
  vote,
  end,
  retryCard,
  onClose,
}: {
  m: ArenaMatch;
  rounds: number;
  data: ArenaData;
  busy: string | null;
  vote: (id: string, side: Which) => void;
  end: (id: string) => void;
  retryCard: (id: string) => void;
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
          {live && (
            <span className="hidden xl:inline text-xs text-muted-foreground">
              One vote per person · {m.judgeWeight}% judges, {100 - m.judgeWeight}% votes
            </span>
          )}
          {live && data.canManage && (
            <button
              type="button"
              onClick={() => (confirm ? end(m.id) : setConfirm(true))}
              disabled={busy === `end-${m.id}`}
              className={`h-8 px-4 rounded-full text-xs font-semibold border enabled:active:scale-[0.96] transition-[background-color,border-color,transform] duration-150 disabled:opacity-50 ${
                confirm
                  ? 'bg-destructive border-destructive text-white hover:bg-destructive/90'
                  : 'bg-neutral-900 border-neutral-700/60 text-neutral-100 hover:bg-neutral-800 dark:border-white/15'
              }`}
            >
              <Morph>{confirm ? (m.tiebreakEndsAt ? 'Confirm: end the re-vote' : 'Confirm: end the battle') : m.tiebreakEndsAt ? 'End the re-vote and pick the winner' : 'End battle and pick the winner'}</Morph>
            </button>
          )}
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

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain grid grid-cols-1 sm:grid-cols-2 content-start lg:content-stretch lg:overflow-hidden lg:grid-cols-[17rem_minmax(0,1fr)_17rem] xl:grid-cols-[19rem_minmax(0,1fr)_19rem] 2xl:grid-cols-[21rem_minmax(0,1fr)_21rem]">
        <aside aria-label="Project A" className="order-1 border-b sm:border-r lg:border-b-0 border-border/60 lg:overflow-y-auto lg:overscroll-contain">
          <Fighter side={m.a} match={m} which="a" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
        </aside>

        <main className="order-3 sm:col-span-2 lg:order-2 lg:col-span-1 min-w-0 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
          <div className="max-w-3xl mx-auto px-5 sm:px-8 py-8 space-y-8">
            {live && m.tiebreakEndsAt && <TiebreakBanner endsAt={m.tiebreakEndsAt} />}
            {live && <VoteBar m={m} signedIn={data.signedIn} />}
            {!live && <Reveal m={m} />}
            <Comparison m={m} canManage={data.canManage} busy={busy === `card-${m.id}`} onRetry={() => retryCard(m.id)} />
            {!live && m.a.judgeBreakdown && m.b.judgeBreakdown && <JudgeBreakdown a={m.a} b={m.b} />}
          </div>
        </main>

        <aside aria-label="Project B" className="order-2 lg:order-3 border-b lg:border-b-0 lg:border-l border-border/60 lg:overflow-y-auto lg:overscroll-contain">
          <Fighter side={m.b} match={m} which="b" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
        </aside>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Vote, comparison and result ---------- */

const pct = (x: number, y: number) => (x + y > 0 ? Math.round((x / (x + y)) * 100) : 50);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{children}</p>
);

/** A two-sided bar: project A from the left in blue, project B from the right in grey. */
function SplitBar({ a, empty }: { a: number; empty?: boolean }) {
  return (
    <div className="flex h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden>
      {!empty && (
        <>
          <div className={`h-full ${SIDE.a.bar} transition-[width] duration-500 ease-out`} style={{ width: `${a}%` }} />
          <div className={`h-full flex-1 ${SIDE.b.bar}`} />
        </>
      )}
    </div>
  );
}

function Countdown({ endsAt }: { endsAt: string }) {
  const [left, setLeft] = useState(() => Math.max(0, Date.parse(endsAt) - Date.now()));
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Date.parse(endsAt) - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  const s = Math.ceil(left / 1000);
  return <span className="font-mono tabular-nums">{left === 0 ? 'Ending' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}</span>;
}

function TiebreakBanner({ endsAt }: { endsAt: string }) {
  return (
    <div role="status" className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 space-y-0.5">
      <p className="text-sm font-semibold text-foreground">Sudden death: too close to call</p>
      <p className="text-sm text-muted-foreground">
        The first result was a near tie, so everyone votes again from scratch. The re-vote decides it. Time left: <Countdown endsAt={endsAt} />
      </p>
    </div>
  );
}

/**
 * The live vote bar. The server sends the tally only to organizers, to the two teams, and to
 * people who have already voted, so a vote is never swayed by the running count.
 */
function VoteBar({ m, signedIn }: { m: ArenaMatch; signedIn: boolean }) {
  const v = m.liveVotes;
  const total = v ? v.a + v.b : 0;
  const a = v ? pct(v.a, v.b) : 50;
  return (
    <section aria-label="Live vote" className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <SectionLabel>Live vote</SectionLabel>
        {v && <Morph className="text-xs text-muted-foreground tabular-nums">{`${total} ${total === 1 ? 'vote' : 'votes'}`}</Morph>}
      </div>
      {v ? (
        <>
          <SplitBar a={a} empty={total === 0} />
          <div className="flex items-start justify-between gap-4 text-sm">
            <p className="min-w-0 text-foreground">
              <span className="font-semibold truncate block">{m.a!.teamName}</span>
              <Morph className="font-mono tabular-nums text-muted-foreground text-xs">{total ? `${a}% · ${v.a}` : '–'}</Morph>
            </p>
            <p className="min-w-0 text-right text-foreground">
              <span className="font-semibold truncate block">{m.b!.teamName}</span>
              <Morph className="font-mono tabular-nums text-muted-foreground text-xs">{total ? `${100 - a}% · ${v.b}` : '–'}</Morph>
            </p>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          {signedIn
            ? 'Cast your vote to see the live tally. It stays hidden until you vote, so the crowd can’t sway you.'
            : 'Sign in and vote to see the live tally.'}
        </p>
      )}
    </section>
  );
}

/** The head-to-head card: where each project leads, and what they share. */
function Comparison({ m, canManage, busy, onRetry }: { m: ArenaMatch; canManage: boolean; busy: boolean; onRetry: () => void }) {
  const card = m.card;
  const writing = m.cardStatus === 'pending';
  const failed = m.cardStatus === 'failed';
  const list = (items: string[]) => (
    <ul className="space-y-2">
      {items.length === 0 && <li className="text-sm text-muted-foreground">Nothing stood out on this side.</li>}
      {items.map((t, i) => (
        <li key={i} className="text-sm leading-relaxed text-foreground/90 [text-wrap:pretty]">
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Head to head" className="space-y-3">
      <SectionLabel>Head to head</SectionLabel>
      {card ? (
        <div className="space-y-3 animate-in fade-in-0 slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
          <div className="grid sm:grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/70 bg-border/70">
            {[
              { side: 'a' as const, name: m.a!.teamName, items: card.aLeads },
              { side: 'b' as const, name: m.b!.teamName, items: card.bLeads },
            ].map((c) => (
              <div key={c.side} className="bg-card p-4 space-y-2.5 min-w-0">
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                  <span className={`size-1.5 rounded-full ${SIDE[c.side].dot}`} aria-hidden />
                  <span className="truncate">{c.name} leads on</span>
                </p>
                {list(c.items)}
              </div>
            ))}
          </div>
          {card.common && (
            <p className="text-sm text-muted-foreground [text-wrap:pretty]">
              <span className="font-medium text-foreground">Both: </span>
              {card.common}
            </p>
          )}
        </div>
      ) : writing ? (
        <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
          <Loader2 className="size-3.5 animate-spin" aria-hidden />
          Writing the comparison
        </p>
      ) : failed ? (
        <div role="alert" className="space-y-2">
          <p className="text-sm text-foreground">The comparison could not be written.</p>
          {m.cardError && <p className="text-sm text-muted-foreground">{m.cardError}</p>}
          {canManage && m.status === 'open' && (
            <ColoredButton type="button" color="blue" size="default" onClick={onRetry} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" aria-label="Retrying" /> : 'Try again'}
            </ColoredButton>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{m.status === 'open' ? 'The comparison will appear here.' : 'This match has no comparison.'}</p>
      )}
    </section>
  );
}

/** After the vote closes: the judges and the audience side by side, then the combined result. */
function Reveal({ m }: { m: ArenaMatch }) {
  const { a, b } = m;
  if (!a || !b || m.status !== 'closed') return null;
  const judgeA = pct(a.judgeScore ?? 0, b.judgeScore ?? 0);
  const voteA = pct(a.votes ?? 0, b.votes ?? 0);
  const noVotes = (a.votes ?? 0) + (b.votes ?? 0) === 0;
  const lead = (x: number) => (x === 50 ? null : x > 50 ? a.teamName : b.teamName);
  const judgesLead = lead(judgeA);
  const crowdLead = noVotes ? null : lead(voteA);
  const rows = [
    { label: 'Judges', a: judgeA, note: `${a.judgeScore ?? '–'} to ${b.judgeScore ?? '–'}`, empty: false },
    { label: m.decidedByTiebreak ? 'Audience (re-vote)' : 'Audience', a: voteA, note: `${a.votes ?? 0} to ${b.votes ?? 0}`, empty: noVotes },
    { label: 'Result', a: Math.round(a.combined ?? 50), note: m.decidedByTiebreak ? 'decided by the re-vote' : `${m.judgeWeight}% judges, ${100 - m.judgeWeight}% votes`, empty: false },
  ];
  return (
    <section aria-label="Result" className="space-y-4 animate-in fade-in-0 slide-in-from-bottom-1 duration-500 motion-reduce:animate-none">
      <SectionLabel>The reveal</SectionLabel>
      {judgesLead && crowdLead && judgesLead !== crowdLead && (
        <p className="text-sm font-medium text-foreground">
          Split decision: the judges favored {judgesLead}, the audience favored {crowdLead}.
        </p>
      )}
      {m.decidedByTiebreak && <p className="text-sm text-muted-foreground">The first result was too close to call, so a sudden-death re-vote decided it.</p>}
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="font-semibold text-foreground">{r.label}</span>
              <span className="text-muted-foreground tabular-nums">{r.note}</span>
            </div>
            <SplitBar a={r.a} empty={r.empty} />
            <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
              <span>{r.empty ? '–' : `${a.teamName} ${r.a}%`}</span>
              <span>{r.empty ? '–' : `${b.teamName} ${100 - r.a}%`}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Each judge's own marks. Only sent once the final has been decided. */
function JudgeBreakdown({ a, b }: { a: MatchSide; b: MatchSide }) {
  const rows = a.judgeBreakdown!.map((j, i) => ({ judge: j.judge, a: j.score, b: b.judgeBreakdown![i]?.score ?? null }));
  return (
    <section aria-label="Judges' breakdown" className="space-y-2">
      <SectionLabel>Judges’ breakdown</SectionLabel>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-muted-foreground text-left">
            <th scope="col" className="py-1.5 pr-3 font-medium">Judge</th>
            <th scope="col" className="py-1.5 px-3 font-medium text-right truncate max-w-[10rem]">{a.teamName}</th>
            <th scope="col" className="py-1.5 pl-3 font-medium text-right truncate max-w-[10rem]">{b.teamName}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.judge} className="border-t border-border/60">
              <th scope="row" className="py-1.5 pr-3 text-left font-normal text-foreground">{r.judge}</th>
              <td className={`py-1.5 px-3 text-right font-mono tabular-nums ${r.a != null && r.b != null && r.a > r.b ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>{r.a ?? '–'}</td>
              <td className={`py-1.5 pl-3 text-right font-mono tabular-nums ${r.a != null && r.b != null && r.b > r.a ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>{r.b ?? '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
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
  const [loadFailed, setLoadFailed] = useState(false);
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
      if (d.success) {
        setData(d);
        setLoadFailed(false);
      } else setLoadFailed(true);
    } catch {
      setLoadFailed(true);
    }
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
      if (d.cardError) setMessage({ tone: 'error', text: d.cardError });
    }
  };

  const end = (id: string) => post(`end-${id}`, `/api/arena/matches/${id}/close`);
  const retryCard = (id: string) => post(`card-${id}`, `/api/arena/matches/${id}/comparison`);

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
            battle the crowd gets one vote, and the result is {jw}% judges and {100 - jw}% votes. Judge scores stay hidden until the battle ends, and a near tie goes to a sudden-death re-vote.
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
          {loadFailed ? 'Couldn’t reach the bracket yet. Trying again…' : 'Loading the bracket'}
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
            <p className="inline-flex items-center gap-2 rounded-full bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400 px-4 py-1.5 text-sm font-semibold">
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
                    <Link href={`/submissions/${side.submissionId}`} className="font-medium text-foreground hover:text-[#1E66F5] dark:hover:text-blue-400">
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
                <button type="button" onClick={() => setReviewId(m.id)} className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline shrink-0">
                  See the result
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data && live && <BattlePanel key={live.id} m={live} rounds={rounds} data={data} busy={busy} vote={vote} end={end} retryCard={retryCard} />}
      {data && !live && reviewing && <BattlePanel key={reviewing.id} m={reviewing} rounds={rounds} data={data} busy={busy} vote={vote} end={end} retryCard={retryCard} onClose={() => setReviewId(null)} />}
    </div>
  );
}
