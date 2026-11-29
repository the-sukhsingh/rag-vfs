/**
 * Arena: a single-elimination bracket per hackathon.
 *
 * Judged projects are seeded by overall score into the leaves of a binary
 * tree, neighbours in the ranking facing each other so every first match is
 * between projects of similar strength. The root (the final) is on the right.
 * Nothing starts by itself: an organizer starts each battle. While it runs,
 * the audience votes, with a comparison card of the two projects above the
 * vote. When the organizer ends it, the result blends each side's share of
 * the judge scores with its share of the votes, and the winner moves into
 * the next round. A result that is too close goes to a sudden-death re-vote.
 *
 * Fairness rules, all enforced here on the server:
 *  - the vote is blind: judge scores stay hidden until the match closes,
 *  - the live vote bar is shown only to people it cannot sway: organizers,
 *    people who have already voted, and the two teams,
 *  - one vote per person, none from a team in the match, none after close,
 *  - each judge's own scores stay hidden for every project until the final
 *    has been decided.
 */

import { and, eq, gt, inArray, isNull, lt, or, sql } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { getHackathonById } from '@/lib/hackathons';
import { getSubmissionsByIds, listSubmissions } from './store';
import { startComparison } from './comparison';
import { scoreMatch, scoreTiebreak, type ArenaMatch, type CardStatus, type ComparisonCard, type MatchSide } from './types';

export class ArenaError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const now = () => new Date().toISOString();

