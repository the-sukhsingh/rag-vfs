/**
 * The signed-in user, and what they may do.
 *
 * Organizers manage only the hackathons they are listed on
 * (hackathon_organizers, matched by email). Participants submit and vote.
 */

import { and, eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { AUTH_COOKIE_NAME, findUserById, type User } from './auth';

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const id = store.get(AUTH_COOKIE_NAME)?.value;
  if (!id) return null;
  return (await findUserById(id)) ?? null;
}

export function isOrganizer(user: User | null): user is User {
  return !!user && user.role === 'organizer';
}

export function isParticipant(user: User | null): user is User {
  return !!user && user.role === 'participant';
}

export async function canManageHackathon(user: User | null, hackathonId: string): Promise<boolean> {
  if (!isOrganizer(user)) return false;
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select({ email: schema.hackathonOrganizers.email })
    .from(schema.hackathonOrganizers)
    .where(
      and(
        eq(schema.hackathonOrganizers.hackathonId, hackathonId),
        eq(schema.hackathonOrganizers.email, user.email.toLowerCase()),
      ),
    )
    .limit(1);
  return !!row;
}

/** Has this user joined the hackathon? Only joined participants may submit. */
export async function isHackathonParticipant(user: User | null, hackathonId: string): Promise<boolean> {
  if (!isParticipant(user)) return false;
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select({ userId: schema.hackathonParticipants.userId })
    .from(schema.hackathonParticipants)
    .where(and(eq(schema.hackathonParticipants.hackathonId, hackathonId), eq(schema.hackathonParticipants.userId, user.id)))
    .limit(1);
  return !!row;
}

/** Join a hackathon. Safe to call twice. */
export async function joinHackathon(user: User, hackathonId: string): Promise<void> {
  await ensureDatabaseInitialized();
  await getDb()
    .insert(schema.hackathonParticipants)
    .values({ hackathonId, userId: user.id, createdAt: new Date().toISOString() })
    .onConflictDoNothing();
}

/** Hackathon ids this organizer manages. */
export async function managedHackathonIds(user: User | null): Promise<string[]> {
  if (!isOrganizer(user)) return [];
  await ensureDatabaseInitialized();
  const rows = await getDb()
    .select({ id: schema.hackathonOrganizers.hackathonId })
    .from(schema.hackathonOrganizers)
    .where(eq(schema.hackathonOrganizers.email, user.email.toLowerCase()));
  return rows.map((r) => r.id);
}
