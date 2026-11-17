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
  matchOpen: boolean;
  loaded: boolean;
}

const EMPTY: Feed = { turns: [], status: 'none', error: null, rounds: 3, canManage: false, matchOpen: false, loaded: false };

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
        matchOpen: d.matchOpen,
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
  const canRestart = feed.loaded && feed.canManage && feed.matchOpen && (feed.status === 'none' || feed.status === 'failed');

  return (
    <section aria-label="The debate" className="rounded-xl border border-border/70 bg-card overflow-hidden">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/60 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-foreground">
          <MessageSquare className="size-3.5 text-muted-foreground" aria-hidden />
          The debate
        </span>
        <span className="text-muted-foreground tabular-nums">
          {!feed.loaded
            ? 'Loading'
            : feed.status === 'done'
              ? 'Finished'
              : running
                ? feed.turns.length === 0
                  ? 'Starting'
                  : `Question ${round} of ${feed.rounds}`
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
        className={`overflow-y-auto bg-muted/20 px-4 py-4 space-y-3 ${tall ? 'max-h-[40vh]' : 'max-h-[26rem]'}`}
        aria-live="polite"
      >
        {!feed.loaded && (
          <p className="text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin inline mr-2" aria-hidden />
            Loading the debate
          </p>
        )}

        {feed.turns.map((t) => {
          if (t.role === 'moderator') {
            return (
              <div key={t.seq} className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
                <div className="mx-auto max-w-xl rounded-xl border border-border/70 bg-card px-4 py-3 text-center space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {t.kind === 'question' ? `Moderator · question ${t.round}` : t.kind === 'closing' ? 'Moderator · closing' : 'Moderator'}
                  </p>
                  <p className={`text-sm leading-relaxed text-foreground whitespace-pre-line ${t.kind === 'question' ? 'font-semibold' : ''}`}>{t.content}</p>
                </div>
              </div>
            );
          }
          const left = t.role === 'a';
          return (
            <div key={t.seq} className={`flex animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none ${left ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[90%] sm:max-w-[78%] rounded-xl px-4 py-3 space-y-1 ${
                  left ? 'bg-[#1E66F5]/10 border border-[#1E66F5]/20 rounded-tl-sm' : 'bg-card border border-border/70 rounded-tr-sm'
                }`}
              >
                <p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${left ? 'text-[#1E66F5]' : 'text-muted-foreground text-right'}`}>
                  {left ? nameA : nameB}
                </p>
                <p className="text-sm leading-relaxed text-foreground whitespace-pre-line">{t.content}</p>
              </div>
            </div>
          );
        })}

        {speaker && feed.loaded && (
          <div className={`flex ${speaker === 'a' ? 'justify-start' : speaker === 'b' ? 'justify-end' : 'justify-center'}`}>
            <div className="rounded-full border border-border/70 bg-card px-3 py-1.5 text-xs text-muted-foreground inline-flex items-center gap-2">
              {speaker === 'moderator' ? 'The moderator is writing' : `${speaker === 'a' ? nameA : nameB} is answering`}
              <Dots />
            </div>
          </div>
        )}

        {feed.loaded && feed.status === 'none' && feed.turns.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-6">This match has no debate.</p>
        )}
        {feed.status === 'failed' && (
          <div role="alert" className="mx-auto max-w-md rounded-xl border border-border/70 bg-card px-4 py-3 text-center space-y-0.5">
            <p className="text-sm font-medium text-foreground">{feed.turns.length ? 'The debate stopped early' : 'The debate did not run'}</p>
            {feed.error && <p className="text-xs text-muted-foreground">{feed.error}</p>}
          </div>
        )}
      </div>

      {canRestart && (
        <footer className="px-4 py-3 border-t border-border/60 flex items-center justify-between gap-3">
          <span className="text-xs text-destructive">{actionError}</span>
          <button
            type="button"
            onClick={start}
            disabled={busy}
            className="h-8 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-xs font-semibold active:scale-[0.97] transition-[background-color,transform] disabled:opacity-50"
          >
            {feed.status === 'failed' ? 'Restart the debate' : 'Start the debate'}
          </button>
        </footer>
      )}
    </section>
  );
}