const envNumber = (name: string, fallback: number) => {
  const raw = process.env[name];
  const n = raw === undefined || raw === '' ? NaN : Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/** A result closer than this many points (out of 100) goes to a sudden-death re-vote. 0 turns it off. */
export const TIEBREAK_MARGIN = envNumber('OI_TIEBREAK_MARGIN', 5);
/** Accounts younger than this many minutes cannot vote */
export const MIN_VOTER_ACCOUNT_AGE_MINUTES = envNumber('OI_MIN_VOTER_ACCOUNT_AGE_MINUTES', 10);
/** Votes allowed per match from one network address. 0 turns the cap off. */
export const MAX_VOTES_PER_IP = envNumber('OI_MAX_VOTES_PER_IP', 3);
/** How long the sudden-death re-vote stays open */
export const TIEBREAK_MINUTES = envNumber('OI_TIEBREAK_MINUTES', 10) || 10;

/**
 * Submission ids whose judge scores must stay hidden, for redaction: every project
 * in a bracket until its final has been decided (so voters never see a score before
 * the champion is known), and every project in an unfinished earlier-style match.
 */
export async function openMatchSubmissionIds(hackathonId?: string): Promise<Set<string>> {
  await ensureDatabaseInitialized();
  const where = hackathonId ? eq(schema.matches.hackathonId, hackathonId) : undefined;
  const rows = await getDb()
    .select({
      hackathonId: schema.matches.hackathonId,
      a: schema.matches.aId,
      b: schema.matches.bId,
      status: schema.matches.status,
      round: schema.matches.round,
      slot: schema.matches.slot,
    })
    .from(schema.matches)
    .where(where);

  const finished = new Set<string>();
  const byHackathon = new Map<string, typeof rows>();
  for (const r of rows) byHackathon.set(r.hackathonId, [...(byHackathon.get(r.hackathonId) ?? []), r]);
  for (const [id, list] of byHackathon) {
    const rounds = list.reduce((n, m) => Math.max(n, m.round), 0);
    const final = list.find((m) => m.round === rounds && m.slot === 0);
    if (rounds > 0 && final?.status === 'closed') finished.add(id);
  }

  const hidden = new Set<string>();
  for (const r of rows) {
    const hide = r.round > 0 ? !finished.has(r.hackathonId) : ['pending', 'ready', 'open'].includes(r.status);
    if (!hide) continue;
    if (r.a) hidden.add(r.a);
    if (r.b) hidden.add(r.b);
  }
  return hidden;
}

/**
 * Build the bracket from the judged projects. Projects are ranked by overall
 * score and the leaves are filled so that neighbours in the ranking meet. When
 * the count is not a power of two, the top seeds get byes. Every later round
 * is created empty and filled as winners come through.
 *
 * Only possible before the first battle starts; it replaces an unstarted bracket.
 */
export async function generateMatchups(hackathonId: string): Promise<{ matches: number; rounds: number }> {
  const hackathon = await getHackathonById(hackathonId);
  if (!hackathon) throw new ArenaError('Hackathon not found.', 404);
  if (hackathon.config.mode === 'shortlist') {
    throw new ArenaError('This hackathon uses shortlist judging, so there is no arena. Switch the judging mode first.', 409);
  }
  await ensureDatabaseInitialized();
  const db = getDb();

  const existing = await db
    .select({ id: schema.matches.id, status: schema.matches.status })
    .from(schema.matches)
    .where(and(eq(schema.matches.hackathonId, hackathonId), gt(schema.matches.round, 0)));
  if (existing.some((m) => m.status === 'open' || m.status === 'closed')) {
    throw new ArenaError('The tournament has already started, so the bracket can no longer change.', 409);
  }

  const pool = (await listSubmissions(hackathonId))
    .filter((s) => s.status === 'judged' && s.score != null)
    .sort((x, y) => (y.score! - x.score!) || x.createdAt.localeCompare(y.createdAt));
  if (pool.length < 2) throw new ArenaError('At least two judged projects are needed.');

  const rounds = Math.ceil(Math.log2(pool.length));
  const size = 2 ** rounds;
  const byes = size - pool.length;

  // Round 1, top to bottom: the byes (strongest seeds), then neighbours in the ranking
  const leaves: { a: string; b: string }[] = [];
  for (let i = 0; i < byes; i++) leaves.push({ a: pool[i].id, b: '' });
  for (let i = byes; i < pool.length; i += 2) leaves.push({ a: pool[i].id, b: pool[i + 1].id });

  if (existing.length) {
    const ids = existing.map((m) => m.id);
    await db.delete(schema.matches).where(inArray(schema.matches.id, ids));
  }

  const stamp = Date.now().toString(36);
  const idOf = (round: number, slot: number) => `match_${stamp}_${round}_${slot}`;
  const judgeWeight = hackathon.config.arena.judgeWeight;
  let count = 0;
  for (let round = 1; round <= rounds; round++) {
    const inRound = size / 2 ** round;
    for (let slot = 0; slot < inRound; slot++) {
      const leaf = round === 1 ? leaves[slot] : { a: '', b: '' };
      const bye = round === 1 && leaf.b === '';
      await db.insert(schema.matches).values({
        id: idOf(round, slot),
        hackathonId,
        round,
        slot,
        aId: leaf.a,
        bId: leaf.b,
        status: bye ? 'bye' : round === 1 ? 'ready' : 'pending',
        winnerId: bye ? leaf.a : null,
        judgeWeight,
        createdAt: now(),
        closedAt: bye ? now() : null,
      });
      if (!bye) count++;
    }
  }
  // Projects with a bye step straight into round 2
  for (let slot = 0; slot < leaves.length; slot++) {
    if (leaves[slot].b === '') await advance({ hackathonId, round: 1, slot }, leaves[slot].a);
  }
  return { matches: count, rounds };
}

/** Whether this hackathon has any arena match yet. */
export async function hasMatches(hackathonId: string): Promise<boolean> {
  await ensureDatabaseInitialized();
  const rows = await getDb().select({ id: schema.matches.id }).from(schema.matches).where(eq(schema.matches.hackathonId, hackathonId)).limit(1);
  return rows.length > 0;
}

export interface Standing {
  place: number;
  /** Champion, Runner-up, or the round the project went out in */
  outcome: string;
}

/**
 * Final standings, once the final has been decided; null before that. Places
 * follow how far each project got: champion, runner-up, then by the round it
 * went out in, with the judge score breaking ties inside a round.
 */
export async function finalStandings(hackathonId: string): Promise<Map<string, Standing> | null> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.matches)
    .where(and(eq(schema.matches.hackathonId, hackathonId), gt(schema.matches.round, 0)));
  const rounds = rows.reduce((n, m) => Math.max(n, m.round), 0);
  const final = rows.find((m) => m.round === rounds && m.slot === 0);
  if (!final || final.status !== 'closed' || !final.winnerId) return null;

  const wentOut = new Map<string, number>([[final.winnerId, rounds + 1]]);
  for (const m of rows) {
    if (m.status !== 'closed' || !m.aId || !m.bId) continue;
    wentOut.set(m.winnerId === m.aId ? m.bId : m.aId, m.round);
  }
  const subs = new Map((await getSubmissionsByIds([...wentOut.keys()])).map((s) => [s.id, s]));
  const order = [...wentOut.entries()].sort(
    ([ia, ra], [ib, rb]) => rb - ra || (subs.get(ib)?.score ?? 0) - (subs.get(ia)?.score ?? 0) || ia.localeCompare(ib),
  );
  const label = (r: number) => {
    const fromEnd = rounds - r;
    return fromEnd === 0 ? 'Runner-up' : `Out in the ${fromEnd === 1 ? 'semifinal' : fromEnd === 2 ? 'quarterfinal' : `round ${r}`}`;
  };
  return new Map(order.map(([id, r], i) => [id, { place: i + 1, outcome: r > rounds ? 'Champion' : label(r) }]));
}

