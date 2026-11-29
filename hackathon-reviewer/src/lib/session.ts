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
import { verifySessionToken } from './auth-crypto';
import { verificationRequired } from './email';

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const id = verifySessionToken(store.get(AUTH_COOKIE_NAME)?.value);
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
  // Invitations are matched by email, so the email must be proven: otherwise anyone could sign up with an invited address
  if (verificationRequired() && user.emailVerified === false) return false;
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

export type JoinStatus = 'none' | 'pending' | 'approved' | 'rejected';

/** Where this user stands with a hackathon: not requested, waiting, approved or turned down. */
export async function getJoinStatus(user: User | null, hackathonId: string): Promise<JoinStatus> {
  if (!isParticipant(user)) return 'none';
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select({ status: schema.hackathonParticipants.status })
    .from(schema.hackathonParticipants)
    .where(and(eq(schema.hackathonParticipants.hackathonId, hackathonId), eq(schema.hackathonParticipants.userId, user.id)))
    .limit(1);
  if (!row) return 'none';
  return row.status === 'approved' || row.status === 'rejected' ? row.status : 'pending';
}

/** Only participants an organizer approved may submit. */
export async function isHackathonParticipant(user: User | null, hackathonId: string): Promise<boolean> {
  return (await getJoinStatus(user, hackathonId)) === 'approved';
}

/** Ask to join a hackathon. Does nothing if a request already exists (a rejection stays until an organizer changes it). */
export async function requestToJoin(user: User, hackathonId: string): Promise<void> {
  await ensureDatabaseInitialized();
  await getDb()
    .insert(schema.hackathonParticipants)
    .values({ hackathonId, userId: user.id, status: 'pending', createdAt: new Date().toISOString() })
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

/** A message when this person must confirm their email before acting, otherwise null. */
export function unverifiedMessage(user: User): string | null {
  return verificationRequired() && user.emailVerified === false
    ? 'Confirm your email address first. Open the account menu and choose "Confirm your email" to get a link.'
    : null;
}
