import { NextResponse } from 'next/server';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { ArenaError, getMatchRow, startMatch } from '@/lib/open-innovation/arena';

/** Start the battle for a ready match: opens voting and writes the comparison card. Organizers of the match's hackathon only. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const match = await getMatchRow(id);
    if (!(await canManageHackathon(await getSessionUser(), match.hackathonId))) {
      return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can start a battle.' }, { status: 403 });
    }
    const { cardError } = await startMatch(id);
    return NextResponse.json({ success: true, cardError });
  } catch (err) {
    const status = err instanceof ArenaError ? err.status : 500;
    return NextResponse.json({ success: false, error: (err as Error).message }, { status });
  }
}
