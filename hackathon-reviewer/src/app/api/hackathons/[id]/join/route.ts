import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { getJoinStatus, getSessionUser, isParticipant, requestToJoin, unverifiedMessage } from '@/lib/session';
import { clientIp, rateLimit, tooMany } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/** A participant asks to join. An organizer must approve before they can submit. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to request to join.' }, { status: 401 });
  if (!isParticipant(user)) {
    return NextResponse.json({ success: false, error: 'Only participant accounts can join a hackathon.' }, { status: 403 });
  }
  const unverified = unverifiedMessage(user);
  if (unverified) return NextResponse.json({ success: false, error: unverified }, { status: 403 });

  const [byUser, byIp] = await Promise.all([rateLimit('join-user', user.id, 20, 3600), rateLimit('join-ip', clientIp(req), 60, 3600)]);
  if (!byUser.ok || !byIp.ok) return tooMany(Math.max(byUser.retryAfter, byIp.retryAfter), 'join requests');

  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (hackathon.status === 'completed') {
    return NextResponse.json({ success: false, error: 'This hackathon has finished.' }, { status: 409 });
  }
  await requestToJoin(user, hackathon.id);
  return NextResponse.json({ success: true, status: await getJoinStatus(user, hackathon.id) });
}