/** Move a winner into its place in the next round; that match becomes ready once both projects are known. */
async function advance(from: { hackathonId: string; round: number; slot: number }, winnerId: string) {
  const db = getDb();
  const [parent] = await db
    .select()
    .from(schema.matches)
    .where(
      and(
        eq(schema.matches.hackathonId, from.hackathonId),
        eq(schema.matches.round, from.round + 1),
        eq(schema.matches.slot, Math.floor(from.slot / 2)),
      ),
    )
    .limit(1);
  if (!parent) return; // the final: this winner is the champion
  const top = from.slot % 2 === 0;
  const aId = top ? winnerId : parent.aId;
  const bId = top ? parent.bId : winnerId;
  await db
    .update(schema.matches)
    .set({ aId, bId, status: aId && bId ? 'ready' : 'pending' })
    .where(eq(schema.matches.id, parent.id));
}

async function voteCounts(matchIds: string[]) {
  if (matchIds.length === 0) return new Map<string, { a: number; b: number }>();
  const rows = await getDb()
    .select({ matchId: schema.votes.matchId, side: schema.votes.side, n: sql<number>`count(*)` })
    .from(schema.votes)
    .where(inArray(schema.votes.matchId, matchIds))
    .groupBy(schema.votes.matchId, schema.votes.side);
  const map = new Map<string, { a: number; b: number }>();
  for (const r of rows) {
    const m = map.get(r.matchId) ?? { a: 0, b: 0 };
    if (r.side === 'a') m.a = Number(r.n);
    if (r.side === 'b') m.b = Number(r.n);
    map.set(r.matchId, m);
  }
  return map;
}

/** Close any sudden-death re-vote whose time is up. Nothing else would end it, so reads do. */
async function settleExpiredTiebreaks(hackathonId: string) {
  const expired = await getDb()
    .select({ id: schema.matches.id })
    .from(schema.matches)
    .where(
      and(
        eq(schema.matches.hackathonId, hackathonId),
        eq(schema.matches.status, 'open'),
        lt(schema.matches.tiebreakEndsAt, now()),
      ),
    );
  for (const m of expired) {
    try {
      await closeMatch(m.id);
    } catch {}
  }
}

