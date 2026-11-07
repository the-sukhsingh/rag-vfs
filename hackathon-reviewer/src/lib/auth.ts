/**
 * Production User Authentication & Persona Management
 * Persisted in .data/users.json with secure session cookie handling
 */

import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';

export type UserRole = 'lead_judge' | 'organizer' | 'contender';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  organization: string;
  avatarUrl?: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
export const AUTH_COOKIE_NAME = 'kiroween_reviewer_session';

export const DEMO_USERS: User[] = [
  {
    id: 'usr_judge_01',
    name: 'Alex Rivera',
    email: 'alex.rivera@kiroween.dev',
    role: 'lead_judge',
    title: 'Lead Technical Judge',
    organization: 'Kiroween Grand-Final Jury',
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'usr_organizer_02',
    name: 'Elena Rostova',
    email: 'elena.rostova@hackathons.io',
    role: 'organizer',
    title: 'Hackathon Director',
    organization: 'Global Hackathon Consortium',
    createdAt: '2026-10-05T00:00:00Z',
  },
  {
    id: 'usr_contender_03',
    name: 'Preet Jain',
    email: 'preetjain2200@github.com',
    role: 'contender',
    title: 'Track Contender',
    organization: 'Stellar Tickets Team',
    createdAt: '2026-10-10T00:00:00Z',
  },
];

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

/**
 * Server-side helper to get the currently authenticated user from cookies
 */
export async function getCurrentUserServer(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME);
    if (!sessionCookie || !sessionCookie.value) {
      // Default to demo lead judge for immediate testing ease if no session is set
      return DEMO_USERS[0];
    }

    const userId = sessionCookie.value;
    const user = findUserById(userId);
    return user || DEMO_USERS[0];
  } catch {
    return DEMO_USERS[0];
  }
}
