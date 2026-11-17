/**
 * Arena: judged projects are paired into matches, logged-in users vote once
 * per match, and the organizer closes the match. The result blends each
 * side's share of the judge scores with its share of the votes.
 *
 * Judge scores and vote counts stay hidden while a match is open, so voters
 * judge the projects rather than follow the AI.
 */

import { and, eq, inArray, or, sql } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { getHackathonById } from '@/lib/hackathons';
import { getSubmissionsByIds, listSubmissions } from './store';
import { startBattle } from './battle';
import { scoreMatch, type ArenaMatch, type MatchSide, type Submission } from './types';

export class ArenaError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const now = () => new Date().toISOString();

/** Submission ids currently in an open match, for redaction. */
export async function openMatchSubmissionIds(hackathonId?: string): Promise<Set<string>> {
  await ensureDatabaseInitialized();
  const where = hackathonId
    ? and(eq(schema.matches.status, 'open'), eq(schema.matches.hackathonId, hackathonId))
    : eq(schema.matches.status, 'open');
  const rows = await getDb().select({ a: schema.matches.aId, b: schema.matches.bId }).from(schema.matches).where(where);
  return new Set(rows.flatMap((r) => [r.a, r.b]));
}

/**
 * Pair judged projects that are not already in an open match. Each project is
 * a vector of its per-judge scores (its idea strength through each persona's
 * criteria); the closest pairs are matched first, so every match is a close
 * contest. With an odd count, the project left over waits for the next round.
 */
export async function generateMatchups(hackathonId: string): Promise<number> {
  const hackathon = await getHackathonById(hackathonId);
  if (!hackathon) throw new ArenaError('Hackathon not found.', 404);
  const config = hackathon.config;
  const busy = await openMatchSubmissionIds(hackathonId);
  const pool = (await listSubmissions(hackathonId)).filter((s) => s.status === 'judged' && s.score != null && !busy.has(s.id));
  if (pool.length < 2) throw new ArenaError('At least two judged projects outside open matches are needed.');

  const vec = (s: Submission) =>
    config.judges.map((j) => (s.judgeScores?.[j.id] ?? s.score ?? 0) / 100).concat([(s.score ?? 0) / 100]);
  const dist = (a: number[], b: number[]) => Math.sqrt(a.reduce((n, v, i) => n + (v - b[i]) ** 2, 0));

  const pairs: { a: Submission; b: Submission; d: number }[] = [];
  for (let i = 0; i < pool.length; i++)
    for (let j = i + 1; j < pool.length; j++) pairs.push({ a: pool[i], b: pool[j], d: dist(vec(pool[i]), vec(pool[j])) });
  pairs.sort((x, y) => x.d - y.d);

  const used = new Set<string>();
  const chosen: { a: Submission; b: Submission }[] = [];
  for (const p of pairs) {
    if (used.has(p.a.id) || used.has(p.b.id)) continue;
    used.add(p.a.id);
    used.add(p.b.id);
    chosen.push(p);
  }

  const db = getDb();
  for (const { a, b } of chosen) {
    const id = `match_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    await db.insert(schema.matches).values({
      id,
      hackathonId,
      aId: a.id,
      bId: b.id,
      status: 'open',
      judgeWeight: config.arena.judgeWeight,
      createdAt: now(),
    });
    // The debate runs while the audience votes; a failure to queue it is recorded on the match
    await startBattle(id);
  }
  return chosen.length;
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
  rows.sort((x, y) => (x.status === y.status ? y.createdAt.localeCompare(x.createdAt) : x.status === 'open' ? -1 : 1));

  const subs = new Map((await getSubmissionsByIds(rows.flatMap((r) => [r.aId, r.bId]))).map((s) => [s.id, s]));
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
    const side = (id: string, key: 'a' | 'b'): MatchSide => {
      const s = subs.get(id);
      return {
        submissionId: id,
        teamName: s?.teamName ?? 'Removed project',
        pitch: s?.pitch ?? '',
        repoUrl: s?.repoUrl ?? '',
        demoUrl: s?.demoUrl ?? '',
        judgeScore: closed ? (s?.score ?? null) : null,
        votes: closed ? c[key] : null,
        combined: closed && result ? result[key] : null,
      };
    };
    return {
      id: r.id,
      hackathonId: r.hackathonId,
      status: r.status as ArenaMatch['status'],
      a: side(r.aId, 'a'),
      b: side(r.bId, 'b'),
      winnerId: r.winnerId,
      judgeWeight: r.judgeWeight,
      myVote: mine.get(r.id) ?? null,
      ownMatch: !!userId && [subs.get(r.aId), subs.get(r.bId)].some((s) => s?.submittedBy === userId),
      totalVotes: closed ? c.a + c.b : null,
      liveVotes: includeLive && !closed ? c : null,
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

/** One vote per user per match, final on the first click. Nobody votes in a match their own project is in. */
export async function castVote(matchId: string, userId: string, side: 'a' | 'b') {
  const match = await getMatchRow(matchId);
  if (match.status !== 'open') throw new ArenaError('Voting has closed for this match.', 409);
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

export async function closeMatch(matchId: string) {
  const match = await getMatchRow(matchId);
  if (match.status !== 'open') throw new ArenaError('This match is already closed.', 409);
  const [a, b] = await getSubmissionsByIds([match.aId, match.bId]).then((list) => [
    list.find((s) => s.id === match.aId),
    list.find((s) => s.id === match.bId),
  ]);
  const c = (await voteCounts([matchId])).get(matchId) ?? { a: 0, b: 0 };
  const result = scoreMatch(a?.score ?? 0, b?.score ?? 0, c.a, c.b, match.judgeWeight);
  await getDb()
    .update(schema.matches)
    .set({
      status: 'closed',
      winnerId: result.winner === 'a' ? match.aId : match.bId,
      resultJson: JSON.stringify({ a: result.a, b: result.b, votes: c }),
      closedAt: now(),
    })
    .where(eq(schema.matches.id, matchId));
}
