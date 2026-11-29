import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { listSubmissions } from '@/lib/open-innovation/store';
import { openMatchSubmissionIds } from '@/lib/open-innovation/arena';
import { startJudging } from '@/lib/open-innovation/judging';
import { rateLimit, tooMany } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * Run judging for every submission that is still waiting ("Judge all waiting").
 * Stops at the first problem that would repeat for the rest (no credits left,
 * reviews paced). Organizers of this hackathon only.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  const user = await getSessionUser();
  if (!(await canManageHackathon(user, hackathon.id))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can run judging.' }, { status: 403 });
  }
  const limit = await rateLimit('judge-all', hackathon.id, 6, 3600);
  if (!limit.ok) return tooMany(limit.retryAfter, 'bulk judging runs');

  const waiting = (await listSubmissions(hackathon.id))
    .filter((s) => s.status === 'submitted')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const open = await openMatchSubmissionIds(hackathon.id);

  let started = 0;
  let stoppedBecause: string | null = null;
  for (const sub of waiting) {
    const result = await startJudging(sub, hackathon, user?.id ?? null, { openMatches: open });
    if (result.ok) {
      started++;
      continue;
    }
    // Credits and pacing limits apply to everything that follows; stop instead of failing each one
    if (result.status === 402 || result.status === 429) {
      stoppedBecause = result.error;
      break;
    }
  }
  return NextResponse.json({ success: true, started, waiting: waiting.length, stoppedBecause });
}
