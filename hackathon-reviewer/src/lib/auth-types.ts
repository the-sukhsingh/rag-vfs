/**
 * Shared Auth Types & Constants
 * Safe for both Client and Server Components
 */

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

