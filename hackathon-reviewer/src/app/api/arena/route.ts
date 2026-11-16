import { NextResponse } from 'next/server';
import { getSessionUser, isOrganizer } from '@/lib/session';
import { ArenaError, generateMatchups, listMatches } from '@/lib/open-innovation/arena';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const hackathonId = new URL(req.url).searchParams.get('hackathonId');
  if (!hackathonId) return NextResponse.json({ success: false, error: 'hackathonId is required' }, { status: 400 });
  const user = await getSessionUser();
  const matches = await listMatches(hackathonId, user?.id ?? null);
  return NextResponse.json({ success: true, matches, signedIn: !!user, canManage: isOrganizer(user) });
}

/** Pair judged projects into new matches. Organizers only. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!isOrganizer(user)) {
    return NextResponse.json({ success: false, error: 'Only organizers can create matchups.' }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const hackathonId = typeof body.hackathonId === 'string' ? body.hackathonId : '';
  try {
    const created = await generateMatchups(hackathonId);
    return NextResponse.json({ success: true, created });
  } catch (err) {
    const status = err instanceof ArenaError ? err.status : 500;
    return NextResponse.json({ success: false, error: (err as Error).message }, { status });
  }
}
