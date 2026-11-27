import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  AUTH_COOKIE_NAME,
  createUser,
  findUserByGoogleSub,
  findUserRecordByEmail,
  isInvitedOrganizer,
  linkGoogleAccount,
  type User,
  type UserRole,
} from '@/lib/auth';
import {
  GOOGLE_OAUTH_COOKIE,
  GOOGLE_PENDING_COOKIE,
  sessionCookieOptions,
  signOAuthState,
  signSessionToken,
  verifyOAuthState,
} from '@/lib/auth-crypto';
import { appBaseUrl } from '@/lib/dodo';

export const dynamic = 'force-dynamic';

interface OAuthStatePayload {
  state: string;
  codeVerifier: string;
  explicitRole: UserRole | null;
  next: string;
}

function redirectError(baseUrl: string, message: string) {
  return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent(message)}`);
}

export async function GET(req: Request) {
  const baseUrl = appBaseUrl(req);
  const store = await cookies();
  const rawStateCookie = store.get(GOOGLE_OAUTH_COOKIE)?.value;
  store.delete(GOOGLE_OAUTH_COOKIE);

  const url = new URL(req.url);
  if (url.searchParams.get('error')) {
    return redirectError(baseUrl, 'Google sign-in was cancelled or denied.');
  }

  const code = url.searchParams.get('code') || '';
  const state = url.searchParams.get('state') || '';
  const saved = verifyOAuthState<OAuthStatePayload>(rawStateCookie);

  if (!saved || !code || !state || saved.state !== state) {
    return redirectError(baseUrl, 'Google sign-in session expired. Please try again.');
  }

  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return redirectError(baseUrl, 'Google Sign-In is not configured on this server yet.');
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${baseUrl}/api/auth/google/callback`,
      grant_type: 'authorization_code',
      code_verifier: saved.codeVerifier,
    }),
  });

  if (!tokenRes.ok) {
    return redirectError(baseUrl, 'Failed to verify Google authorization code.');
  }

  const tokens = (await tokenRes.json()) as { access_token?: string };
  if (!tokens.access_token) {
    return redirectError(baseUrl, 'Missing access token from Google.');
  }

  const profileRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  if (!profileRes.ok) {
    return redirectError(baseUrl, 'Could not fetch your Google profile.');
  }

  const profile = (await profileRes.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  if (!profile.sub || !profile.email || !profile.email_verified) {
    return redirectError(baseUrl, 'A verified Google email address is required.');
  }

  const email = profile.email.trim().toLowerCase();
  let user: User | undefined = await findUserByGoogleSub(profile.sub);

  if (!user) {
    const existing = await findUserRecordByEmail(email);
    if (existing) {
      user = (await linkGoogleAccount(existing.user.id, profile.sub, profile.picture)) ?? existing.user;
    } else {
      const invitedAsOrganizer = await isInvitedOrganizer(email);
      const chosenRole: UserRole | null = saved.explicitRole ?? (invitedAsOrganizer ? 'organizer' : null);
      const displayName = (profile.name || email.split('@')[0]).trim().slice(0, 80);

      if (!chosenRole) {
        store.set(
          GOOGLE_PENDING_COOKIE,
          signOAuthState({
            sub: profile.sub,
            email,
            name: displayName,
            picture: profile.picture || '',
            next: saved.next || '',
          }),
          sessionCookieOptions(60 * 10),
        );
        const completeUrl = new URL(`${baseUrl}/login`);
        completeUrl.searchParams.set('completeGoogle', '1');
        if (saved.next) completeUrl.searchParams.set('next', saved.next);
        return NextResponse.redirect(completeUrl.toString());
      }

      user = await createUser({
        name: displayName,
        email,
        role: chosenRole,
        title: chosenRole === 'organizer' ? 'Organizer' : 'Participant',
        organization: '',
        avatarUrl: profile.picture,
        googleSub: profile.sub,
      });
    }
  }

  store.set(AUTH_COOKIE_NAME, signSessionToken(user.id), sessionCookieOptions());
  const dest = saved.next && saved.next.startsWith('/') ? saved.next : user.role === 'organizer' ? '/organize' : '/hackathons';
  return NextResponse.redirect(`${baseUrl}${dest}`);
}
