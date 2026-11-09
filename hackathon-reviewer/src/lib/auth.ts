/**
 * Server-Side User Authentication & Persistence
 * Backed by real SQLite database table 'users' via Drizzle ORM
 */

import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { getDb, ensureDatabaseInitialized, schema } from '@/db';
import { User, UserRole, DEMO_USERS, AUTH_COOKIE_NAME } from './auth-types';

export * from './auth-types';

function mapRowToUser(row: typeof schema.users.$inferSelect): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role as UserRole,
    title: row.title,
    organization: row.organization,
    avatarUrl: row.avatarUrl || undefined,
    createdAt: row.createdAt,
  };
}

export async function getAllUsers(): Promise<User[]> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const rows = await db.select().from(schema.users);
  return rows.length > 0 ? rows.map(mapRowToUser) : [...DEMO_USERS];
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email.toLowerCase()))
    .limit(1);

  return row ? mapRowToUser(row) : undefined;
}

export async function findUserById(id: string): Promise<User | undefined> {
  await ensureDatabaseInitialized();
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1);

  return row ? mapRowToUser(row) : undefined;
}

export async function createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  await ensureDatabaseInitialized();
  const db = getDb();

  const existing = await findUserByEmail(userData.email);
  if (existing) {
    return existing;
  }

  const newUser: User = {
    ...userData,
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  await db.insert(schema.users).values({
    id: newUser.id,
    name: newUser.name,
    email: newUser.email.toLowerCase(),
    role: newUser.role,
    title: newUser.title,
    organization: newUser.organization,
    avatarUrl: newUser.avatarUrl,
    createdAt: newUser.createdAt,
  });

  return newUser;
}

export async function getCurrentUserServer(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME);
    if (!sessionCookie || !sessionCookie.value) {
      return DEMO_USERS[0];
    }

    const userId = sessionCookie.value;
    const user = await findUserById(userId);
    return user || DEMO_USERS[0];
  } catch {
    return DEMO_USERS[0];
  }
}
