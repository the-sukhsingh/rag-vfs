'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare } from 'lucide-react';
import type { BattleStatus, BattleTurn } from '@/lib/open-innovation/types';

interface Feed {
  turns: BattleTurn[];
  status: BattleStatus;
  error: string | null;
  rounds: number;
  canManage: boolean;
  loaded: boolean;
}

const EMPTY: Feed = { turns: [], status: 'none', error: null, rounds: 3, canManage: false, loaded: false };

/** Who speaks next, from how many turns are written. */
function nextSpeaker(count: number, rounds: number): 'moderator' | 'a' | 'b' | null {
  if (count > rounds * 3 + 1) return null;
  if (count === 0 || count === rounds * 3 + 1) return 'moderator';
  const slot = (count - 1) % 3;
  return slot === 0 ? 'moderator' : slot === 1 ? 'a' : 'b';
}

function Dots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((n) => (
        <span key={n} className="size-1.5 rounded-full bg-current opacity-60 animate-bounce motion-reduce:animate-none" style={{ animationDelay: `${n * 120}ms` }} />
      ))}
    </span>
  );
}

/**
 * The AI debate for one match, shown to everyone: the moderator's questions
 * and each project's answers, as they are written. Polls while the debate runs.
 */
export function BattleFeed({
  matchId,
  nameA,
  nameB,
  tall,
}: {
  matchId: string;
  nameA: string;
  nameB: string;
  /** Taller scroll area, for the full-screen stage */
  tall?: boolean;
}) {
  const [feed, setFeed] = useState<Feed>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const last = useRef(-1);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/arena/matches/${matchId}/turns?after=${last.current}`, { cache: 'no-store' });
      const d = await res.json();
      if (!d.success) return;
      if (d.turns.length > 0) last.current = d.turns[d.turns.length - 1].seq;
      setFeed((f) => ({
        turns: d.turns.length ? [...f.turns, ...d.turns] : f.turns,
        status: d.status,
        error: d.error,
        rounds: d.rounds,
        canManage: d.canManage,
        loaded: true,
      }));
    } catch {}
  }, [matchId]);

  // A different match starts a fresh transcript
  useEffect(() => {
    last.current = -1;
    stick.current = true;
    setFeed(EMPTY);
  }, [matchId]);

  const finished = feed.status === 'done' || feed.status === 'failed';
  useEffect(() => {
    load();
    if (finished) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 2500);
    return () => clearInterval(timer);
  }, [load, finished, matchId]);

  // Follow new turns unless the reader has scrolled up
  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [feed.turns.length, feed.status]);

  const start = async () => {
    setBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/arena/matches/${matchId}/debate`, { method: 'POST' });
      const d = await res.json();
      if (!d.success) setActionError(d.error ?? 'Could not start the debate.');
      else {
        last.current = -1;
        setFeed((f) => ({ ...f, turns: [], status: 'pending', error: null }));
      }
    } finally {
      setBusy(false);
      load();
    }
  };

  const running = feed.status === 'pending' || feed.status === 'running';
  const speaker = running ? nextSpeaker(feed.turns.length, feed.rounds) : null;
  const round = Math.min(feed.rounds, Math.max(1, ...feed.turns.map((t) => t.round)));

  return (
    <section aria-label="The debate" className="rounded-2xl border border-white/10 bg-black/30">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-white">
          <MessageSquare className="size-3.5" aria-hidden />
          The debate
        </span>
        <span className="text-neutral-400 tabular-nums">
          {!feed.loaded
            ? 'Loading'
            : feed.status === 'done'
              ? 'Finished'
              : running
                ? feed.turns.length === 0
                  ? 'Starting'
                  : `Round ${round} of ${feed.rounds}`
                : feed.status === 'failed'
                  ? 'Stopped'
                  : 'Not started'}
        </span>
      </header>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className={`overflow-y-auto px-4 py-4 space-y-3 ${tall ? 'max-h-[55vh]' : 'max-h-[26rem]'}`}
        aria-live="polite"
      >
        {!feed.loaded && (
          <p className="text-xs text-neutral-400">
            <Loader2 className="size-3.5 animate-spin inline mr-2" aria-hidden />
            Loading the debate
          </p>
        )}

        {feed.turns.map((t) => {
          if (t.role === 'moderator') {
            return (
              <div key={t.seq} className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
                <div className="mx-auto max-w-xl rounded-xl bg-white/[0.06] px-4 py-3 text-center space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                    {t.kind === 'question' ? `Moderator, question ${t.round}` : t.kind === 'closing' ? 'Moderator, closing' : 'Moderator'}
                  </p>
                  <p className={`text-sm leading-relaxed text-white whitespace-pre-line ${t.kind === 'question' ? 'font-semibold' : ''}`}>{t.content}</p>
                </div>
              </div>
            );
          }
          const left = t.role === 'a';
          return (
            <div key={t.seq} className={`flex animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none ${left ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 space-y-1 ${
                  left ? 'bg-sky-400/10 border border-sky-400/25 rounded-tl-sm' : 'bg-amber-400/10 border border-amber-400/25 rounded-tr-sm'
                }`}
              >
                <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${left ? 'text-sky-300' : 'text-amber-300 text-right'}`}>{left ? nameA : nameB}</p>
                <p className="text-sm leading-relaxed text-neutral-100 whitespace-pre-line">{t.content}</p>
              </div>
            </div>
          );
        })}

        {speaker && feed.loaded && (
          <div className={`flex ${speaker === 'a' ? 'justify-start' : speaker === 'b' ? 'justify-end' : 'justify-center'}`}>
            <div className="rounded-full bg-white/[0.06] px-3 py-1.5 text-xs text-neutral-300 inline-flex items-center gap-2">
              {speaker === 'moderator' ? 'The moderator is writing' : `${speaker === 'a' ? nameA : nameB} is answering`}
              <Dots />
            </div>
          </div>
        )}

        {feed.loaded && feed.status === 'none' && feed.turns.length === 0 && (
          <p className="text-xs text-neutral-400 text-center py-4">This match has no debate.</p>
        )}
        {feed.status === 'failed' && (
          <p role="alert" className="text-xs text-red-300 text-center py-2">
            The debate stopped: {feed.error ?? 'unknown error'}
          </p>
        )}
      </div>

      {feed.loaded && feed.canManage && (feed.status === 'none' || feed.status === 'failed') && (
        <footer className="px-4 py-3 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-xs text-red-300">{actionError}</span>
          <button
            type="button"
            onClick={start}
            disabled={busy}
            className="h-8 px-3 rounded-full bg-white text-neutral-950 text-xs font-semibold hover:bg-neutral-200 active:scale-[0.97] transition-[background-color,transform] disabled:opacity-50"
          >
            {feed.status === 'failed' ? 'Restart the debate' : 'Start the debate'}
          </button>
        </footer>
      )}
    </section>
  );
}
