/**
 * A ledger of every AI review a hackathon starts, and the pacing rules built on it.
 * Each review costs real money, and the per-submission re-review limit alone does
 * not stop one organizer or one team from burning a hackathon's credits quickly.
 */

import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { pipelineGuardrails } from '@/lib/config';

export type RunKind = 'submit' | 'edit' | 'rerun';

const num = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/** Organizer re-runs per hackathon per rolling 24 hours */
const MAX_RERUNS_PER_DAY = () => num('OI_MAX_RERUNS_PER_DAY', 40);
/** Reviews of any kind per hackathon per rolling hour */
const MAX_REVIEWS_PER_HOUR = () => num('OI_MAX_REVIEWS_PER_HOUR', 120);
/** Minutes a team waits between edits of the same project */
const EDIT_COOLDOWN_MINUTES = () => num('OI_EDIT_COOLDOWN_MINUTES', 10);

const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

export async function logReviewRun(hackathonId: string, submissionId: string, kind: RunKind, userId: string | null) {
  await ensureDatabaseInitialized();
  await getDb().insert(schema.reviewRuns).values({ hackathonId, submissionId, kind, userId, at: new Date().toISOString() });
}

/** A plain-language reason this review must wait, or null when it may start. */
export async function reviewPacingError(hackathonId: string, submissionId: string | null, kind: RunKind): Promise<string | null> {
  if (pipelineGuardrails().quotaDisabled) return null;
  await ensureDatabaseInitialized();
  const db = getDb();

  const hourly = MAX_REVIEWS_PER_HOUR();
  if (hourly > 0) {
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)` })
      .from(schema.reviewRuns)
      .where(and(eq(schema.reviewRuns.hackathonId, hackathonId), gte(schema.reviewRuns.at, ago(3_600_000))));
    if (Number(n) >= hourly) return 'This hackathon has started a lot of reviews in the last hour. Wait a little and try again.';
  }

  if (kind === 'rerun') {
    const daily = MAX_RERUNS_PER_DAY();
    if (daily > 0) {
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)` })
        .from(schema.reviewRuns)
        .where(and(eq(schema.reviewRuns.hackathonId, hackathonId), eq(schema.reviewRuns.kind, 'rerun'), gte(schema.reviewRuns.at, ago(86_400_000))));
      if (Number(n) >= daily) return `Re-runs are limited to ${daily} per hackathon per day, to protect your review credits. Try again tomorrow.`;
    }
  }

  if (kind === 'edit' && submissionId) {
    const cooldown = EDIT_COOLDOWN_MINUTES();
    if (cooldown > 0) {
      const [last] = await db
        .select({ at: schema.reviewRuns.at })
        .from(schema.reviewRuns)
        .where(eq(schema.reviewRuns.submissionId, submissionId))
        .orderBy(desc(schema.reviewRuns.id))
        .limit(1);
      if (last) {
        const waitMs = cooldown * 60_000 - (Date.now() - Date.parse(last.at));
        if (waitMs > 0) return `Wait ${Math.ceil(waitMs / 60_000)} more minute${Math.ceil(waitMs / 60_000) === 1 ? '' : 's'} before editing again.`;
      }
    }
  }
  return null;
}

/** A review that was started over 30 minutes ago and never finished is stuck, and can be started again. */
export const STALE_REVIEW_MS = 30 * 60_000;
export function isStale(updatedAt: string): boolean {
  return Date.now() - Date.parse(updatedAt) > STALE_REVIEW_MS;
}
