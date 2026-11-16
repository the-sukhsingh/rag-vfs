import { NextResponse } from 'next/server';
import { addOrganizer, getHackathonById, listOrganizers, removeOrganizer } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

async function guard(id: string) {
  const hackathon = await getHackathonById(id);
  if (!hackathon) return { error: NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 }) };
  const user = await getSessionUser();
  if (!(await canManageHackathon(user, hackathon.id))) {
    return { error: NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can do this.' }, { status: 403 }) };
  }
  return { hackathon, user: user! };
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard((await params).id);
  if ('error' in g) return g.error;
  return NextResponse.json({ success: true, organizers: await listOrganizers(g.hackathon.id) });
}

/**
 * Add a co-organizer by email. They can manage this hackathon once they sign
 * in with an organizer account on that email (now, or after signing up).
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard((await params).id);
  if ('error' in g) return g.error;
  const body = await req.json().catch(() => ({}));
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ success: false, error: 'Enter a valid email.' }, { status: 400 });
  }
  await addOrganizer(g.hackathon.id, email, g.user.email);
  return NextResponse.json({ success: true, organizers: await listOrganizers(g.hackathon.id) });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard((await params).id);
  if ('error' in g) return g.error;
  const body = await req.json().catch(() => ({}));
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const current = await listOrganizers(g.hackathon.id);
  if (!current.some((o) => o.email === email)) {
    return NextResponse.json({ success: false, error: 'That email is not an organizer here.' }, { status: 404 });
  }
  const managing = current.filter((o) => !o.participantAccount && o.name !== null);
  if (managing.length <= 1 && managing[0]?.email === email) {
    return NextResponse.json({ success: false, error: 'A hackathon needs at least one organizer who can sign in.' }, { status: 409 });
  }
  await removeOrganizer(g.hackathon.id, email);
  return NextResponse.json({ success: true, organizers: await listOrganizers(g.hackathon.id) });
}
