/**
 * Server-side user persistence, backed by the 'users' table.
 */

import { eq } from 'drizzle-orm';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { User, normaliseRole } from './auth-types';

export * from './auth-types';

function mapRowToUser(row: typeof schema.users.$inferSelect): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: normaliseRole(row.role),
    title: row.title,
    organization: row.organization,
    avatarUrl: row.avatarUrl || undefined,
    createdAt: row.createdAt,
  };
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  await ensureDatabaseInitialized();
  const [row] = await getDb()
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email.trim().toLowerCase()))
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
export async function createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  await ensureDatabaseInitialized();
  const email = userData.email.trim().toLowerCase();
  if (await findUserByEmail(email)) throw new AccountExistsError('An account with this email already exists. Sign in instead.');

  const newUser: User = {
    ...userData,
    email,
    role: normaliseRole(userData.role),
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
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
    createdAt: newUser.createdAt,
  });

  return newUser;
}
