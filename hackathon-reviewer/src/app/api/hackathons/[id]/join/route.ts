import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { getSessionUser, isParticipant, joinHackathon } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** A participant joins a hackathon. Joining is what allows them to submit a project. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to join a hackathon.' }, { status: 401 });
  if (!isParticipant(user)) {
    return NextResponse.json({ success: false, error: 'Only participant accounts can join a hackathon.' }, { status: 403 });
  }
  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (hackathon.status === 'completed') {
    return NextResponse.json({ success: false, error: 'This hackathon has finished.' }, { status: 409 });
  }
  await joinHackathon(user, hackathon.id);
  return NextResponse.json({ success: true });
}
