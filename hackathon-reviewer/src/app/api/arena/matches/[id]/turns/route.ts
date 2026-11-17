import { NextResponse } from 'next/server';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { BATTLE_ROUNDS, getBattleState, listTurns } from '@/lib/open-innovation/battle';

export const dynamic = 'force-dynamic';

/** The debate transcript of a match. Public: everyone watching sees the same questions and answers. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await getBattleState(id);
  if (!state) return NextResponse.json({ success: false, error: 'Match not found.' }, { status: 404 });
  const after = Number(new URL(req.url).searchParams.get('after'));
  const turns = await listTurns(id, Number.isFinite(after) ? after : -1);
  return NextResponse.json({
    success: true,
    turns,
    status: state.status,
    error: state.error,
    rounds: BATTLE_ROUNDS,
    matchOpen: state.matchStatus === 'open',
    canManage: await canManageHackathon(await getSessionUser(), state.hackathonId),
  });
}
