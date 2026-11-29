import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { submissionsOpen } from '@/lib/hackathon-types';
import { canManageHackathon, getSessionUser, unverifiedMessage } from '@/lib/session';
import { clientIp, rateLimit, tooMany } from '@/lib/rate-limit';
import { parseGitHubUrl } from '@/lib/github';
import { submissionSnapshot } from '@/lib/open-innovation/views';
import { getFlags, getSubmission, listRevisions, recordRevision, replaceFlags, resetPipeline, setSubmission, updateSubmissionFields } from '@/lib/open-innovation/store';
import { submissionInAnyMatch } from '@/lib/open-innovation/arena';
import { validateSubmission } from '@/lib/open-innovation/submit';
import { inspectRepo, scanInjection } from '@/lib/open-innovation/integrity';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const limit = await rateLimit('submission-view', clientIp(req), 240, 60);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const user = await getSessionUser();
  const row = await getSubmission(id);
  if (!row) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  const isOwner = !!user && row.submittedBy === user.id;
  const canManage = await canManageHackathon(user, row.hackathonId);
  const snap = await submissionSnapshot(id, 0, { isOwner, canManage });
  if (!snap) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  const sub = snap.submission;
  const finished = sub.status === 'submitted' || sub.status === 'judged' || sub.status === 'failed';
  const hackathon = await getHackathonById(row.hackathonId);
  const viewer = {
    isOwner,
    canManage,
    canEdit: isOwner && finished && !row.shortlisted && !!hackathon && submissionsOpen(hackathon) && !(await submissionInAnyMatch(id)),
  };
  // Only organizers see how the submission changed between reviews, and what was flagged about it
  const [revisions, flags] = canManage ? await Promise.all([listRevisions(id), getFlags(id)]) : [undefined, undefined];
  return NextResponse.json({ success: true, ...snap, viewer, revisions, flags });
}

/**
 * The owner edits their submission. Saving never starts a review: if it had been judged,
 * the old score is cleared and it waits for an organizer to run judging again.
 * Allowed while the hackathon is open (active and before its deadline), no review
 * is in progress, and the project is neither in the arena nor on the shortlist.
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
  const unverified = unverifiedMessage(user);
  if (unverified) return NextResponse.json({ success: false, error: unverified }, { status: 403 });

  const limit = await rateLimit('edit-user', user.id, 20, 3600);
  if (!limit.ok) return tooMany(limit.retryAfter, 'edits');

  const hackathon = await getHackathonById(sub.hackathonId);
  if (!hackathon || !submissionsOpen(hackathon)) {
    const passed = hackathon?.status === 'active' && hackathon.submissionDeadline;
    return NextResponse.json(
      { success: false, error: passed ? 'The submission deadline has passed, so changes are closed.' : 'This hackathon is no longer taking changes.' },
      { status: 409 },
    );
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

  // The score belongs to the old version, so it is not kept once the entry changes
  const judgedBefore = sub.status === 'judged' || sub.status === 'failed';
  if (judgedBefore) await recordRevision(sub);
  await updateSubmissionFields(id, checked.fields);
  if (judgedBefore) {
    await resetPipeline(id, hackathon.config.judges);
    await setSubmission(id, { status: 'submitted', score: null, judgeScores: {}, aiUsage: null });
  }

  // Same repository, so only the repo-history flags are refreshed; the pitch may have changed
  const parsed = parseGitHubUrl(sub.repoUrl);
  const repo = parsed ? await inspectRepo(parsed.owner, parsed.repo, hackathon.startDate) : null;
  await replaceFlags(id, 'submit', [...(repo?.ok ? repo.flags : []), ...scanInjection(checked.fields.pitch, 'pitch', 'submit')]);

  // Saving never starts a review: an organizer runs judging
  return NextResponse.json({ success: true });
}