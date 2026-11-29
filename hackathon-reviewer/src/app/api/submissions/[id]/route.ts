import { NextResponse } from 'next/server';
import { consumeHackathonRun, getHackathonById, refundHackathonRun } from '@/lib/hackathons';
import { pipelineGuardrails } from '@/lib/config';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { submissionSnapshot } from '@/lib/open-innovation/views';
import { getSubmission, listRevisions, recordRevision, resetPipeline, setSubmission, updateSubmissionFields } from '@/lib/open-innovation/store';
import { submissionInAnyMatch } from '@/lib/open-innovation/arena';
import { startPipeline, validateSubmission } from '@/lib/open-innovation/submit';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  const row = await getSubmission(id);
  if (!row) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  const isOwner = !!user && row.submittedBy === user.id;
  const canManage = await canManageHackathon(user, row.hackathonId);
  const snap = await submissionSnapshot(id, 0, { isOwner, canManage });
  if (!snap) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  const sub = snap.submission;
  const finished = sub.status === 'judged' || sub.status === 'failed';
  const viewer = {
    isOwner,
    canManage,
    canEdit: isOwner && finished && !row.shortlisted && !(await submissionInAnyMatch(id)),
  };
  // Only organizers see how the submission changed between reviews
  const revisions = canManage ? await listRevisions(id) : undefined;
  return NextResponse.json({ success: true, ...snap, viewer, revisions });
}

/**
 * The owner edits their submission and it is reviewed again from scratch.
 * Allowed while the hackathon is active, the last run has finished, and the
 * project is neither in the arena nor on the shortlist.
 *
 * The repository is fixed at first submission. Without that rule a team could
 * read its score, swap in a different project, and be judged again as often as
 * the re-review limit allows. Every edit is also kept in the revision log.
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

  if (sub.shortlisted) {
    return NextResponse.json({ success: false, error: 'This project is on the shortlist and can no longer be changed.' }, { status: 409 });
  }

  const checked = validateSubmission(await req.json().catch(() => ({})));
  if (!checked.ok) {
    return NextResponse.json({ success: false, error: 'Check the highlighted fields.', fields: checked.errors }, { status: 400 });
  }
  if (checked.fields.repoUrl.toLowerCase() !== sub.repoUrl.toLowerCase()) {
    return NextResponse.json(
      {
        success: false,
        error: 'The repository cannot be changed after you submit. Fix and push to the same repository instead.',
        fields: { repoUrl: 'This must stay ' + sub.repoUrl },
      },
      { status: 409 },
    );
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

  await recordRevision(sub);
  await updateSubmissionFields(id, checked.fields);
  await resetPipeline(id, hackathon.config.judges);
  await setSubmission(id, { status: 'queued', score: null, judgeScores: {}, aiUsage: null, runCount: currentRuns + 1 });
  const startError = await startPipeline(id);
  if (startError) await refundHackathonRun(hackathon.id);
  return NextResponse.json({ success: true, warning: startError ?? undefined });
}
