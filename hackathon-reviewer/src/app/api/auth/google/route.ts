import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { appBaseUrl } from '@/lib/dodo';
import { GOOGLE_OAUTH_COOKIE, sessionCookieOptions, signOAuthState } from '@/lib/auth-crypto';
import type { UserRole } from '@/lib/auth-types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  const baseUrl = appBaseUrl(req);

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${baseUrl}/login?error=${encodeURIComponent('Google Sign-In is not configured on this server yet.')}`,
    );
  }

  const url = new URL(req.url);
  const roleParam = url.searchParams.get('role');
  const explicitRole: UserRole | null =
    roleParam === 'organizer' || roleParam === 'participant' ? roleParam : null;
  const rawNext = url.searchParams.get('next') || '';
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';

  const state = crypto.randomBytes(24).toString('base64url');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');

  const store = await cookies();
  store.set(
    GOOGLE_OAUTH_COOKIE,
    signOAuthState({ state, codeVerifier, explicitRole, next }),
    sessionCookieOptions(60 * 10),
  );

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', `${baseUrl}/api/auth/google/callback`);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  return NextResponse.redirect(authUrl.toString());
}