export async function listMatches(hackathonId: string, userId: string | null, canManage = false): Promise<ArenaMatch[]> {
  await ensureDatabaseInitialized();
  await settleExpiredTiebreaks(hackathonId);
  const db = getDb();
  const rows = await db.select().from(schema.matches).where(eq(schema.matches.hackathonId, hackathonId));
  rows.sort((x, y) => x.round - y.round || x.slot - y.slot || y.createdAt.localeCompare(x.createdAt));

  const subs = new Map((await getSubmissionsByIds(rows.flatMap((r) => [r.aId, r.bId]).filter(Boolean))).map((s) => [s.id, s]));
  const counts = await voteCounts(rows.map((r) => r.id));
  const mine = userId
    ? new Map(
        (
          await db
            .select({ matchId: schema.votes.matchId, side: schema.votes.side })
            .from(schema.votes)
            .where(eq(schema.votes.userId, userId))
        ).map((v) => [v.matchId, v.side as 'a' | 'b']),
      )
    : new Map<string, 'a' | 'b'>();

  // Each judge's own scores are shown only once the final has been decided
  const tree = rows.filter((r) => r.round > 0);
  const lastRound = tree.reduce((n, r) => Math.max(n, r.round), 0);
  const finalDecided = tree.some((r) => r.round === lastRound && r.slot === 0 && r.status === 'closed');
  const judges = finalDecided ? ((await getHackathonById(hackathonId))?.config.judges ?? []) : [];

  return rows.map((r) => {
    const closed = r.status === 'closed';
    let result: { a: number; b: number; tiebreak?: boolean } | null = null;
    try {
      result = r.resultJson ? JSON.parse(r.resultJson) : null;
    } catch {}
    let card: ComparisonCard | null = null;
    try {
      card = r.cardJson ? JSON.parse(r.cardJson) : null;
    } catch {}
    const c = counts.get(r.id) ?? { a: 0, b: 0 };
    const side = (id: string, key: 'a' | 'b'): MatchSide | null => {
      if (!id) return null;
      const s = subs.get(id);
      return {
        submissionId: id,
        teamName: s?.teamName ?? 'Removed project',
        pitch: s?.pitch ?? '',
        repoUrl: s?.repoUrl ?? '',
        demoUrl: s?.demoUrl ?? '',
        liveUrl: s?.liveUrl ?? null,
        judgeScore: closed ? (s?.score ?? null) : null,
        votes: closed ? c[key] : null,
        combined: closed && result ? result[key] : null,
        judgeBreakdown:
          closed && finalDecided ? judges.map((j) => ({ judge: j.name, score: s?.judgeScores?.[j.id] ?? null })) : null,
      };
    };
    const ownMatch = !!userId && [subs.get(r.aId), subs.get(r.bId)].some((s) => s?.submittedBy === userId);
    // The running tally can sway a vote, so it goes only to people it cannot sway
    const seesTally = canManage || ownMatch || mine.has(r.id);
    return {
      id: r.id,
      hackathonId: r.hackathonId,
      status: r.status as ArenaMatch['status'],
      round: r.round,
      slot: r.slot,
      a: side(r.aId, 'a'),
      b: side(r.bId, 'b'),
      winnerId: r.winnerId,
      judgeWeight: r.judgeWeight,
      myVote: mine.get(r.id) ?? null,
      ownMatch,
      totalVotes: closed ? c.a + c.b : null,
      liveVotes: r.status === 'open' && seesTally ? c : null,
      card,
      cardStatus: r.cardStatus as CardStatus,
      cardError: r.cardError,
      tiebreakEndsAt: r.status === 'open' ? r.tiebreakEndsAt : null,
      decidedByTiebreak: closed && !!result?.tiebreak,
      createdAt: r.createdAt,
      closedAt: r.closedAt,
    };
  });
}

export async function getMatchRow(id: string) {
  await ensureDatabaseInitialized();
  const [row] = await getDb().select().from(schema.matches).where(eq(schema.matches.id, id)).limit(1);
  if (!row) throw new ArenaError('Match not found.', 404);
  return row;
}

/** Whether a submission has ever been in a match (open or closed). */
export async function submissionInAnyMatch(submissionId: string): Promise<boolean> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select({ id: schema.matches.id })
    .from(schema.matches)
    .where(or(eq(schema.matches.aId, submissionId), eq(schema.matches.bId, submissionId)))
    .limit(1);
  return rows.length > 0;
}

/** Open a ready match: the battle goes live and the audience can vote. One battle is live at a time. */
export async function startMatch(matchId: string): Promise<{ cardError: string | null }> {
  const match = await getMatchRow(matchId);
  if (match.status === 'open') throw new ArenaError('This battle is already live.', 409);
  if (match.status !== 'ready') {
    throw new ArenaError(
      match.status === 'pending' ? 'This match is waiting for earlier matches to finish.' : 'This match is already decided.',
      409,
    );
  }
  const [live] = await getDb()
    .select({ id: schema.matches.id })
    .from(schema.matches)
    .where(and(eq(schema.matches.hackathonId, match.hackathonId), eq(schema.matches.status, 'open')))
    .limit(1);
  if (live) throw new ArenaError('Another battle is live. End it before starting the next one.', 409);

  await getDb().update(schema.matches).set({ status: 'open' }).where(eq(schema.matches.id, matchId));
  // The comparison card is written while the audience votes; if it cannot be queued the match still opens and says why
  return { cardError: await startComparison(matchId) };
}

/**
 * One vote per user per match, final on the first click. Nobody votes in a match their own
 * project is in, and nobody votes after a sudden-death re-vote has run out of time.
 */
