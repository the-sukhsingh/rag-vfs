import { NextResponse } from 'next/server';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { ArenaError, closeMatch, getMatchRow } from '@/lib/open-innovation/arena';

/**
 * Close voting and settle the match, or start the sudden-death re-vote when the result is
 * too close. Organizers of the match's hackathon only.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const match = await getMatchRow(id);
    if (!(await canManageHackathon(await getSessionUser(), match.hackathonId))) {
      return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can close a match.' }, { status: 403 });
    }
    const { tiebreakEndsAt } = await closeMatch(id);
    return NextResponse.json({ success: true, tiebreakEndsAt });
  } catch (err) {
    const status = err instanceof ArenaError ? err.status : 500;
    return NextResponse.json({ success: false, error: (err as Error).message }, { status });
  }
}
