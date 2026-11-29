/**
 * Persistence for open-innovation submissions, pipeline steps and the event
 * log the project page streams.
 */

import { and, asc, desc, eq, gt, inArray, ne, sql } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import type {
  JudgePersona,
  PipelineStep,
  StepEvent,
  StepStatus,
  Submission,
  SubmissionAiUsage,
  SubmissionFlag,
  SubmissionStatus,
} from './types';

const now = () => new Date().toISOString();

export function stepIdsFor(judges: JudgePersona[]) {
  return ['code', 'demo', 'live', 'factcheck', ...judges.map((j) => `judge:${j.id}`), 'dossier'];
}

function mapSubmission(row: typeof schema.submissions.$inferSelect): Submission {
  let judgeScores: Record<string, number | null> | null = null;
  let aiUsage: SubmissionAiUsage | null = null;
  try {
    judgeScores = row.judgeScoresJson ? JSON.parse(row.judgeScoresJson) : null;
  } catch {}
  try {
    aiUsage = row.aiUsageJson ? JSON.parse(row.aiUsageJson) : null;
  } catch {}
  return {
    id: row.id,
    hackathonId: row.hackathonId,
    teamName: row.teamName,
    repoUrl: row.repoUrl,
    demoUrl: row.demoUrl,
    liveUrl: row.liveUrl ?? null,
    pitch: row.pitch,
    submittedBy: row.submittedBy,
    status: row.status as SubmissionStatus,
    score: row.score,
    judgeScores,
    aiUsage,
    runCount: row.runCount ?? 1,
    shortlisted: (row.shortlisted ?? 0) === 1,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapStep(row: typeof schema.pipelineSteps.$inferSelect): PipelineStep {
  let output: unknown = null;
  try {
    output = row.outputJson ? JSON.parse(row.outputJson) : null;
  } catch {}
  return {
    step: row.step,
    status: row.status as StepStatus,
    progress: row.progress,
    summary: row.summary,
    error: row.error,
    output,
    startedAt: row.startedAt,
    finishedAt: row.finishedAt,
  };
}

export async function createSubmission(input: {
  hackathonId: string;
  teamName: string;
  repoUrl: string;
  demoUrl: string;
  liveUrl: string | null;
  pitch: string;
  submittedBy: string | null;
  judges: JudgePersona[];
}): Promise<Submission> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const id = `sub_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const at = now();
  await db.insert(schema.submissions).values({
    id,
    hackathonId: input.hackathonId,
    teamName: input.teamName,
    repoUrl: input.repoUrl,
    demoUrl: input.demoUrl,
    liveUrl: input.liveUrl,
    pitch: input.pitch,
    submittedBy: input.submittedBy,
    // Judging starts only when an organizer runs it
    status: 'submitted',
    runCount: 0,
    createdAt: at,
    updatedAt: at,
  });
  await db
    .insert(schema.pipelineSteps)
    .values(stepIdsFor(input.judges).map((step) => ({ submissionId: id, step, status: 'waiting', progress: 0 })));
  return (await getSubmission(id))!;
}

export async function getSubmission(id: string): Promise<Submission | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb().select().from(schema.submissions).where(eq(schema.submissions.id, id)).limit(1);
  return row ? mapSubmission(row) : undefined;
}

export async function listSubmissions(hackathonId: string): Promise<Submission[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.hackathonId, hackathonId))
    .orderBy(desc(schema.submissions.createdAt));
  return rows.map(mapSubmission);
}

export async function getSubmissionsByIds(ids: string[]): Promise<Submission[]> {
  if (ids.length === 0) return [];
  await ensureDatabaseInitialized();
  const rows = await getDb().select().from(schema.submissions).where(inArray(schema.submissions.id, ids));
  return rows.map(mapSubmission);
}

/** A participant's submission to one hackathon (one per participant per hackathon). */
export async function getUserSubmission(hackathonId: string, userId: string): Promise<Submission | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select()
    .from(schema.submissions)
    .where(and(eq(schema.submissions.hackathonId, hackathonId), eq(schema.submissions.submittedBy, userId)))
    .limit(1);
  return row ? mapSubmission(row) : undefined;
}

/**
 * Another submission to this hackathon that uses the same repository (compared
 * ignoring case). One repository can only be entered once, whoever enters it.
 */
export async function findSubmissionByRepo(
  hackathonId: string,
  repoUrl: string,
  exceptId?: string,
): Promise<Submission | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select()
    .from(schema.submissions)
    .where(
      and(
        eq(schema.submissions.hackathonId, hackathonId),
        sql`lower(${schema.submissions.repoUrl}) = ${repoUrl.toLowerCase()}`,
        exceptId ? ne(schema.submissions.id, exceptId) : undefined,
      ),
    )
    .limit(1);
  return row ? mapSubmission(row) : undefined;
}

/** True for a Postgres unique-constraint failure (the one-per-person and one-per-repo rules). */
export function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } } | null;
  return e?.code === '23505' || e?.cause?.code === '23505';
}

/** Save what a submission looked like (fields and result) before an edit replaces it. */
export async function recordRevision(sub: Submission) {
  await getDb().insert(schema.submissionRevisions).values({
    submissionId: sub.id,
    runNumber: sub.runCount ?? 1,
    teamName: sub.teamName,
    repoUrl: sub.repoUrl,
    demoUrl: sub.demoUrl,
    liveUrl: sub.liveUrl,
    pitch: sub.pitch,
    score: sub.score,
    judgeScoresJson: sub.judgeScores ? JSON.stringify(sub.judgeScores) : null,
    createdAt: now(),
  });
}

export interface SubmissionRevision {
  runNumber: number;
  teamName: string;
  repoUrl: string;
  demoUrl: string;
  liveUrl: string | null;
  pitch: string;
  score: number | null;
  createdAt: string;
}

export async function listRevisions(submissionId: string): Promise<SubmissionRevision[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.submissionRevisions)
    .where(eq(schema.submissionRevisions.submissionId, submissionId))
    .orderBy(asc(schema.submissionRevisions.id));
  return rows.map((r) => ({
    runNumber: r.runNumber,
    teamName: r.teamName,
    repoUrl: r.repoUrl,
    demoUrl: r.demoUrl,
    liveUrl: r.liveUrl,
    pitch: r.pitch,
    score: r.score,
    createdAt: r.createdAt,
  }));
}

function parseFlags(json: string | null): SubmissionFlag[] {
  try {
    const v = json ? JSON.parse(json) : [];
    return Array.isArray(v) ? (v as SubmissionFlag[]) : [];
  } catch {
    return [];
  }
}

/**
 * Integrity flags are kept off `Submission` on purpose: that object goes to the
 * public pages. They are read here and only handed to organizers.
 */
export async function getFlags(submissionId: string): Promise<SubmissionFlag[]> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select({ flagsJson: schema.submissions.flagsJson })
    .from(schema.submissions)
    .where(eq(schema.submissions.id, submissionId))
    .limit(1);
  return parseFlags(row?.flagsJson ?? null);
}

export async function listFlags(hackathonId: string): Promise<Record<string, SubmissionFlag[]>> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select({ id: schema.submissions.id, flagsJson: schema.submissions.flagsJson })
    .from(schema.submissions)
    .where(eq(schema.submissions.hackathonId, hackathonId));
  return Object.fromEntries(rows.map((r) => [r.id, parseFlags(r.flagsJson)]));
}

/** Replace the flags that came from one source, keeping the other source's flags. */
export async function replaceFlags(submissionId: string, source: SubmissionFlag['source'], flags: SubmissionFlag[]) {
  const kept = (await getFlags(submissionId)).filter((f) => f.source !== source);
  const next = [...kept, ...flags.map((f) => ({ ...f, source }))];
  await getDb()
    .update(schema.submissions)
    .set({ flagsJson: next.length ? JSON.stringify(next) : null })
    .where(eq(schema.submissions.id, submissionId));
}

/** Add flags raised during a review run, skipping any already recorded. */
export async function addFlags(submissionId: string, flags: SubmissionFlag[]) {
  if (!flags.length) return;
  const have = await getFlags(submissionId);
  const fresh = flags.filter((f) => !have.some((h) => h.code === f.code && h.message === f.message));
  if (!fresh.length) return;
  await getDb()
    .update(schema.submissions)
    .set({ flagsJson: JSON.stringify([...have, ...fresh]) })
    .where(eq(schema.submissions.id, submissionId));
}

/** Mark or unmark one submission for the shortlist. Returns false when it is not in this hackathon. */
export async function setShortlisted(hackathonId: string, submissionId: string, value: boolean): Promise<boolean> {
  const res = await getDb()
    .update(schema.submissions)
    .set({ shortlisted: value ? 1 : 0 })
    .where(and(eq(schema.submissions.id, submissionId), eq(schema.submissions.hackathonId, hackathonId)))
    .returning({ id: schema.submissions.id });
  return res.length > 0;
}

/** Replace the shortlist with exactly these submissions. */
export async function replaceShortlist(hackathonId: string, ids: string[]) {
  const db = getDb();
  await db.update(schema.submissions).set({ shortlisted: 0 }).where(eq(schema.submissions.hackathonId, hackathonId));
  if (ids.length) {
    await db
      .update(schema.submissions)
      .set({ shortlisted: 1 })
      .where(and(eq(schema.submissions.hackathonId, hackathonId), inArray(schema.submissions.id, ids)));
  }
}

export async function listUserSubmissions(userId: string): Promise<Submission[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.submittedBy, userId))
    .orderBy(desc(schema.submissions.updatedAt));
  return rows.map(mapSubmission);
}

export async function updateSubmissionFields(
  id: string,
  fields: { teamName: string; repoUrl: string; demoUrl: string; liveUrl: string | null; pitch: string },
) {
  await getDb()
    .update(schema.submissions)
    .set({ ...fields, updatedAt: now() })
    .where(eq(schema.submissions.id, id));
}

export async function setSubmission(
  id: string,
  patch: Partial<{
    status: SubmissionStatus;
    score: number | null;
    judgeScores: Record<string, number | null>;
    aiUsage: SubmissionAiUsage | null;
    runCount: number;
  }>,
) {
  await getDb()
    .update(schema.submissions)
    .set({
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.score !== undefined ? { score: patch.score } : {}),
      ...(patch.judgeScores ? { judgeScoresJson: JSON.stringify(patch.judgeScores) } : {}),
      ...(patch.aiUsage !== undefined ? { aiUsageJson: patch.aiUsage ? JSON.stringify(patch.aiUsage) : null } : {}),
      ...(patch.runCount !== undefined ? { runCount: patch.runCount } : {}),
      updatedAt: now(),
    })
    .where(eq(schema.submissions.id, id));
}

export async function getSteps(submissionId: string): Promise<PipelineStep[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.pipelineSteps)
    .where(eq(schema.pipelineSteps.submissionId, submissionId));
  return rows.map(mapStep);
}

export async function getStepOutput<T>(submissionId: string, step: string): Promise<T | null> {
  const [row] = await getDb()
    .select({ outputJson: schema.pipelineSteps.outputJson })
    .from(schema.pipelineSteps)
    .where(and(eq(schema.pipelineSteps.submissionId, submissionId), eq(schema.pipelineSteps.step, step)))
    .limit(1);
  try {
    return row?.outputJson ? (JSON.parse(row.outputJson) as T) : null;
  } catch {
    return null;
  }
}

export async function updateStep(
  submissionId: string,
  step: string,
  patch: Partial<{
    status: StepStatus;
    progress: number;
    summary: string | null;
    error: string | null;
    output: unknown;
  }>,
) {
  const at = now();
  await getDb()
    .update(schema.pipelineSteps)
    .set({
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.progress !== undefined ? { progress: Math.round(patch.progress) } : {}),
      ...(patch.summary !== undefined ? { summary: patch.summary } : {}),
      ...(patch.error !== undefined ? { error: patch.error } : {}),
      ...(patch.output !== undefined ? { outputJson: JSON.stringify(patch.output) } : {}),
      ...(patch.status === 'running' ? { startedAt: at, finishedAt: null } : {}),
      ...(patch.status === 'done' || patch.status === 'failed' ? { finishedAt: at } : {}),
    })
    .where(and(eq(schema.pipelineSteps.submissionId, submissionId), eq(schema.pipelineSteps.step, step)));
}

export async function logEvent(
  submissionId: string,
  step: string,
  message: string,
  level: StepEvent['level'] = 'info',
) {
  await getDb().insert(schema.stepEvents).values({ submissionId, step, at: now(), level, message });
}

export async function getEvents(submissionId: string, afterId = 0, limit = 500): Promise<StepEvent[]> {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select()
    .from(schema.stepEvents)
    .where(and(eq(schema.stepEvents.submissionId, submissionId), gt(schema.stepEvents.id, afterId)))
    .orderBy(asc(schema.stepEvents.id))
    .limit(limit);
  return rows.map((r) => ({
    id: r.id,
    step: r.step,
    at: r.at,
    level: r.level as StepEvent['level'],
    message: r.message,
  }));
}

/** Reset every step to waiting and clear the log, for a fresh pipeline run. */
export async function resetPipeline(submissionId: string, judges: JudgePersona[]) {
  const db = getDb();
  await db.delete(schema.pipelineSteps).where(eq(schema.pipelineSteps.submissionId, submissionId));
  await db.delete(schema.stepEvents).where(eq(schema.stepEvents.submissionId, submissionId));
  // Flags raised by the last run belong to that run
  await replaceFlags(submissionId, 'pipeline', []);
  await db
    .insert(schema.pipelineSteps)
    .values(stepIdsFor(judges).map((step) => ({ submissionId, step, status: 'waiting', progress: 0 })));
}

/**
 * A step reporter bound to one submission and step: progress, log lines and
 * the final state all go to the database the page streams from.
 */
export function reporter(submissionId: string, step: string) {
  return {
    start: async (message: string) => {
      await updateStep(submissionId, step, { status: 'running', progress: 2, error: null, summary: null });
      await logEvent(submissionId, step, message);
    },
    progress: async (progress: number, message?: string) => {
      await updateStep(submissionId, step, { progress });
      if (message) await logEvent(submissionId, step, message);
    },
    log: (message: string, level: StepEvent['level'] = 'info') => logEvent(submissionId, step, message, level),
    done: async (summary: string, output: unknown) => {
      await updateStep(submissionId, step, { status: 'done', progress: 100, summary, output });
      await logEvent(submissionId, step, summary);
    },
    fail: async (error: string, output: unknown = null) => {
      await updateStep(submissionId, step, { status: 'failed', error, output });
      await logEvent(submissionId, step, error, 'error');
    },
  };
}

export type Reporter = ReturnType<typeof reporter>;
