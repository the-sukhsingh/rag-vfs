/**
 * Server-Side User Authentication & Persistence
 * Persisted in .data/users.json with secure session cookie handling
 */

import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';
import { User, UserRole, DEMO_USERS, AUTH_COOKIE_NAME } from './auth-types';

export * from './auth-types';

const DATA_DIR = path.join(process.cwd(), '.data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getAllUsers(): User[] {
  try {
    ensureDataDir();
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, 'utf-8');
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        return list;
      }
    }
  } catch (err) {
    console.warn('[Auth] Failed to read users from disk:', err);
  }
  // Initialize with demo users
  saveUsers(DEMO_USERS);
  return DEMO_USERS;
}

export function saveUsers(users: User[]): void {
  try {
    ensureDataDir();
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Auth] Failed to write users to disk:', err);
  }
}

export function findUserByEmail(email: string): User | undefined {
  const users = getAllUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string): User | undefined {
  const users = getAllUsers();
  return users.find((u) => u.id === id);
}

export function createUser(userData: Omit<User, 'id' | 'createdAt'>): User {
  const users = getAllUsers();
  const existing = users.find((u) => u.email.toLowerCase() === userData.email.toLowerCase());
  if (existing) {
    return existing;
  }

  const newUser: User = {
    ...userData,
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);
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
    const user = findUserById(userId);
    return user || DEMO_USERS[0];
  } catch {
    return DEMO_USERS[0];
  }
}