export async function castVote(
  matchId: string,
  voter: { id: string; role: string; createdAt: string },
  side: 'a' | 'b',
  ipHash: string | null,
) {
  // Organizers run the event and see the live tally, so they never vote
  if (voter.role !== 'participant') throw new ArenaError('Only participant accounts can vote.', 403);
  // A brand-new account is the cheapest way to stuff a ballot box
  const ageMinutes = (Date.now() - new Date(voter.createdAt).getTime()) / 60_000;
  if (ageMinutes < MIN_VOTER_ACCOUNT_AGE_MINUTES) {
    const wait = Math.ceil(MIN_VOTER_ACCOUNT_AGE_MINUTES - ageMinutes);
    throw new ArenaError(`New accounts can vote after ${MIN_VOTER_ACCOUNT_AGE_MINUTES} minutes. Try again in about ${wait}.`, 403);
  }
  const userId = voter.id;
  const match = await getMatchRow(matchId);
  if (match.status !== 'open') throw new ArenaError('Voting is not open for this match.', 409);
  if (match.tiebreakEndsAt && match.tiebreakEndsAt <= now()) throw new ArenaError('The re-vote has ended.', 409);
  const own = await getSubmissionsByIds([match.aId, match.bId]);
  if (own.some((s) => s.submittedBy === userId)) {
    throw new ArenaError('You cannot vote in a match your own project is in.', 403);
  }
  // Many accounts from one network address count as a few people, not a crowd
  if (ipHash && MAX_VOTES_PER_IP > 0) {
    const [{ n }] = await getDb()
      .select({ n: sql<number>`count(*)` })
      .from(schema.votes)
      .where(and(eq(schema.votes.matchId, matchId), eq(schema.votes.ipHash, ipHash)));
    if (Number(n) >= MAX_VOTES_PER_IP) {
      throw new ArenaError('Too many votes in this match have come from your network.', 429);
    }
  }
  const res = await getDb()
    .insert(schema.votes)
    .values({ matchId, userId, side, ipHash, createdAt: now() })
    .onConflictDoNothing()
    .returning({ side: schema.votes.side });
  if (res.length === 0) throw new ArenaError('You already voted in this match.', 409);
}
/**
 * End the battle. A result closer than the margin does not decide the match:
 * the votes are cleared and the audience votes again for a few minutes
 * (sudden death), once. Otherwise the winner is picked and moves into the next round.
 */
export async function closeMatch(matchId: string): Promise<{ tiebreakEndsAt: string | null }> {
  const match = await getMatchRow(matchId);
  if (match.status !== 'open') throw new ArenaError('This match is not live.', 409);
  const list = await getSubmissionsByIds([match.aId, match.bId]);
  const a = list.find((s) => s.id === match.aId);
  const b = list.find((s) => s.id === match.bId);
  const c = (await voteCounts([matchId])).get(matchId) ?? { a: 0, b: 0 };
  const db = getDb();

  if (!match.tiebreakEndsAt) {
    const first = scoreMatch(a?.score ?? 0, b?.score ?? 0, c.a, c.b, match.judgeWeight);
    if (Math.abs(first.a - first.b) < TIEBREAK_MARGIN) {
      const endsAt = new Date(Date.now() + TIEBREAK_MINUTES * 60_000).toISOString();
      const claimed = await db
        .update(schema.matches)
        .set({ tiebreakEndsAt: endsAt, resultJson: JSON.stringify({ firstRound: { a: first.a, b: first.b, votes: c } }) })
        .where(and(eq(schema.matches.id, matchId), eq(schema.matches.status, 'open'), isNull(schema.matches.tiebreakEndsAt)))
        .returning({ id: schema.matches.id });
      // Everyone votes again from scratch, so the re-vote is not the same crowd repeating itself
      if (claimed.length) await db.delete(schema.votes).where(eq(schema.votes.matchId, matchId));
      return { tiebreakEndsAt: claimed.length ? endsAt : null };
    }
  }

  const tiebreak = !!match.tiebreakEndsAt;
  const result = tiebreak
    ? scoreTiebreak(c.a, c.b, a?.score ?? 0, b?.score ?? 0)
    : scoreMatch(a?.score ?? 0, b?.score ?? 0, c.a, c.b, match.judgeWeight);
  const winnerId = result.winner === 'a' ? match.aId : match.bId;
  let firstRound: unknown;
  try {
    firstRound = match.resultJson ? JSON.parse(match.resultJson).firstRound : undefined;
  } catch {}
  // Claimed by status, so a second caller (an organizer click racing a timed-out re-vote) cannot advance twice
  const closed = await db
    .update(schema.matches)
    .set({
      status: 'closed',
      winnerId,
      resultJson: JSON.stringify({ a: result.a, b: result.b, votes: c, ...(tiebreak ? { tiebreak: true, firstRound } : {}) }),
      closedAt: now(),
    })
    .where(and(eq(schema.matches.id, matchId), eq(schema.matches.status, 'open')))
    .returning({ id: schema.matches.id });
  if (closed.length && match.round > 0) await advance(match, winnerId);
  return { tiebreakEndsAt: null };
}
