/**
 * Server-side user persistence, backed by the 'users' table.
 */

import { eq } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { User, normaliseRole } from './auth-types';

export * from './auth-types';

export interface UserAuthRecord {
  user: User;
  passwordHash: string | null;
  googleSub: string | null;
}

function mapRowToUser(row: typeof schema.users.$inferSelect): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: normaliseRole(row.role),
    title: row.title,
    organization: row.organization,
    avatarUrl: row.avatarUrl || undefined,
    emailVerified: !!row.emailVerifiedAt,
    createdAt: row.createdAt,
  };
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const rec = await findUserRecordByEmail(email);
  return rec?.user;
}

export async function findUserRecordByEmail(email: string): Promise<UserAuthRecord | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email.trim().toLowerCase()))
    .limit(1);
  if (!row) return undefined;
  return {
    user: mapRowToUser(row),
    passwordHash: row.passwordHash ?? null,
    googleSub: row.googleSub ?? null,
  };
}

export async function findUserByGoogleSub(googleSub: string): Promise<User | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select()
    .from(schema.users)
    .where(eq(schema.users.googleSub, googleSub))
    .limit(1);
  return row ? mapRowToUser(row) : undefined;
}

export async function findUserById(id: string): Promise<User | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb().select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
  return row ? mapRowToUser(row) : undefined;
}

export class AccountExistsError extends Error {}

/** Create an account. An email can hold only one account, with one role. */
export async function createUser(
  userData: Omit<User, 'id' | 'createdAt' | 'emailVerified'> & { passwordHash?: string | null; googleSub?: string | null; emailVerified?: boolean },
): Promise<User> {
  await ensureDatabaseInitialized();
  const email = userData.email.trim().toLowerCase();
  if (await findUserByEmail(email)) throw new AccountExistsError('An account with this email already exists. Sign in instead.');

  const newUser: User = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: userData.name,
    email,
    role: normaliseRole(userData.role),
    title: userData.title,
    organization: userData.organization,
    avatarUrl: userData.avatarUrl,
    createdAt: new Date().toISOString(),
  };

  await getDb().insert(schema.users).values({
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    title: newUser.title,
    organization: newUser.organization,
    avatarUrl: newUser.avatarUrl,
    passwordHash: userData.passwordHash ?? null,
    googleSub: userData.googleSub ?? null,
    // Signing in with Google already proves the email, so those accounts start verified
    emailVerifiedAt: userData.emailVerified || userData.googleSub ? newUser.createdAt : null,
    createdAt: newUser.createdAt,
  });

  return { ...newUser, emailVerified: !!(userData.emailVerified || userData.googleSub) };
}

export async function isInvitedOrganizer(email: string): Promise<boolean> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select({ email: schema.hackathonOrganizers.email })
    .from(schema.hackathonOrganizers)
    .where(eq(schema.hackathonOrganizers.email, email.trim().toLowerCase()))
    .limit(1);
  return !!row;
}

/**
 * Attach a Google identity to an existing account. Google has just proven the
 * email, so the account becomes verified. If the email was never verified, whoever
 * created the account may not be its owner (they could have signed up with
 * someone else's address), so the password they set is removed.
 */
export async function linkGoogleAccount(userId: string, googleSub: string, avatarUrl?: string): Promise<User | undefined> {
  await ensureDatabaseInitialized();
  const before = await findUserById(userId);
  await getDb()
    .update(schema.users)
    .set({
      googleSub,
      emailVerifiedAt: new Date().toISOString(),
      ...(before && !before.emailVerified ? { passwordHash: null } : {}),
      ...(avatarUrl ? { avatarUrl } : {}),
    })
    .where(eq(schema.users.id, userId));
  return findUserById(userId);
}

export async function markEmailVerified(userId: string): Promise<User | undefined> {
  await ensureDatabaseInitialized();
  await getDb()
    .update(schema.users)
    .set({ emailVerifiedAt: new Date().toISOString() })
    .where(eq(schema.users.id, userId));
  return findUserById(userId);
}
