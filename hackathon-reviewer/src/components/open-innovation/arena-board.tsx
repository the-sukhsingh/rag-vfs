'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, ExternalLink, Loader2, Trophy } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { useHackathon } from '@/contexts/hackathon-context';
import type { ArenaMatch, MatchSide } from '@/lib/open-innovation/types';

interface ArenaData {
  matches: ArenaMatch[];
  signedIn: boolean;
  canManage: boolean;
}

function Side({
  side,
  match,
  which,
  onVote,
  voting,
  signedIn,
}: {
  side: MatchSide;
  match: ArenaMatch;
  which: 'a' | 'b';
  onVote: (which: 'a' | 'b') => void;
  voting: boolean;
  signedIn: boolean;
}) {
  const open = match.status === 'open';
  const mine = match.myVote === which;
  const won = !open && match.winnerId === side.submissionId;
  return (
    <div className={`flex flex-col gap-3 p-4 rounded-xl border ${won ? 'border-[#1E66F5]/60 bg-[#1E66F5]/5' : 'border-border/70 bg-card/60'} min-w-0`}>
      <div className="flex items-start justify-between gap-3">
        <Link href={`/submissions/${side.submissionId}`} className="text-sm font-semibold text-foreground hover:text-[#1E66F5] min-w-0 truncate">
          {side.teamName}
        </Link>
        {won && (
          <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-[#1E66F5] text-white text-[11px] font-medium shrink-0">
            <Trophy className="size-3" aria-hidden />
            Winner
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{side.pitch}</p>
      <div className="flex items-center gap-4 text-xs">
        <a href={side.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
          Demo <ExternalLink className="size-3" aria-hidden />
        </a>
        <a href={side.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
          Code <ExternalLink className="size-3" aria-hidden />
        </a>
      </div>

      <div className="mt-auto pt-1">
        {open ? (
          match.ownMatch ? (
            <p className="h-9 inline-flex items-center text-xs text-muted-foreground">Your project is in this match, so you cannot vote.</p>
          ) : match.myVote ? (
            <div className={`h-9 inline-flex items-center gap-1.5 text-sm ${mine ? 'text-[#1E66F5] font-medium' : 'text-muted-foreground'}`}>
              {mine && <Check className="size-4" aria-hidden />}
              {mine ? 'Your vote' : ' '}
            </div>
          ) : (
            <ColoredButton
              type="button"
              color={signedIn ? 'blue' : 'neutral'}
              size="sm"
              disabled={voting || !signedIn}
              onClick={() => onVote(which)}
              className="h-9 w-full font-semibold"
              aria-label={`Vote for ${side.teamName}`}
            >
              {signedIn ? `Vote for ${side.teamName}` : 'Sign in to vote'}
            </ColoredButton>
          )
        ) : (
          <dl className="grid grid-cols-3 gap-2 text-xs">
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
              <dd className="font-mono tabular-nums font-semibold text-foreground">{side.combined ?? '–'}%</dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}

export function ArenaBoard() {
  const { activeHackathon, isLoading } = useHackathon();
  const hackathonId = activeHackathon?.id ?? null;
  const [data, setData] = useState<ArenaData | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    if (!hackathonId) return;
    const res = await fetch(`/api/arena?hackathonId=${encodeURIComponent(hackathonId)}`);
    const d = await res.json();
    if (d.success) setData(d);
  }, [hackathonId]);

  useEffect(() => {
    setData(null);
    load();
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

  const vote = async (matchId: string, side: 'a' | 'b') => {
    // Optimistic: the vote is final on the first click
    setData((d) => (d ? { ...d, matches: d.matches.map((m) => (m.id === matchId ? { ...m, myVote: side } : m)) } : d));
    await post(`vote-${matchId}`, `/api/arena/matches/${matchId}/vote`, { side });
  };

  const generate = async () => {
    const d = await post('generate', '/api/arena', { hackathonId });
    if (d?.success) setMessage({ tone: 'info', text: `${d.created} new ${d.created === 1 ? 'match' : 'matches'} created.` });
  };

  if (!activeHackathon) {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-36 pb-24 text-center space-y-2">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin inline mr-2" aria-hidden />
            Loading
          </p>
        ) : (
          <>
            <h1 className="text-xl font-bold text-foreground">No hackathons yet</h1>
            <p className="text-sm text-muted-foreground">The arena opens once a hackathon has judged projects.</p>
          </>
        )}
      </div>
    );
  }

  const open = data?.matches.filter((m) => m.status === 'open') ?? [];
  const closed = data?.matches.filter((m) => m.status === 'closed') ?? [];
  const jw = activeHackathon.config.arena.judgeWeight;

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{activeHackathon.name}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">Arena</h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Two projects with similar judge profiles face off. You get one vote per match. The result is {jw}% judges and {100 - jw}% votes, and
            judge scores stay hidden until voting closes.
          </p>
        </div>
        {data?.canManage && (
          <ColoredButton type="button" color="blue" size="sm" onClick={generate} disabled={busy === 'generate'} className="h-9 px-4 font-semibold shrink-0">
            {busy === 'generate' ? <Loader2 className="size-3.5 animate-spin" /> : 'Create matchups'}
          </ColoredButton>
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
        <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-1">
          <p className="text-sm font-medium text-foreground">No matches yet</p>
          <p className="text-sm text-muted-foreground">
            {data.canManage ? 'Create matchups once at least two projects have been judged.' : 'Matches appear here once the organizers pair the judged projects.'}
          </p>
        </div>
      ) : (
        <>
          {open.length > 0 && (
            <section className="space-y-3" aria-labelledby="open-h">
              <h2 id="open-h" className="text-sm font-semibold text-foreground">Voting open</h2>
              {open.map((m) => (
                <MatchRow key={m.id} m={m} data={data} busy={busy} vote={vote} close={() => post(`close-${m.id}`, `/api/arena/matches/${m.id}/close`)} />
              ))}
            </section>
          )}
          {closed.length > 0 && (
            <section className="space-y-3" aria-labelledby="closed-h">
              <h2 id="closed-h" className="text-sm font-semibold text-foreground">Results</h2>
              {closed.map((m) => (
                <MatchRow key={m.id} m={m} data={data} busy={busy} vote={vote} close={() => {}} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function MatchRow({
  m,
  data,
  busy,
  vote,
  close,
}: {
  m: ArenaMatch;
  data: ArenaData;
  busy: string | null;
  vote: (id: string, side: 'a' | 'b') => void;
  close: () => void;
}) {
  return (
    <article className="rounded-2xl border border-border/70 p-3 space-y-3">
      <div className="grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-stretch">
        <Side side={m.a} match={m} which="a" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
        <div className="flex items-center justify-center text-xs font-semibold text-muted-foreground" aria-hidden>
          vs
        </div>
        <Side side={m.b} match={m} which="b" onVote={(w) => vote(m.id, w)} voting={busy === `vote-${m.id}`} signedIn={data.signedIn} />
      </div>
      <footer className="flex items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
        <span>
          {m.status === 'closed'
            ? `${m.totalVotes ?? 0} ${m.totalVotes === 1 ? 'vote' : 'votes'}, result ${m.judgeWeight}% judges and ${100 - m.judgeWeight}% votes`
            : `Result will be ${m.judgeWeight}% judges and ${100 - m.judgeWeight}% votes`}
        </span>
        {m.status === 'open' && data.canManage && (
          <button
            type="button"
            onClick={close}
            disabled={busy === `close-${m.id}`}
            className="h-7 px-2.5 rounded-md border border-border/70 font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-50"
          >
            Close voting
          </button>
        )}
      </footer>
    </article>
  );
}
