import { NextResponse } from 'next/server';
import { createHackathon, getAllHackathons } from '@/lib/hackathons';
import { getSessionUser, isOrganizer, managedHackathonIds, unverifiedMessage } from '@/lib/session';
import { rateLimit, tooMany } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [hackathons, user] = await Promise.all([getAllHackathons(), getSessionUser()]);
  const managed = new Set(await managedHackathonIds(user));
  return NextResponse.json({
    success: true,
    hackathons: hackathons.map((h) => ({ ...h, canManage: managed.has(h.id) })),
  });
}

/** Organizers create hackathons and become their first organizer. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!isOrganizer(user)) {
    return NextResponse.json({ success: false, error: 'Only organizer accounts can create hackathons.' }, { status: 403 });
  }
  const unverified = unverifiedMessage(user);
  if (unverified) return NextResponse.json({ success: false, error: unverified }, { status: 403 });
  const limit = await rateLimit('hackathon-create', user.id, 10, 3600);
  if (!limit.ok) return tooMany(limit.retryAfter, 'hackathons created');
  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) return NextResponse.json({ success: false, error: 'Give the hackathon a name.' }, { status: 400 });
  const hackathon = await createHackathon({
    name,
    description: typeof body.description === 'string' ? body.description : undefined,
    creatorEmail: user.email,
  });
  return NextResponse.json({ success: true, hackathon: { ...hackathon, canManage: true } });
}
