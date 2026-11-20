'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';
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

/** Merge by seq, so overlapping polls (or React running an effect twice) never duplicate a turn. */
function mergeTurns(prev: BattleTurn[], next: BattleTurn[]): BattleTurn[] {
  if (!next.length) return prev;
  const bySeq = new Map(prev.map((t) => [t.seq, t]));
  for (const t of next) bySeq.set(t.seq, t);
  return [...bySeq.values()].sort((x, y) => x.seq - y.seq);
}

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
        <span key={n} className="size-1 rounded-full bg-current opacity-60 animate-bounce motion-reduce:animate-none" style={{ animationDelay: `${n * 120}ms` }} />
      ))}
    </span>
  );
}

const enter = 'animate-in fade-in-0 slide-in-from-bottom-1 duration-300 motion-reduce:animate-none';

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{children}</p>;
}

/** One project's answer to a question, or its placeholder while it is being written. */
function Answer({
  turn,
  name,
  side,
  writing,
  stopped,
}: {
  turn: BattleTurn | undefined;
  name: string;
  side: 'a' | 'b';
  writing: boolean;
  stopped: boolean;
}) {
  return (
    <div className="bg-card p-5 space-y-2 min-w-0">
      <p className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
        <span className={`size-1.5 rounded-full ${side === 'a' ? 'bg-[#1E66F5]' : 'bg-foreground/60'}`} aria-hidden />
        <span className="truncate">{name}</span>
      </p>
      {turn ? (
        <p className={`text-sm leading-relaxed text-foreground/90 whitespace-pre-line [text-wrap:pretty] ${enter}`}>{turn.content}</p>
      ) : (
        <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
          {writing ? (
            <>
              Answering <Dots />
            </>
          ) : stopped ? (
            'No answer'
          ) : (
            'Waiting for its turn'
          )}
        </p>
      )}
    </div>
  );
}

/**
 * The AI debate for one match, shown to everyone. Each question sits above both
 * projects' answers, side by side, so they read as a comparison. Polls while it runs.
 * With `fill`, it takes its parent's height and scrolls inside.
 */
