import { NextResponse } from 'next/server';
import { consumeHackathonRun, getHackathonById, refundHackathonRun } from '@/lib/hackathons';
import { getSessionUser, isHackathonParticipant, isParticipant } from '@/lib/session';
import { createSubmission, getUserSubmission, listSubmissions } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { redactSubmission } from '@/lib/open-innovation/views';
import { startPipeline, validateSubmission } from '@/lib/open-innovation/submit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const hackathonId = new URL(req.url).searchParams.get('hackathonId');
  if (!hackathonId) {
    return NextResponse.json({ success: false, error: 'hackathonId is required' }, { status: 400 });
  }
  const [subs, open] = await Promise.all([listSubmissions(hackathonId), openMatchSubmissionIds(hackathonId)]);
  return NextResponse.json({
    success: true,
    submissions: subs.map((s) => (open.has(s.id) ? redactSubmission(s) : s)),
  });
}

/** A participant submits once per hackathon; the pipeline starts straight away. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to submit a project.' }, { status: 401 });
  if (!isParticipant(user)) {
    return NextResponse.json({ success: false, error: 'Only participant accounts can submit projects.' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const hackathon = typeof body.hackathonId === 'string' ? await getHackathonById(body.hackathonId) : undefined;
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (hackathon.status !== 'active') {
    return NextResponse.json({ success: false, error: 'This hackathon is not taking submissions.' }, { status: 409 });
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

  const credit = await consumeHackathonRun(hackathon.id);
  if (!credit.ok) {
    return NextResponse.json({ success: false, error: credit.error, quota: credit.quota }, { status: 402 });
  }

  const sub = await createSubmission({
    hackathonId: hackathon.id,
    ...checked.fields,
    submittedBy: user.id,
    judges: hackathon.config.judges,
  });
  const startError = await startPipeline(sub.id);
  if (startError) await refundHackathonRun(hackathon.id);
  return NextResponse.json({ success: true, submission: sub, warning: startError ?? undefined });
}
