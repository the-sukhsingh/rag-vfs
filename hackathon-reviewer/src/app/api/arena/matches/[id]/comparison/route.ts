import { NextResponse } from 'next/server';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { getCardState, startComparison } from '@/lib/open-innovation/comparison';

/** Write the comparison card again after it failed. Organizers only. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await getCardState(id);
  if (!state) return NextResponse.json({ success: false, error: 'Match not found.' }, { status: 404 });
  if (!(await canManageHackathon(await getSessionUser(), state.hackathonId))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can do that.' }, { status: 403 });
  }
  if (state.matchStatus !== 'open') {
    return NextResponse.json({ success: false, error: 'The match is not live.' }, { status: 409 });
  }
  if (state.status === 'pending' || state.status === 'done') {
    return NextResponse.json({ success: false, error: 'The comparison is already written or being written.' }, { status: 409 });
  }
  const error = await startComparison(id);
  if (error) return NextResponse.json({ success: false, error }, { status: 503 });
  return NextResponse.json({ success: true });
}
