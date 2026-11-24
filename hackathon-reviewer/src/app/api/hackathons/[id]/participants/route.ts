import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

async function guard(id: string) {
  const hackathon = await getHackathonById(id);
  if (!hackathon) return { error: NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 }) };
  if (!(await canManageHackathon(await getSessionUser(), hackathon.id))) {
    return { error: NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can do this.' }, { status: 403 }) };
  }
  return { hackathon };
}

async function listParticipants(hackathonId: string) {
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select({
      userId: schema.hackathonParticipants.userId,
      status: schema.hackathonParticipants.status,
      requestedAt: schema.hackathonParticipants.createdAt,
      name: schema.users.name,
      email: schema.users.email,
    })
    .from(schema.hackathonParticipants)
    .leftJoin(schema.users, eq(schema.users.id, schema.hackathonParticipants.userId))
    .where(eq(schema.hackathonParticipants.hackathonId, hackathonId));
  return rows.sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard((await params).id);
  if ('error' in g) return g.error;
  return NextResponse.json({ success: true, participants: await listParticipants(g.hackathon.id) });
}

/** Approve or reject a join request. Organizers of this hackathon only. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard((await params).id);
  if ('error' in g) return g.error;
  const body = await req.json().catch(() => ({}));
  if (typeof body.userId !== 'string' || !['approved', 'rejected'].includes(body.status)) {
    return NextResponse.json({ success: false, error: 'Send a userId and a status of approved or rejected.' }, { status: 400 });
  }
  const updated = await getDb()
    .update(schema.hackathonParticipants)
    .set({ status: body.status })
    .where(and(eq(schema.hackathonParticipants.hackathonId, g.hackathon.id), eq(schema.hackathonParticipants.userId, body.userId)))
    .returning({ userId: schema.hackathonParticipants.userId });
  if (updated.length === 0) {
    return NextResponse.json({ success: false, error: 'That person has not asked to join.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, participants: await listParticipants(g.hackathon.id) });
}
