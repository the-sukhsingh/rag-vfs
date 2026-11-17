/**
 * The debate that runs alongside voting. Three AIs work one match:
 *
 *   - the moderator asks the questions and manages the debate,
 *   - one advocate answers for project A,
 *   - one advocate answers for project B.
 *
 * The advocates read both projects' fact files and the code of their own
 * repository. Nobody in the debate sees a judge score, so nothing said in
 * public can leak one while voting is open. Every turn is saved as it is
 * written and shown to everyone watching the match.
 */

import { asc, eq, gt, and } from 'drizzle-orm';
import { inngest } from '@/inngest/client';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { evidenceText, type Evidence } from './agents';
import { geminiText } from './llm';
import { buildPack, indexRepo } from './repo';
import { getStepOutput, getSubmission } from './store';
import type { BattleTurn, CodeAnalysis, DemoAnalysis, Dossier, FactCheck, LiveAnalysis, Submission } from './types';

/** Questions per debate. Each one is answered by both projects. */
export const BATTLE_ROUNDS = Math.min(6, Math.max(1, Number(process.env.OI_BATTLE_ROUNDS) || 3));
const BATTLE_PACK_CHARS = Number(process.env.OI_BATTLE_PACK_CHARS) || 60_000;

/** Sequence numbers: 0 intro, then question/answer A/answer B per round, then the closing. */
export const seqOf = {
  intro: 0,
  question: (round: number) => 1 + (round - 1) * 3,
  answerA: (round: number) => 2 + (round - 1) * 3,
  answerB: (round: number) => 3 + (round - 1) * 3,
  closing: 1 + BATTLE_ROUNDS * 3,
};

const now = () => new Date().toISOString();

/* ---------- Persistence ---------- */

export async function listTurns(matchId: string, afterSeq = -1): Promise<BattleTurn[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.matchTurns)
    .where(and(eq(schema.matchTurns.matchId, matchId), gt(schema.matchTurns.seq, afterSeq)))
    .orderBy(asc(schema.matchTurns.seq));
  return rows.map((r) => ({
    seq: r.seq,
    round: r.round,
    role: r.role as BattleTurn['role'],
    kind: r.kind as BattleTurn['kind'],
    content: r.content,
    createdAt: r.createdAt,
  }));
}

export async function setBattle(matchId: string, status: 'none' | 'pending' | 'running' | 'done' | 'failed', error: string | null = null) {
  await getDb().update(schema.matches).set({ battleStatus: status, battleError: error }).where(eq(schema.matches.id, matchId));
}

export async function getBattleState(matchId: string) {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select({ status: schema.matches.battleStatus, error: schema.matches.battleError, matchStatus: schema.matches.status, hackathonId: schema.matches.hackathonId })
    .from(schema.matches)
    .where(eq(schema.matches.id, matchId))
    .limit(1);
  return row;
}

/** Queue the debate for a match. Returns an error message when the queue is unreachable. */
export async function startBattle(matchId: string): Promise<string | null> {
  try {
    await setBattle(matchId, 'pending');
    await inngest.send({ name: 'open-innovation/match.created', data: { matchId } });
    return null;
  } catch (err) {
    const message = `The debate could not start: ${(err as Error).message}`;
    await setBattle(matchId, 'failed', message);
    return message;
  }
}

/** Clear a failed or missing debate and start it again. */
export async function restartBattle(matchId: string): Promise<string | null> {
  await getDb().delete(schema.matchTurns).where(eq(schema.matchTurns.matchId, matchId));
  return startBattle(matchId);
}

async function saveTurn(matchId: string, turn: Omit<BattleTurn, 'createdAt'>) {
  await getDb()
    .insert(schema.matchTurns)
    .values({ matchId, ...turn, createdAt: now() })
    .onConflictDoNothing();
}

/* ---------- Project data ---------- */

interface ProjectData {
  sub: Submission;
  /** The fact file: the dossier document, or the raw analysis for projects judged before dossiers existed */
  facts: string;
  /** Line-numbered code, for the advocate of this project */
  pack: string;
}

async function projectFacts(sub: Submission): Promise<string> {
  const dossier = await getStepOutput<Dossier>(sub.id, 'dossier');
  if (dossier?.document) return dossier.document;
  const evidence: Evidence = {
    team: sub.teamName,
    pitch: sub.pitch,
    repoUrl: sub.repoUrl,
    code: await getStepOutput<CodeAnalysis>(sub.id, 'code'),
    demo: await getStepOutput<DemoAnalysis>(sub.id, 'demo'),
    factCheck: await getStepOutput<FactCheck>(sub.id, 'factcheck'),
    live: sub.liveUrl ? await getStepOutput<LiveAnalysis>(sub.id, 'live') : undefined,
  };
  return evidenceText(evidence);
}

async function codePack(sub: Submission): Promise<string> {
  try {
    const index = await indexRepo(sub.id);
    return (await buildPack(sub.id, index, { budget: BATTLE_PACK_CHARS })).text;
  } catch {
    return '(the repository clone is not available)';
  }
}

async function loadProjects(matchId: string): Promise<{ a: ProjectData; b: ProjectData }> {
  const [match] = await getDb().select().from(schema.matches).where(eq(schema.matches.id, matchId)).limit(1);
  if (!match) throw new Error('Match not found.');
  const [a, b] = await Promise.all([getSubmission(match.aId), getSubmission(match.bId)]);
  if (!a || !b) throw new Error('A project in this match no longer exists.');
  const [fa, fb, pa, pb] = await Promise.all([projectFacts(a), projectFacts(b), codePack(a), codePack(b)]);
  return { a: { sub: a, facts: fa, pack: pa }, b: { sub: b, facts: fb, pack: pb } };
}

