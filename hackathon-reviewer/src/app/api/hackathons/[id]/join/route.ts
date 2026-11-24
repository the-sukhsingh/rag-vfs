import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { getJoinStatus, getSessionUser, isParticipant, requestToJoin } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** A participant asks to join. An organizer must approve before they can submit. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to request to join.' }, { status: 401 });
  if (!isParticipant(user)) {
    return NextResponse.json({ success: false, error: 'Only participant accounts can join a hackathon.' }, { status: 403 });
  }
  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (hackathon.status === 'completed') {
    return NextResponse.json({ success: false, error: 'This hackathon has finished.' }, { status: 409 });
  }
  await requestToJoin(user, hackathon.id);
  return NextResponse.json({ success: true, status: await getJoinStatus(user, hackathon.id) });
}
