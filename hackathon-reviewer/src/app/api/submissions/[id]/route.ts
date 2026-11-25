import { NextResponse } from 'next/server';
import { consumeHackathonRun, getHackathonById, refundHackathonRun } from '@/lib/hackathons';
import { pipelineGuardrails } from '@/lib/config';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { submissionSnapshot } from '@/lib/open-innovation/views';
import { getSubmission, resetPipeline, setSubmission, updateSubmissionFields } from '@/lib/open-innovation/store';
import { submissionInAnyMatch } from '@/lib/open-innovation/arena';
import { startPipeline, validateSubmission } from '@/lib/open-innovation/submit';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const snap = await submissionSnapshot(id);
  if (!snap) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  const user = await getSessionUser();
  const sub = snap.submission;
  const isOwner = !!user && sub.submittedBy === user.id;
  const finished = sub.status === 'judged' || sub.status === 'failed';
  const viewer = {
    isOwner,
    canManage: await canManageHackathon(user, sub.hackathonId),
    canEdit: isOwner && finished && !(await submissionInAnyMatch(id)),
  };
  return NextResponse.json({ success: true, ...snap, viewer });
}

/**
 * The owner edits their submission and it is reviewed again from scratch.
 * Allowed while the hackathon is active, the last run has finished, and the
 * project has not entered the arena.
 */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  const sub = await getSubmission(id);
  if (!sub) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  if (!user || sub.submittedBy !== user.id) {
    return NextResponse.json({ success: false, error: 'Only the person who submitted this project can edit it.' }, { status: 403 });
  }
  const hackathon = await getHackathonById(sub.hackathonId);
  if (!hackathon || hackathon.status !== 'active') {
    return NextResponse.json({ success: false, error: 'This hackathon is no longer taking changes.' }, { status: 409 });
  }
  if (sub.status === 'queued' || sub.status === 'running') {
    return NextResponse.json({ success: false, error: 'Wait for the current review to finish.' }, { status: 409 });
  }
  if (await submissionInAnyMatch(id)) {
    return NextResponse.json({ success: false, error: 'This project is in the arena and can no longer be changed.' }, { status: 409 });
  }

  const checked = validateSubmission(await req.json().catch(() => ({})));
  if (!checked.ok) {
    return NextResponse.json({ success: false, error: 'Check the highlighted fields.', fields: checked.errors }, { status: 400 });
  }

  const currentRuns = sub.runCount ?? 1;
  const maxRuns = 1 + hackathon.quota.maxRerunsPerSubmission;
  if (!pipelineGuardrails().quotaDisabled && currentRuns >= maxRuns) {
    return NextResponse.json(
      {
        success: false,
        error: `This submission has reached the ${hackathon.quota.maxRerunsPerSubmission} re-review limit on the ${hackathon.quota.planName} plan.`,
      },
      { status: 429 },
    );
  }
  const credit = await consumeHackathonRun(hackathon.id);
  if (!credit.ok) {
    return NextResponse.json({ success: false, error: credit.error, quota: credit.quota }, { status: 402 });
  }

  await updateSubmissionFields(id, checked.fields);
  await resetPipeline(id, hackathon.config.judges);
  await setSubmission(id, { status: 'queued', score: null, judgeScores: {}, aiUsage: null, runCount: currentRuns + 1 });
  const startError = await startPipeline(id);
  if (startError) await refundHackathonRun(hackathon.id);
  return NextResponse.json({ success: true, warning: startError ?? undefined });
}
