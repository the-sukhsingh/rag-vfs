import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { getSubmission } from '@/lib/open-innovation/store';
import { startJudging } from '@/lib/open-innovation/judging';

/**
 * Run judging for one submission: its first run, or a re-run. Organizers of the
 * submission's hackathon only; participants can never start a review.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sub = await getSubmission(id);
  if (!sub) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  const user = await getSessionUser();
  if (!(await canManageHackathon(user, sub.hackathonId))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can run judging.' }, { status: 403 });
  }
  const hackathon = await getHackathonById(sub.hackathonId);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });

  const result = await startJudging(sub, hackathon, user?.id ?? null);
  if (!result.ok) return NextResponse.json({ success: false, error: result.error }, { status: result.status });
  return NextResponse.json({ success: true });
}
