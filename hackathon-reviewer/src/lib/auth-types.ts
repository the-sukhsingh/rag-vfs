/**
 * Shared Auth Types & Constants
 * Safe for both Client and Server Components
 *
 * One account, one role. Organizers run hackathons; participants enter them.
 */

export type UserRole = 'organizer' | 'participant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  organization: string;
  avatarUrl?: string;
  /** True once the person has proved they own the email address */
  emailVerified?: boolean;
  createdAt: string;
}

export const AUTH_COOKIE_NAME = 'kiroween_reviewer_session';

export function normaliseRole(role: unknown): UserRole {
  return role === 'organizer' || role === 'lead_judge' ? 'organizer' : 'participant';
}

/** Demo accounts, one per role, for trying the app without signing up. */
export const DEMO_USERS: User[] = [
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
    // Kept from the earlier contender demo account so existing databases match
    id: 'usr_contender_03',
    name: 'Jordan Lee',
    email: 'jordan.lee@dev.io',
    role: 'participant',
    title: 'Builder',
    organization: 'Independent',
    createdAt: '2026-10-10T00:00:00Z',
  },
];
