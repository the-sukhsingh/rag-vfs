import { NextResponse } from 'next/server';
import { inngest } from '@/inngest/client';
import { getHackathonById } from '@/lib/hackathons';
import { getSessionUser, isOrganizer } from '@/lib/session';
import { getSubmission, resetPipeline, setSubmission } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { normaliseConfig } from '@/lib/open-innovation/types';

/** Run the whole pipeline again, for example after adding an API key. Organizers only. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!isOrganizer(user)) {
    return NextResponse.json({ success: false, error: 'Only organizers can re-run a pipeline.' }, { status: 403 });
  }
  const { id } = await params;
  const sub = await getSubmission(id);
  if (!sub) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  if (sub.status === 'running' || sub.status === 'queued') {
    return NextResponse.json({ success: false, error: 'This pipeline is still running.' }, { status: 409 });
  }
  if ((await openMatchSubmissionIds(sub.hackathonId)).has(id)) {
    return NextResponse.json({ success: false, error: 'Close its arena match before re-running.' }, { status: 409 });
  }

  const hackathon = await getHackathonById(sub.hackathonId);
  await resetPipeline(id, normaliseConfig(hackathon?.config ?? null).judges);
  await setSubmission(id, { status: 'queued', score: null, judgeScores: {} });
  try {
    await inngest.send({ name: 'open-innovation/submission.created', data: { submissionId: id } });
  } catch (err) {
    await setSubmission(id, { status: 'failed' });
    return NextResponse.json(
      { success: false, error: `The pipeline could not start: ${(err as Error).message}` },
      { status: 503 },
    );
  }
  return NextResponse.json({ success: true });
}