function transcriptText(turns: BattleTurn[], a: string, b: string) {
  if (turns.length === 0) return '(nothing has been said yet)';
  const who = { moderator: 'MODERATOR', a: `ADVOCATE FOR ${a}`, b: `ADVOCATE FOR ${b}` };
  return turns.map((t) => `${who[t.role]}: ${t.content}`).join('\n\n');
}

const NO_SCORES = 'Nobody in this debate knows any judge score or mark, so never mention or guess one.';

/* ---------- The three AIs ---------- */

async function moderate(kind: 'intro' | 'question' | 'closing', round: number, p: { a: ProjectData; b: ProjectData }, turns: BattleTurn[]) {
  const a = p.a.sub.teamName;
  const b = p.b.sub.teamName;
  const task =
    kind === 'intro'
      ? `Open the match in under 90 words. Name both projects with one neutral sentence on each, explain the format (${BATTLE_ROUNDS} questions, each answered by both advocates, and the audience votes while it runs), and invite the audience to watch closely. Do not praise either side.`
      : kind === 'closing'
        ? 'Close the match in under 130 words. Say, neutrally, where each project was strongest in this debate and where it dodged or conceded. Do not pick a winner and do not tell the audience how to vote.'
        : `Ask the question for round ${round} of ${BATTLE_ROUNDS}, in under 60 words. Both advocates will answer it. ${
            round === 1
              ? 'Round 1 is about the problem each project solves and who it is for.'
              : round === BATTLE_ROUNDS
                ? 'The last round presses on each project’s weakest point, using what the fact files admit is missing and what has been dodged so far.'
                : 'This round tests technical depth, and whether what the demo and the live site show is really built and really works. You may name a specific claim the fact files flag as unverified, or a live link that did not load.'
          } Build on what has been said; never repeat an earlier question. Output only the question.`;
  const { text } = await geminiText({
    system: `You are the moderator of a head-to-head debate between two hackathon projects, ${a} and ${b}. You are neutral, sharp and brief. ${NO_SCORES} Use plain text, no markdown headings.`,
    user: `FACT FILE: ${a}\n${p.a.facts}\n\nFACT FILE: ${b}\n${p.b.facts}\n\nTRANSCRIPT SO FAR\n${transcriptText(turns, a, b)}\n\nYOUR TASK\n${task}`,
  });
  return text;
}

async function advocate(which: 'a' | 'b', p: { a: ProjectData; b: ProjectData }, turns: BattleTurn[]) {
  const mine = which === 'a' ? p.a : p.b;
  const theirs = which === 'a' ? p.b : p.a;
  const { text } = await geminiText({
    system: `You are the advocate for ${mine.sub.teamName}, in a public head-to-head debate against ${theirs.sub.teamName}. An audience is voting while you speak. Argue for your project with the strongest honest case. Use only facts from the data below and never invent a feature. If a weakness is real, concede it in a clause and turn to what is true. Rebut the other project with facts from its fact file when the question invites it. Answer the moderator's latest question directly, in under 150 words, plain text, no markdown headings. ${NO_SCORES}`,
    user: `YOUR PROJECT: ${mine.sub.teamName}\nPitch: ${mine.sub.pitch}\nLive link: ${mine.sub.liveUrl ?? 'none'}\n\nYOUR FACT FILE\n${mine.facts}\n\nYOUR CODE\n${mine.pack}\n\nOPPONENT: ${theirs.sub.teamName}\nPitch: ${theirs.sub.pitch}\nLive link: ${theirs.sub.liveUrl ?? 'none'}\n\nOPPONENT FACT FILE\n${theirs.facts}\n\nTRANSCRIPT SO FAR\n${transcriptText(turns, p.a.sub.teamName, p.b.sub.teamName)}\n\nAnswer the moderator's latest question now.`,
  });
  return text;
}

/** Write one turn, unless it already exists (safe to retry). */
export async function playTurn(matchId: string, seq: number): Promise<void> {
  await ensureDatabaseInitialized();
  const turns = await listTurns(matchId);
  if (turns.some((t) => t.seq === seq)) return;
  // The organizer ended the battle: stop spending model calls on a debate nobody is voting on
  const state = await getBattleState(matchId);
  if (!state || state.matchStatus !== 'open') return;

  const projects = await loadProjects(matchId);
  let turn: Omit<BattleTurn, 'createdAt'>;
  if (seq === seqOf.intro) {
    turn = { seq, round: 0, role: 'moderator', kind: 'intro', content: await moderate('intro', 0, projects, turns) };
  } else if (seq === seqOf.closing) {
    turn = { seq, round: BATTLE_ROUNDS, role: 'moderator', kind: 'closing', content: await moderate('closing', BATTLE_ROUNDS, projects, turns) };
  } else {
    const round = Math.floor((seq - 1) / 3) + 1;
    const slot = (seq - 1) % 3;
    turn =
      slot === 0
        ? { seq, round, role: 'moderator', kind: 'question', content: await moderate('question', round, projects, turns) }
        : { seq, round, role: slot === 1 ? 'a' : 'b', kind: 'answer', content: await advocate(slot === 1 ? 'a' : 'b', projects, turns) };
  }
  await saveTurn(matchId, turn);
}
