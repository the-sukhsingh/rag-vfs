import { NextResponse } from 'next/server';
import { consumeHackathonRun, getHackathonById, refundHackathonRun } from '@/lib/hackathons';
import { submissionsOpen } from '@/lib/hackathon-types';
import { canManageHackathon, getSessionUser, isHackathonParticipant, isParticipant, unverifiedMessage } from '@/lib/session';
import { clientIp, rateLimit, tooMany } from '@/lib/rate-limit';
import { parseGitHubUrl } from '@/lib/github';
import { createSubmission, findSubmissionByRepo, getUserSubmission, isUniqueViolation, listSubmissions, replaceFlags } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { redactSubmission, shortlistHidesScores } from '@/lib/open-innovation/views';
import { startPipeline, validateSubmission } from '@/lib/open-innovation/submit';
import { inspectRepo, ownershipCode, readmeHasCode, scanInjection } from '@/lib/open-innovation/integrity';
import { logReviewRun, reviewPacingError } from '@/lib/open-innovation/review-runs';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const hackathonId = new URL(req.url).searchParams.get('hackathonId');
  if (!hackathonId) {
    return NextResponse.json({ success: false, error: 'hackathonId is required' }, { status: 400 });
  }
  const limit = await rateLimit('submissions-list', clientIp(req), 240, 60);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const [subs, open, hackathon, user] = await Promise.all([
    listSubmissions(hackathonId),
    openMatchSubmissionIds(hackathonId),
    getHackathonById(hackathonId),
    getSessionUser(),
  ]);
  const canManage = await canManageHackathon(user, hackathonId);
  return NextResponse.json({
    success: true,
    submissions: subs.map((s) => {
      const hide = open.has(s.id) || shortlistHidesScores(hackathon, { canManage, isOwner: !!user && s.submittedBy === user.id });
      return hide ? redactSubmission(s) : s;
    }),
  });
}

/** A participant submits once per hackathon; the pipeline starts straight away. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to submit a project.' }, { status: 401 });
  if (!isParticipant(user)) {
    return NextResponse.json({ success: false, error: 'Only participant accounts can submit projects.' }, { status: 403 });
  }
  const unverified = unverifiedMessage(user);
  if (unverified) return NextResponse.json({ success: false, error: unverified }, { status: 403 });

  const [byUser, byIp] = await Promise.all([rateLimit('submit-user', user.id, 10, 3600), rateLimit('submit-ip', clientIp(req), 30, 3600)]);
  if (!byUser.ok || !byIp.ok) return tooMany(Math.max(byUser.retryAfter, byIp.retryAfter), 'submission attempts');

  const body = await req.json().catch(() => ({}));
  const hackathon = typeof body.hackathonId === 'string' ? await getHackathonById(body.hackathonId) : undefined;
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (!submissionsOpen(hackathon)) {
    const closed = hackathon.status === 'active' && hackathon.submissionDeadline;
    return NextResponse.json(
      { success: false, error: closed ? 'The submission deadline has passed.' : 'This hackathon is not taking submissions.' },
      { status: 409 },
    );
  }

  if (!(await isHackathonParticipant(user, hackathon.id))) {
    return NextResponse.json({ success: false, error: 'An organizer must approve your request to join this hackathon before you can submit a project.' }, { status: 403 });
  }

  const existing = await getUserSubmission(hackathon.id, user.id);
  if (existing) {
    return NextResponse.json(
      { success: false, error: 'You already submitted to this hackathon. Edit that submission instead.', submissionId: existing.id },
      { status: 409 },
    );
  }

  const checked = validateSubmission(body);
  if (!checked.ok) {
    return NextResponse.json({ success: false, error: 'Check the highlighted fields.', fields: checked.errors }, { status: 400 });
  }

  const sameRepo = await findSubmissionByRepo(hackathon.id, checked.fields.repoUrl);
  if (sameRepo) {
    return NextResponse.json(
      { success: false, error: 'This repository has already been submitted to this hackathon.', fields: { repoUrl: 'Already submitted to this hackathon.' } },
      { status: 409 },
    );
  }

  // The repository must exist, be public and be a readable size; its history is checked against the event dates
  const parsed = parseGitHubUrl(checked.fields.repoUrl)!;
  const repo = await inspectRepo(parsed.owner, parsed.repo, hackathon.startDate);
  if (!repo.ok) {
    return NextResponse.json({ success: false, error: repo.error, fields: { repoUrl: repo.error } }, { status: 400 });
  }

  if (hackathon.config.requireRepoProof) {
    const code = ownershipCode(hackathon.id, user.id);
    const found = await readmeHasCode(parsed.owner, parsed.repo, code);
    if (found !== true) {
      const error =
        found === false
          ? `Add this line to the top of the repository's README, push it, then submit again: ${code}`
          : 'GitHub could not be reached to check your README. Try again in a minute.';
      return NextResponse.json({ success: false, error, fields: { repoUrl: error } }, { status: found === false ? 400 : 503 });
    }
  }

  const pacing = await reviewPacingError(hackathon.id, null, 'submit');
  if (pacing) return NextResponse.json({ success: false, error: pacing }, { status: 429 });

  const credit = await consumeHackathonRun(hackathon.id);
  if (!credit.ok) {
    return NextResponse.json({ success: false, error: credit.error, quota: credit.quota }, { status: 402 });
  }

  let sub;
  try {
    sub = await createSubmission({
      hackathonId: hackathon.id,
      ...checked.fields,
      submittedBy: user.id,
      judges: hackathon.config.judges,
    });
  } catch (err) {
    // Two requests raced past the checks above; the database index let only one through
    await refundHackathonRun(hackathon.id);
    if (isUniqueViolation(err)) {
      return NextResponse.json({ success: false, error: 'You already submitted to this hackathon, or this repository was already entered.' }, { status: 409 });
    }
    throw err;
  }
  await logReviewRun(hackathon.id, sub.id, 'submit', user.id);
  await replaceFlags(sub.id, 'submit', [...repo.flags, ...scanInjection(checked.fields.pitch, 'pitch', 'submit')]);
  const startError = await startPipeline(sub.id);
  if (startError) await refundHackathonRun(hackathon.id);
  return NextResponse.json({ success: true, submission: sub, warning: startError ?? undefined });
}
