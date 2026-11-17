'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronLeft, ChevronRight, ExternalLink, Loader2, Maximize2, Minimize2, Trophy } from 'lucide-react';
import { BattleFeed } from '@/components/open-innovation/battle-feed';
import type { Hackathon } from '@/lib/hackathon-types';
import type { ArenaMatch, MatchSide } from '@/lib/open-innovation/types';

interface ArenaData {
  matches: ArenaMatch[];
  signedIn: boolean;
  canManage: boolean;
}

type Which = 'a' | 'b';

const ACCENT: Record<Which, { text: string; bar: string; button: string; ring: string }> = {
  a: {
    text: 'text-sky-300',
    bar: 'bg-sky-400',
    button: 'bg-sky-500 hover:bg-sky-400 text-white',
    ring: 'border-sky-400/60 bg-sky-400/10',
  },
  b: {
    text: 'text-amber-300',
    bar: 'bg-amber-400',
    button: 'bg-amber-500 hover:bg-amber-400 text-neutral-950',
    ring: 'border-amber-400/60 bg-amber-400/10',
  },
};

/** One competitor on the live stage. */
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
  const mine = match.myVote === which;
  const accent = ACCENT[which];
  return (
    <div
      className={`flex flex-col gap-4 rounded-2xl border p-5 sm:p-6 min-w-0 transition-colors duration-300 ${
        mine ? accent.ring : 'border-white/10 bg-white/[0.03]'
      } ${which === 'b' ? 'md:text-right md:items-end' : ''}`}
    >
      <div className="space-y-1.5 min-w-0 max-w-full">
        <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${accent.text}`}>{which === 'a' ? 'Corner A' : 'Corner B'}</p>
        <Link
          href={`/submissions/${side.submissionId}`}
          className="block text-2xl sm:text-3xl font-extrabold tracking-tight text-white hover:underline underline-offset-4 decoration-white/30 truncate [text-wrap:balance]"
        >
          {side.teamName}
        </Link>
      </div>
      <p className="text-sm text-neutral-300 leading-relaxed line-clamp-4 [text-wrap:pretty]">{side.pitch}</p>
      <div className="flex items-center gap-4 text-xs text-neutral-400">
        <a href={side.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
          Demo <ExternalLink className="size-3" aria-hidden />
        </a>
        <a href={side.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
          Code <ExternalLink className="size-3" aria-hidden />
        </a>
      </div>

      <div className="mt-auto w-full pt-2">
        {match.ownMatch ? (
          <p className="min-h-11 inline-flex items-center text-xs text-neutral-400">Your project is in this match, so you cannot vote.</p>
        ) : match.myVote ? (
          <div className={`h-11 inline-flex items-center gap-1.5 text-sm ${mine ? `${accent.text} font-semibold` : 'text-neutral-500'}`}>
            {mine && <Check className="size-4" aria-hidden />}
            {mine ? 'Your vote is in' : '\u00a0'}
          </div>
        ) : (
          <button
            type="button"
            disabled={voting || !signedIn}
            onClick={() => onVote(which)}
            aria-label={`Vote for ${side.teamName}`}
            className={`h-11 w-full rounded-xl text-sm font-bold active:scale-[0.97] transition-[background-color,transform,opacity] duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${
              signedIn ? accent.button : 'bg-white/10 text-neutral-300'
            }`}
          >
            {signedIn ? `Vote ${side.teamName}` : 'Sign in to vote'}
          </button>
        )}
      </div>
    </div>
  );
}

/** Organizer-only live tally: one bar per project, growing left to right with its share of the votes. */
function LiveVotes({ m }: { m: ArenaMatch }) {
  const live = m.liveVotes ?? { a: 0, b: 0 };
  const total = live.a + live.b;
  const rows: { key: Which; name: string; n: number }[] = [
    { key: 'a', name: m.a.teamName, n: live.a },
    { key: 'b', name: m.b.teamName, n: live.b },
  ];
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-3" role="group" aria-label="Live votes">
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
          <span className="relative flex size-2" aria-hidden>
            <span className="absolute inline-flex size-full rounded-full bg-red-500 opacity-60 animate-ping motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-red-500" />
          </span>
          Live votes, organizers only
        </span>
        <span className="text-neutral-400 tabular-nums">
          {total} {total === 1 ? 'vote' : 'votes'}
        </span>
      </div>
      {rows.map((r) => {
        const pct = total ? Math.round((r.n / total) * 100) : 0;
        return (
          <div key={r.key} className="grid grid-cols-[minmax(0,8rem)_1fr_auto] items-center gap-3 text-xs">
            <span className="truncate text-neutral-200">{r.name}</span>
            <div className="h-3.5 rounded-full bg-white/10 overflow-hidden">
              <div className={`h-full rounded-full ${ACCENT[r.key].bar} transition-[width] duration-500 ease-out`} style={{ width: `${pct}%` }} />
            </div>
            <span className="font-mono tabular-nums text-neutral-300 w-16 text-right">
              {r.n} · {pct}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * The live match. The stage zooms in as it scrolls into view, and the
 * full-screen button zooms it to fill the window.
 */
function Stage({
  matches,
  data,
  busy,
  vote,
  close,
  hackathonName,
  judgeWeight,
}: {
  matches: ArenaMatch[];
  data: ArenaData;
  busy: string | null;
  vote: (id: string, side: Which) => void;
  close: (id: string) => void;
  hackathonName: string;
  judgeWeight: number;
}) {
  const [index, setIndex] = useState(0);
  const [focus, setFocus] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const i = Math.min(index, matches.length - 1);
  const m = matches[i];

  // Zoom in the first time the stage is mostly on screen
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  useEffect(() => {
    if (!focus) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setFocus(false);
    document.addEventListener('keydown', esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = prev;
    };
  }, [focus]);

  const go = (d: number) => setIndex((n) => (Math.min(n, matches.length - 1) + d + matches.length) % matches.length);

  return (
    <div
      className={
        focus
          ? 'fixed inset-0 z-[60] overflow-y-auto bg-neutral-950 px-4 sm:px-10 py-6 sm:py-10 animate-in fade-in-0 zoom-in-95 duration-300'
          : ''
      }
    >
      <div
        ref={ref}
        className={`relative overflow-hidden text-white bg-neutral-950 ${focus ? 'max-w-6xl mx-auto' : 'rounded-3xl border border-white/10 shadow-2xl'} transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none ${
          seen ? 'scale-100 opacity-100' : 'scale-90 opacity-0 motion-reduce:scale-100 motion-reduce:opacity-100'
        }`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_20%_0%,rgba(56,189,248,0.16),transparent),radial-gradient(60%_80%_at_80%_0%,rgba(251,191,36,0.14),transparent)]"
        />
        <div className="relative p-4 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-red-500/15 text-red-300 text-[11px] font-bold uppercase tracking-widest">
                <span className="relative flex size-1.5" aria-hidden>
                  <span className="absolute inline-flex size-full rounded-full bg-red-400 opacity-70 animate-ping motion-reduce:animate-none" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-red-400" />
                </span>
                Live
              </span>
              <span className="text-xs text-neutral-400 truncate">{hackathonName}</span>
            </div>
            <div className="flex items-center gap-2">
              {matches.length > 1 && (
                <div className="flex items-center gap-1 text-xs text-neutral-300">
                  <button type="button" onClick={() => go(-1)} aria-label="Previous match" className="size-8 grid place-items-center rounded-full hover:bg-white/10 active:scale-90 transition-[background-color,transform]">
                    <ChevronLeft className="size-4" aria-hidden />
                  </button>
                  <span className="tabular-nums w-14 text-center">
                    {i + 1} of {matches.length}
                  </span>
                  <button type="button" onClick={() => go(1)} aria-label="Next match" className="size-8 grid place-items-center rounded-full hover:bg-white/10 active:scale-90 transition-[background-color,transform]">
                    <ChevronRight className="size-4" aria-hidden />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setFocus((v) => !v)}
                aria-label={focus ? 'Leave full screen' : 'Zoom in to full screen'}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 text-xs font-medium text-neutral-200 hover:bg-white/10 active:scale-[0.97] transition-[background-color,transform]"
              >
                {focus ? <Minimize2 className="size-3.5" aria-hidden /> : <Maximize2 className="size-3.5" aria-hidden />}
                {focus ? 'Exit' : 'Zoom in'}
              </button>
            </div>
          </div>

          {/* Keyed so each match zooms in as you page through them */}
          <div key={m.id} className="space-y-5 animate-in fade-in-0 zoom-in-95 duration-300 motion-reduce:animate-none">
            <div className="grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-4 items-stretch">
              <Fighter side={m.a} match={m} which="a" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
              <div className="flex md:flex-col items-center justify-center gap-3" aria-hidden>
                <span className="hidden md:block w-px flex-1 bg-gradient-to-b from-transparent via-white/20 to-transparent" />
                <span className="size-14 grid place-items-center rounded-full border border-white/20 bg-white/5 text-lg font-black italic tracking-tight">VS</span>
                <span className="hidden md:block w-px flex-1 bg-gradient-to-b from-transparent via-white/20 to-transparent" />
              </div>
              <Fighter side={m.b} match={m} which="b" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
            </div>

            <BattleFeed matchId={m.id} nameA={m.a.teamName} nameB={m.b.teamName} tall={focus} />

            {data.canManage && <LiveVotes m={m} />}

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
              <span>
                One vote per match. Final result: {judgeWeight}% judges, {100 - judgeWeight}% votes. Judge scores stay hidden until voting closes.
              </span>
              {data.canManage && (
                <button
                  type="button"
                  onClick={() => close(m.id)}
                  disabled={busy === `close-${m.id}`}
                  className="h-8 px-3 rounded-full bg-white text-neutral-950 font-semibold hover:bg-neutral-200 active:scale-[0.97] transition-[background-color,transform] disabled:opacity-50"
                >
                  Close voting
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A finished match as one scoreboard row. */
function ResultRow({ m }: { m: ArenaMatch }) {
  const [debate, setDebate] = useState(false);
  const cell = (s: MatchSide) => {
    const won = m.winnerId === s.submissionId;
    return (
      <div className={`min-w-0 rounded-xl border p-3 space-y-1 ${won ? 'border-[#1E66F5]/60 bg-[#1E66F5]/5' : 'border-border/70 bg-card/60'}`}>
        <div className="flex items-center justify-between gap-2">
          <Link href={`/submissions/${s.submissionId}`} className="text-sm font-semibold text-foreground hover:text-[#1E66F5] truncate">
            {s.teamName}
          </Link>
          {won && (
            <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-[#1E66F5] text-white text-[11px] font-medium shrink-0">
              <Trophy className="size-3" aria-hidden />
              Winner
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground tabular-nums">
          Judges {s.judgeScore ?? '–'} · Votes {s.votes ?? 0} · Result <span className="font-semibold text-foreground">{s.combined ?? '–'}%</span>
        </p>
      </div>
    );
  };
  return (
    <article className="space-y-2">
      <div className="grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 items-center">
        {cell(m.a)}
        <span className="text-xs font-semibold text-muted-foreground text-center" aria-hidden>
          vs
        </span>
        {cell(m.b)}
      </div>
      <button
        type="button"
        onClick={() => setDebate((v) => !v)}
        aria-expanded={debate}
        className="text-xs font-medium text-[#1E66F5] hover:underline rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E66F5]/50"
      >
        {debate ? 'Hide the debate' : 'Read the debate'}
      </button>
      {debate && <BattleFeed matchId={m.id} nameA={m.a.teamName} nameB={m.b.teamName} />}
    </article>
  );
}

export function ArenaBoard({ hackathon }: { hackathon: Hackathon }) {
  const hackathonId = hackathon.id;
  const [data, setData] = useState<ArenaData | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/arena?hackathonId=${encodeURIComponent(hackathonId)}`, { cache: 'no-store' });
    const d = await res.json();
    if (d.success) setData(d);
  }, [hackathonId]);

  useEffect(() => {
    setData(null);
    load();
    // Keep matches and (for organizers) live vote counts fresh while the tab is visible
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 3000);
    return () => clearInterval(timer);
  }, [load]);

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
    if (d?.success) setMessage({ tone: 'info', text: `${d.created} new ${d.created === 1 ? 'match' : 'matches'} created.` });
  };

  const live = data?.matches.filter((m) => m.status === 'open') ?? [];
  const closed = data?.matches.filter((m) => m.status === 'closed') ?? [];

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 id="arena-h" className="text-sm font-semibold text-foreground">Arena</h2>
          <p className="text-sm text-muted-foreground max-w-2xl">Projects with similar judge profiles go head to head. The crowd gets one vote per match.</p>
        </div>
        {data?.canManage && (
          <button
            type="button"
            onClick={generate}
            disabled={busy === 'generate'}
            className="h-9 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-60 shrink-0"
          >
            {busy === 'generate' ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : 'Create matchups'}
          </button>
        )}
      </header>

      {message && (
        <p role={message.tone === 'error' ? 'alert' : 'status'} className={`text-sm ${message.tone === 'error' ? 'text-destructive' : 'text-foreground'}`}>
          {message.text}
        </p>
      )}

      {!data ? (
        <p className="text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin inline mr-2" aria-hidden />
          Loading matches
        </p>
      ) : data.matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-1">
          <p className="text-sm font-medium text-foreground">No matches yet</p>
          <p className="text-sm text-muted-foreground">
            {data.canManage ? 'Create matchups once at least two projects have been judged.' : 'Matches appear here once the organizers pair the judged projects.'}
          </p>
        </div>
      ) : (
        <>
          {live.length > 0 ? (
            <Stage
              matches={live}
              data={data}
              busy={busy}
              vote={vote}
              close={(id) => post(`close-${id}`, `/api/arena/matches/${id}/close`)}
              hackathonName={hackathon.name}
              judgeWeight={hackathon.config.arena.judgeWeight}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center space-y-1">
              <p className="text-sm font-medium text-foreground">No live match right now</p>
              <p className="text-sm text-muted-foreground">The stage lights up when a match opens. Finished matches are below.</p>
            </div>
          )}
          {closed.length > 0 && (
            <section className="space-y-3" aria-labelledby="closed-h">
              <h3 id="closed-h" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Results</h3>
              {closed.map((m) => (
                <ResultRow key={m.id} m={m} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