export function BattleFeed({
  matchId,
  nameA,
  nameB,
  fill,
}: {
  matchId: string;
  nameA: string;
  nameB: string;
  fill?: boolean;
}) {
  const [feed, setFeed] = useState<Feed>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const last = useRef(-1);
  // Bumped on a new match or a restart, so a response from before it is dropped
  const generation = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  const load = useCallback(async () => {
    const gen = generation.current;
    try {
      const res = await fetch(`/api/arena/matches/${matchId}/turns?after=${last.current}`, { cache: 'no-store' });
      const d = await res.json();
      if (!d.success || gen !== generation.current) return;
      const turns: BattleTurn[] = d.turns ?? [];
      for (const t of turns) last.current = Math.max(last.current, t.seq);
      setFeed((f) => ({
        turns: mergeTurns(f.turns, turns),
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
    generation.current++;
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
  }, [load, finished]);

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
        generation.current++;
        last.current = -1;
        setFeed((f) => ({ ...f, turns: [], status: 'pending', error: null }));
      }
    } finally {
      setBusy(false);
      load();
    }
  };

  const running = feed.status === 'pending' || feed.status === 'running';
  const stopped = feed.status === 'failed';
  const speaker = running ? nextSpeaker(feed.turns.length, feed.rounds) : null;
  const at = (seq: number) => feed.turns.find((t) => t.seq === seq);
  const intro = feed.turns.find((t) => t.kind === 'intro');
  const closing = feed.turns.find((t) => t.kind === 'closing');
  const rounds = Array.from({ length: feed.rounds }, (_, i) => ({
    n: i + 1,
    q: at(1 + i * 3),
    a: at(2 + i * 3),
    b: at(3 + i * 3),
  })).filter((r) => r.q);
  const answered = rounds.filter((r) => r.a && r.b).length;
  const current = Math.min(feed.rounds, Math.max(1, rounds.length));
  const canRestart = feed.loaded && feed.canManage && feed.matchOpen && (feed.status === 'none' || stopped);

  const statusText = !feed.loaded
    ? 'Loading'
    : feed.status === 'done'
      ? 'Finished'
      : running
        ? feed.turns.length === 0
          ? 'Starting'
          : `Question ${current} of ${feed.rounds}`
        : stopped
          ? 'Stopped'
          : 'Not started';

  return (
    <section aria-label="The debate" className={`flex flex-col ${fill ? 'lg:h-full lg:min-h-0' : ''}`}>
      <header className="flex items-center justify-between gap-4 px-5 sm:px-8 h-12 border-b border-border/60 shrink-0">
        <h2 className="text-sm font-semibold text-foreground">The debate</h2>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1" aria-hidden>
            {Array.from({ length: feed.rounds }, (_, i) => (
              <span key={i} className={`h-1 w-5 rounded-full transition-colors duration-300 ${i < answered ? 'bg-[#1E66F5]' : 'bg-border'}`} />
            ))}
          </span>
          <Morph className="text-xs text-muted-foreground tabular-nums">{statusText}</Morph>
        </div>
      </header>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className={fill ? 'lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain' : 'max-h-[32rem] overflow-y-auto overscroll-contain'}
        aria-live="polite"
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-10">
          {!feed.loaded && (
            <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
              Loading the debate
            </p>
          )}

          {intro && (
            <div className={`space-y-2 ${enter}`}>
              <Label>Opening</Label>
              <p className="text-[15px] leading-relaxed text-muted-foreground whitespace-pre-line max-w-[70ch] [text-wrap:pretty]">{intro.content}</p>
            </div>
          )}

          {rounds.map((r) => (
            <article key={r.n} className={`space-y-4 ${enter}`}>
              <div className="space-y-1.5">
                <Label>
                  Question {r.n} of {feed.rounds}
                </Label>
                <h3 className="text-base sm:text-lg font-semibold tracking-[-0.01em] leading-snug text-foreground max-w-[70ch] [text-wrap:balance]">
                  {r.q!.content}
                </h3>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/70 bg-border/70">
                <Answer turn={r.a} name={nameA} side="a" writing={!r.a && speaker === 'a'} stopped={stopped} />
                <Answer turn={r.b} name={nameB} side="b" writing={!r.b && speaker === 'b'} stopped={stopped} />
              </div>
            </article>
          ))}

          {speaker === 'moderator' && feed.loaded && (
            <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
              <Morph>
                {feed.turns.length === 0
                  ? 'The moderator is opening'
                  : answered === feed.rounds
                    ? 'The moderator is closing'
                    : 'The moderator is writing the next question'}
              </Morph>
              <Dots />
            </p>
          )}

          {closing && (
            <div className={`space-y-2 pt-6 border-t border-border/60 ${enter}`}>
              <Label>Closing</Label>
              <p className="text-[15px] leading-relaxed text-muted-foreground whitespace-pre-line max-w-[70ch] [text-wrap:pretty]">{closing.content}</p>
            </div>
          )}

          {feed.loaded && feed.status === 'none' && feed.turns.length === 0 && (
            <p className="text-sm text-muted-foreground py-6">This match has no debate.</p>
          )}
          {stopped && (
            <div role="alert" className="space-y-0.5 pt-6 border-t border-border/60">
              <p className="text-sm font-medium text-foreground">{feed.turns.length ? 'The debate stopped early' : 'The debate did not run'}</p>
              {feed.error && <p className="text-sm text-muted-foreground">{feed.error}</p>}
            </div>
          )}
        </div>
      </div>

      {canRestart && (
        <footer className="px-5 sm:px-8 py-3 border-t border-border/60 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-destructive">{actionError}</span>
          <ColoredButton type="button" color="blue" size="default" onClick={start} disabled={busy}>
            <Morph>{stopped ? 'Restart the debate' : 'Start the debate'}</Morph>
          </ColoredButton>
        </footer>
      )}
    </section>
  );
}
