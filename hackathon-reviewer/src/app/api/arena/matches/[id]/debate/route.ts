import { NextResponse } from 'next/server';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { getBattleState, restartBattle } from '@/lib/open-innovation/battle';

/** Start the AI debate for a match that has none, or restart a failed one. Organizers only. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await getBattleState(id);
  if (!state) return NextResponse.json({ success: false, error: 'Match not found.' }, { status: 404 });
  if (!(await canManageHackathon(await getSessionUser(), state.hackathonId))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can start a debate.' }, { status: 403 });
  }
  if (state.matchStatus !== 'open') {
    return NextResponse.json({ success: false, error: 'Voting has closed for this match.' }, { status: 409 });
  }
  if (state.status === 'pending' || state.status === 'running' || state.status === 'done') {
    return NextResponse.json({ success: false, error: 'This debate is already underway or finished.' }, { status: 409 });
  }
  const error = await restartBattle(id);
  if (error) return NextResponse.json({ success: false, error }, { status: 503 });
  return NextResponse.json({ success: true });
}
