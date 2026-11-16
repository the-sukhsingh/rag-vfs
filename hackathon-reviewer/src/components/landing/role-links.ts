import type { User } from '@/lib/auth-types';

/** Where each landing call to action goes, for the viewer's role. */
export function roleLinks(user: User | null) {
  if (user?.role === 'organizer') {
    return {
      primary: { href: '/organize', label: 'Your hackathons' },
      secondary: { href: '/organize#new', label: 'Start a new one' },
    };
  }
  if (user?.role === 'participant') {
    return {
      primary: { href: '/hackathons', label: 'Find a hackathon' },
      secondary: { href: '/me', label: 'Your projects' },
    };
  }
  return {
    primary: { href: '/hackathons', label: 'Enter a hackathon' },
    secondary: { href: '/login?mode=signup&role=organizer', label: 'Run a hackathon' },
  };
}
