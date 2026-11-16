/**
 * The signed-in user, or null.
 *
 * Unlike getCurrentUserServer() in auth.ts, which falls back to a demo user
 * for display, this never invents a session: it is for actions that need a
 * real login (submitting, voting, organizer controls).
 */

import { cookies } from 'next/headers';
import { AUTH_COOKIE_NAME, findUserById, type User } from './auth';

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const id = store.get(AUTH_COOKIE_NAME)?.value;
  if (!id) return null;
  return (await findUserById(id)) ?? null;
}

export function isOrganizer(user: User | null) {
  return !!user && (user.role === 'organizer' || user.role === 'lead_judge');
}
