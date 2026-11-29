/**
 * Starting a judging run. Only organizers do this: a submission just waits in the
 * `submitted` state until one of them runs it, so teams cannot trigger (or repeat)
 * AI reviews themselves.
 */

import { consumeHackathonRun, refundHackathonRun } from '@/lib/hackathons';
import { pipelineGuardrails } from '@/lib/config';
import type { Hackathon } from '@/lib/hackathon-types';
import { openMatchSubmissionIds } from './arena';
import { isStale, logReviewRun, reviewPacingError } from './review-runs';
import { resetPipeline, setSubmission } from './store';
import { startPipeline } from './submit';
import type { Submission } from './types';

export type JudgingResult = { ok: true } | { ok: false; error: string; status: number };

/**
 * Run the judging pipeline for one submission. The caller has already checked
 * that the person may manage the hackathon.
 */
export async function startJudging(
  sub: Submission,
  hackathon: Hackathon,
  userId: string | null,
  opts: { openMatches?: Set<string> } = {},
): Promise<JudgingResult> {
  // Judging is a paid feature: hackathons on the free tier can collect submissions but not judge them
  if (hackathon.planId === 'sandbox') {
    return { ok: false, error: 'Upgrade this hackathon to Starter, Event, or Scale to start judging.', status: 402 };
  }
  const inProgress = sub.status === 'running' || sub.status === 'queued';
  // A review that stopped reporting for 30 minutes is stuck, not running: allow starting it over
  if (inProgress && !isStale(sub.updatedAt)) return { ok: false, error: 'This review is still running.', status: 409 };
  if (sub.shortlisted) return { ok: false, error: 'Remove it from the shortlist before re-running.', status: 409 };
  const open = opts.openMatches ?? (await openMatchSubmissionIds(sub.hackathonId));
  if (open.has(sub.id)) return { ok: false, error: 'Close its arena match before re-running.', status: 409 };

  const runs = sub.runCount ?? 0;
  const maxRuns = 1 + hackathon.quota.maxRerunsPerSubmission;
  // Restarting a stuck review is not a new review for the limit, since the first one never finished
  if (!inProgress && !pipelineGuardrails().quotaDisabled && runs >= maxRuns) {
    return {
      ok: false,
      error: `This submission has reached the ${hackathon.quota.maxRerunsPerSubmission} re-review limit on the ${hackathon.quota.planName} plan.`,
      status: 429,
    };
  }
  const first = runs === 0;
  const pacing = await reviewPacingError(hackathon.id, sub.id, first ? 'submit' : 'rerun');
  if (pacing) return { ok: false, error: pacing, status: 429 };

  const credit = await consumeHackathonRun(hackathon.id);
  if (!credit.ok) return { ok: false, error: credit.error, status: 402 };

  await resetPipeline(sub.id, hackathon.config.judges);
  await setSubmission(sub.id, { status: 'queued', score: null, judgeScores: {}, aiUsage: null, runCount: inProgress ? runs : runs + 1 });
  await logReviewRun(hackathon.id, sub.id, first ? 'submit' : 'rerun', userId);
  const startError = await startPipeline(sub.id);
  if (startError) {
    await refundHackathonRun(hackathon.id);
    return { ok: false, error: startError, status: 503 };
  }
  return { ok: true };
}
