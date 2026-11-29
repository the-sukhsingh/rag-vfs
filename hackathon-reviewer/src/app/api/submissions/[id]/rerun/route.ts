import { NextResponse } from 'next/server';
import { consumeHackathonRun, getHackathonById, refundHackathonRun } from '@/lib/hackathons';
import { pipelineGuardrails } from '@/lib/config';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { getSubmission, resetPipeline, setSubmission } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { startPipeline } from '@/lib/open-innovation/submit';
import { isStale, logReviewRun, reviewPacingError } from '@/lib/open-innovation/review-runs';

/** Run the whole pipeline again. Organizers of the submission's hackathon only. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sub = await getSubmission(id);
  if (!sub) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  const user = await getSessionUser();
  if (!(await canManageHackathon(user, sub.hackathonId))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can re-run a review.' }, { status: 403 });
  }
  // A review that stopped reporting for 30 minutes is stuck, not running: allow starting it over
  if ((sub.status === 'running' || sub.status === 'queued') && !isStale(sub.updatedAt)) {
    return NextResponse.json({ success: false, error: 'This review is still running.' }, { status: 409 });
  }
  if (sub.shortlisted) {
    return NextResponse.json({ success: false, error: 'Remove it from the shortlist before re-running.' }, { status: 409 });
  }
  if ((await openMatchSubmissionIds(sub.hackathonId)).has(id)) {
    return NextResponse.json({ success: false, error: 'Close its arena match before re-running.' }, { status: 409 });
  }

  const hackathon = await getHackathonById(sub.hackathonId);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });

  const stuck = sub.status === 'running' || sub.status === 'queued';
  const currentRuns = sub.runCount ?? 1;
  const maxRuns = 1 + hackathon.quota.maxRerunsPerSubmission;
  // Restarting a stuck review is not a new review for the limit, since the first one never finished
  if (!stuck && !pipelineGuardrails().quotaDisabled && currentRuns >= maxRuns) {
    return NextResponse.json(
      {
        success: false,
        error: `This submission has reached the ${hackathon.quota.maxRerunsPerSubmission} re-review limit on the ${hackathon.quota.planName} plan.`,
      },
      { status: 429 },
    );
  }
  const pacing = await reviewPacingError(hackathon.id, id, 'rerun');
  if (pacing) return NextResponse.json({ success: false, error: pacing }, { status: 429 });

  const credit = await consumeHackathonRun(hackathon.id);
  if (!credit.ok) {
    return NextResponse.json({ success: false, error: credit.error, quota: credit.quota }, { status: 402 });
  }

  await resetPipeline(id, hackathon.config.judges);
  await setSubmission(id, { status: 'queued', score: null, judgeScores: {}, aiUsage: null, runCount: stuck ? currentRuns : currentRuns + 1 });
  await logReviewRun(hackathon.id, id, 'rerun', user?.id ?? null);
  const startError = await startPipeline(id);
  if (startError) {
    await refundHackathonRun(hackathon.id);
    return NextResponse.json({ success: false, error: startError }, { status: 503 });
  }
  return NextResponse.json({ success: true });
}
