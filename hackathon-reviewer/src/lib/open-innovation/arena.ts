/**
 * Arena: a single-elimination bracket per hackathon.
 *
 * Judged projects are seeded by overall score into the leaves of a binary
 * tree, neighbours in the ranking facing each other so every first match is
 * between projects of similar strength. The root (the final) is on the right.
 * Nothing starts by itself: an organizer starts each battle. While it runs,
 * the AI debate and the audience vote; when the organizer ends it, the
 * result blends each side's share of the judge scores with its share of the
 * votes, and the winner moves into the next round.
 *
 * Judge scores and vote counts stay hidden while a project is still in the
 * tournament, so voters judge the projects rather than follow the AI.
 */

import { and, eq, gt, inArray, or, sql } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { getHackathonById } from '@/lib/hackathons';
import { getSubmissionsByIds, listSubmissions } from './store';
import { startBattle } from './battle';
import { scoreMatch, type ArenaMatch, type MatchSide } from './types';

export class ArenaError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const now = () => new Date().toISOString();

/** Submission ids still in the tournament (in a match that has not been decided), for redaction. */
export async function openMatchSubmissionIds(hackathonId?: string): Promise<Set<string>> {
  await ensureDatabaseInitialized();
  const live = inArray(schema.matches.status, ['pending', 'ready', 'open']);
  const where = hackathonId ? and(live, eq(schema.matches.hackathonId, hackathonId)) : live;
  const rows = await getDb().select({ a: schema.matches.aId, b: schema.matches.bId }).from(schema.matches).where(where);
  return new Set(rows.flatMap((r) => [r.a, r.b]).filter(Boolean));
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
    await db.delete(schema.matchTurns).where(inArray(schema.matchTurns.matchId, ids));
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

export async function listMatches(hackathonId: string, userId: string | null, includeLive = false): Promise<ArenaMatch[]> {
  await ensureDatabaseInitialized();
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

  return rows.map((r) => {
    const closed = r.status === 'closed';
    let result: { a: number; b: number } | null = null;
    try {
      result = r.resultJson ? JSON.parse(r.resultJson) : null;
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
      };
    };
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
      ownMatch: !!userId && [subs.get(r.aId), subs.get(r.bId)].some((s) => s?.submittedBy === userId),
      totalVotes: closed ? c.a + c.b : null,
      liveVotes: includeLive && r.status === 'open' ? c : null,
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
export async function startMatch(matchId: string): Promise<{ debateError: string | null }> {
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
  // The debate runs while the audience votes; if it cannot be queued the match still opens and says why
  return { debateError: await startBattle(matchId) };
}

/** One vote per user per match, final on the first click. Nobody votes in a match their own project is in. */
export async function castVote(matchId: string, userId: string, side: 'a' | 'b') {
  const match = await getMatchRow(matchId);
  if (match.status !== 'open') throw new ArenaError('Voting is not open for this match.', 409);
  const own = await getSubmissionsByIds([match.aId, match.bId]);
  if (own.some((s) => s.submittedBy === userId)) {
    throw new ArenaError('You cannot vote in a match your own project is in.', 403);
  }
  const res = await getDb()
    .insert(schema.votes)
    .values({ matchId, userId, side, createdAt: now() })
    .onConflictDoNothing()
    .returning({ side: schema.votes.side });
  if (res.length === 0) throw new ArenaError('You already voted in this match.', 409);
}

/** End the battle, pick the winner and move them into the next round. */
export async function closeMatch(matchId: string) {
  const match = await getMatchRow(matchId);
  if (match.status !== 'open') throw new ArenaError('This match is not live.', 409);
  const list = await getSubmissionsByIds([match.aId, match.bId]);
  const a = list.find((s) => s.id === match.aId);
  const b = list.find((s) => s.id === match.bId);
  const c = (await voteCounts([matchId])).get(matchId) ?? { a: 0, b: 0 };
  const result = scoreMatch(a?.score ?? 0, b?.score ?? 0, c.a, c.b, match.judgeWeight);
  const winnerId = result.winner === 'a' ? match.aId : match.bId;
  await getDb()
    .update(schema.matches)
    .set({
      status: 'closed',
      winnerId,
      resultJson: JSON.stringify({ a: result.a, b: result.b, votes: c }),
      closedAt: now(),
    })
    .where(eq(schema.matches.id, matchId));
  if (match.round > 0) await advance(match, winnerId);
}
