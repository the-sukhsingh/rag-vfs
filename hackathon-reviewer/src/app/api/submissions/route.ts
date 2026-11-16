import { NextResponse } from 'next/server';
import { inngest } from '@/inngest/client';
import { getHackathonById } from '@/lib/hackathons';
import { parseGitHubUrl } from '@/lib/github';
import { getSessionUser } from '@/lib/session';
import { createSubmission, listSubmissions, logEvent, setSubmission } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { redactSubmission } from '@/lib/open-innovation/views';
import { isYouTubeUrl, normaliseConfig } from '@/lib/open-innovation/types';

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

function text(v: unknown, max: number) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, error: 'Sign in to submit a project.' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const hackathonId = text(body.hackathonId, 120);
  const teamName = text(body.teamName, 80);
  const repoUrl = text(body.repoUrl, 300);
  const demoUrl = text(body.demoUrl, 300);
  const pitch = text(body.pitch, 1200);

  const hackathon = hackathonId ? await getHackathonById(hackathonId) : undefined;
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (hackathon.mode !== 'open-innovation') {
    return NextResponse.json({ success: false, error: 'This hackathon does not take open-innovation submissions.' }, { status: 400 });
  }

  const errors: Record<string, string> = {};
  if (!teamName) errors.teamName = 'Enter a team or project name.';
  const parsed = parseGitHubUrl(repoUrl);
  if (!parsed || !/^https?:\/\/(www\.)?github\.com\//i.test(repoUrl)) errors.repoUrl = 'Enter a GitHub repository URL.';
  if (!isYouTubeUrl(demoUrl)) errors.demoUrl = 'Enter a public YouTube video link.';
  if (pitch.length < 20) errors.pitch = 'Describe the project in at least 20 characters.';
  if (Object.keys(errors).length) {
    return NextResponse.json({ success: false, error: 'Check the highlighted fields.', fields: errors }, { status: 400 });
  }

  const config = normaliseConfig(hackathon.config ?? null);
  const sub = await createSubmission({
    hackathonId: hackathon.id,
    teamName,
    repoUrl: parsed!.fullUrl,
    demoUrl,
    pitch,
    submittedBy: user.id,
    judges: config.judges,
  });

  try {
    await inngest.send({ name: 'open-innovation/submission.created', data: { submissionId: sub.id } });
  } catch (err) {
    await setSubmission(sub.id, { status: 'failed' });
    await logEvent(sub.id, 'code', `Could not start the pipeline: ${(err as Error).message}`, 'error');
    return NextResponse.json(
      {
        success: false,
        error: 'The pipeline could not start. Is the Inngest dev server running (npx inngest-cli dev)?',
        submissionId: sub.id,
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ success: true, submission: sub });
}
