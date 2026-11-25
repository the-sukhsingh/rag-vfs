import { NextResponse } from 'next/server';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { ArenaError, generateMatchups, listMatches } from '@/lib/open-innovation/arena';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const hackathonId = new URL(req.url).searchParams.get('hackathonId');
  if (!hackathonId) return NextResponse.json({ success: false, error: 'hackathonId is required' }, { status: 400 });
  const user = await getSessionUser();
  const canManage = await canManageHackathon(user, hackathonId);
  // The running tally is limited inside listMatches to people it cannot sway: organizers, those who voted, the teams.
  const matches = await listMatches(hackathonId, user?.id ?? null, canManage);
  return NextResponse.json({
    success: true,
    matches,
    signedIn: !!user,
    userId: user?.id ?? null,
    canManage,
  });
}

/** Pair judged projects into new matches. Organizers of this hackathon only. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const hackathonId = typeof body.hackathonId === 'string' ? body.hackathonId : '';
  if (!(await canManageHackathon(await getSessionUser(), hackathonId))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can build the bracket.' }, { status: 403 });
  }
  try {
    const { matches, rounds } = await generateMatchups(hackathonId);
    return NextResponse.json({ success: true, created: matches, rounds });
  } catch (err) {
    const status = err instanceof ArenaError ? err.status : 500;
    return NextResponse.json({ success: false, error: (err as Error).message }, { status });
  }
}
