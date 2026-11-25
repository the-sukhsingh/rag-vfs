/**
 * The comparison card for a match: one model call that reads both projects'
 * fact files and says where each is stronger and what they share. It is written
 * when the battle starts and shown above the vote, so voters have something
 * concrete to weigh. Nobody in this call sees a judge score, so the card cannot
 * leak one while voting is open.
 */

import { eq } from 'drizzle-orm';
import { inngest } from '@/inngest/client';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { evidenceText, type Evidence } from './agents';
import { arr, geminiJson, obj, str } from './llm';
import { getStepOutput, getSubmission } from './store';
import type { CardStatus, CodeAnalysis, ComparisonCard, DemoAnalysis, Dossier, FactCheck, LiveAnalysis, Submission } from './types';

/* ---------- Persistence ---------- */

export async function setCard(matchId: string, status: CardStatus, error: string | null = null) {
  await getDb().update(schema.matches).set({ cardStatus: status, cardError: error }).where(eq(schema.matches.id, matchId));
}

export async function getCardState(matchId: string) {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select({ status: schema.matches.cardStatus, matchStatus: schema.matches.status, hackathonId: schema.matches.hackathonId })
    .from(schema.matches)
    .where(eq(schema.matches.id, matchId))
    .limit(1);
  return row;
}

/** Queue the card for a match. Returns an error message when the queue is unreachable. */
export async function startComparison(matchId: string): Promise<string | null> {
  try {
    await setCard(matchId, 'pending');
    await inngest.send({ name: 'open-innovation/match.started', data: { matchId } });
    return null;
  } catch (err) {
    const message = `The comparison could not start: ${(err as Error).message}`;
    await setCard(matchId, 'failed', message);
    return message;
  }
}

/* ---------- Project data ---------- */

/** The fact file: the dossier document, or the raw analysis for projects judged before dossiers existed. */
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

const points = (v: unknown, what: string) =>
  arr(v ?? [], what)
    .map((p) => str(p).trim())
    .filter(Boolean)
    .slice(0, 3);

/** Write the card for a match, unless it already exists (safe to retry). */
export async function generateCard(matchId: string): Promise<void> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const [match] = await db.select().from(schema.matches).where(eq(schema.matches.id, matchId)).limit(1);
  if (!match) throw new Error('Match not found.');
  if (match.cardJson) return;
  // The organizer ended the battle already: nobody is voting on it any more
  if (match.status !== 'open') return;

  const [a, b] = await Promise.all([getSubmission(match.aId), getSubmission(match.bId)]);
  if (!a || !b) throw new Error('A project in this match no longer exists.');
  const [fa, fb] = await Promise.all([projectFacts(a), projectFacts(b)]);

  const { value, usage } = await geminiJson<ComparisonCard>({
    label: 'comparison',
    system: `You write the head-to-head card shown to an audience that is about to vote between two hackathon projects, "${a.teamName}" (project A) and "${b.teamName}" (project B). You are neutral and concrete. Use only facts from the two fact files and never invent a feature. Each point is one plain sentence under 22 words that names the specific thing (a feature, a verified claim, a gap), not a general impression. Where a fact file says something is unverified or missing, that counts against that project. Nobody here knows any judge score or mark, so never mention or guess one. Do not tell the audience how to vote.`,
    user: `FACT FILE: ${a.teamName} (project A)\nPitch: ${a.pitch}\n${fa}\n\nFACT FILE: ${b.teamName} (project B)\nPitch: ${b.pitch}\n${fb}\n\nWrite the card: up to three points where project A is stronger, up to three where project B is stronger, and one fact that is true of both.`,
    schemaHint: '{ "aLeads": ["where project A is stronger"], "bLeads": ["where project B is stronger"], "common": "one fact true of both projects" }',
    validate: (v) => {
      const o = obj(v);
      const card: ComparisonCard = { aLeads: points(o.aLeads, 'aLeads'), bLeads: points(o.bLeads, 'bLeads'), common: str(o.common).trim() };
      if (card.aLeads.length + card.bLeads.length === 0) throw new Error('the card has no points');
      return card;
    },
  });
  const cardWithUsage: ComparisonCard = { ...value, aiUsage: { ...usage, step: 'comparison' } };
  await db.update(schema.matches).set({ cardJson: JSON.stringify(cardWithUsage) }).where(eq(schema.matches.id, matchId));
}
