/**
 * Real SQLite Database Engine via Drizzle ORM
 * High-performance, ACID-compliant persistence for verified hackathon evaluations
 */

import { eq, desc } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { ProjectEvaluation } from './types';

function mapRowToEvaluation(row: typeof schema.evaluations.$inferSelect): ProjectEvaluation {
  let rubrics = [];
  try {
    rubrics = JSON.parse(row.rubricsJson);
  } catch {}

  let toolCalls = [];
  try {
    if (row.toolCallsJson) {
      toolCalls = JSON.parse(row.toolCallsJson);
    }
  } catch {}

  let thinkingTrace = undefined;
  try {
    if (row.thinkingTraceJson) {
      thinkingTrace = JSON.parse(row.thinkingTraceJson);
    }
  } catch {}

  let filesManifest = undefined;
  try {
    if (row.filesManifestJson) {
      filesManifest = JSON.parse(row.filesManifestJson);
    }
  } catch {}

  return {
    id: row.id,
    name: row.name,
    repoUrl: row.repoUrl,
    author: row.author,
    description: row.description,
    totalScore: row.totalScore,
    verificationRate: row.verificationRate,
    status: row.status as 'verified' | 'flagged' | 'evaluating',
    rank: row.rank ?? undefined,
    evaluatedAt: row.evaluatedAt,
    rubrics,
    toolCalls,
    executiveSummary: row.executiveSummary || '',
    hackathonId: row.hackathonId,
    thinkingTrace,
    filesManifest,
  };
}

export async function getAllEvaluations(hackathonId?: string): Promise<ProjectEvaluation[]> {
  await ensureDatabaseInitialized();
  const db = getDb();

  let rows;
  if (hackathonId) {
    rows = await db
      .select()
      .from(schema.evaluations)
      .where(eq(schema.evaluations.hackathonId, hackathonId))
      .orderBy(desc(schema.evaluations.totalScore));
  } else {
    rows = await db
      .select()
      .from(schema.evaluations)
      .orderBy(desc(schema.evaluations.totalScore));
  }

  return rows.map(mapRowToEvaluation);
}

export async function getEvaluationById(id: string): Promise<ProjectEvaluation | undefined> {
  await ensureDatabaseInitialized();
  const db = getDb();

  const [row] = await db
    .select()
    .from(schema.evaluations)
    .where(eq(schema.evaluations.id, id.toLowerCase()))
    .limit(1);

  return row ? mapRowToEvaluation(row) : undefined;
}

export async function saveEvaluation(evaluation: ProjectEvaluation): Promise<ProjectEvaluation> {
  await ensureDatabaseInitialized();
  const db = getDb();

  const hId = evaluation.hackathonId || 'kiroween-grand-final';
  evaluation.hackathonId = hId;
  const evalId = evaluation.id.toLowerCase();

  await db
    .insert(schema.evaluations)
    .values({
      id: evalId,
      hackathonId: hId,
      name: evaluation.name,
      repoUrl: evaluation.repoUrl,
      author: evaluation.author,
      description: evaluation.description,
      totalScore: evaluation.totalScore,
      verificationRate: evaluation.verificationRate,
      status: evaluation.status,
      rank: evaluation.rank,
      evaluatedAt: evaluation.evaluatedAt || new Date().toISOString(),
      executiveSummary: evaluation.executiveSummary || '',
      rubricsJson: JSON.stringify(evaluation.rubrics || []),
      toolCallsJson: JSON.stringify(evaluation.toolCalls || []),
      thinkingTraceJson: evaluation.thinkingTrace ? JSON.stringify(evaluation.thinkingTrace) : null,
      filesManifestJson: evaluation.filesManifest ? JSON.stringify(evaluation.filesManifest) : null,
    })
    .onConflictDoUpdate({
      target: schema.evaluations.id,
      set: {
        hackathonId: hId,
        name: evaluation.name,
        repoUrl: evaluation.repoUrl,
        author: evaluation.author,
        description: evaluation.description,
        totalScore: evaluation.totalScore,
        verificationRate: evaluation.verificationRate,
        status: evaluation.status,
        rank: evaluation.rank,
        evaluatedAt: evaluation.evaluatedAt || new Date().toISOString(),
        executiveSummary: evaluation.executiveSummary || '',
        rubricsJson: JSON.stringify(evaluation.rubrics || []),
        toolCallsJson: JSON.stringify(evaluation.toolCalls || []),
        thinkingTraceJson: evaluation.thinkingTrace ? JSON.stringify(evaluation.thinkingTrace) : null,
        filesManifestJson: evaluation.filesManifest ? JSON.stringify(evaluation.filesManifest) : null,
      },
    });

  // Automatically recalculate and persist ranks in SQLite for this hackathon
  const ordered = await db
    .select({ id: schema.evaluations.id })
    .from(schema.evaluations)
    .where(eq(schema.evaluations.hackathonId, hId))
    .orderBy(desc(schema.evaluations.totalScore));

  for (let i = 0; i < ordered.length; i++) {
    await db
      .update(schema.evaluations)
      .set({ rank: i + 1 })
      .where(eq(schema.evaluations.id, ordered[i].id));
  }

  const updated = await getEvaluationById(evalId);
  return updated || evaluation;
}

export async function deleteEvaluation(id: string): Promise<boolean> {
  await ensureDatabaseInitialized();
  const db = getDb();

  const res = await db
    .delete(schema.evaluations)
    .where(eq(schema.evaluations.id, id.toLowerCase()));

  return true;
}

export async function clearAllEvaluations(): Promise<void> {
  await ensureDatabaseInitialized();
  const db = getDb();
  await db.delete(schema.evaluations);
}
