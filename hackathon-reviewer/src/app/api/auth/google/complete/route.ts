import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  AUTH_COOKIE_NAME,
  createUser,
  findUserByGoogleSub,
  findUserRecordByEmail,
  linkGoogleAccount,
  type UserRole,
} from '@/lib/auth';
import {
  GOOGLE_PENDING_COOKIE,
  sessionCookieOptions,
  signSessionToken,
  verifyOAuthState,
} from '@/lib/auth-crypto';

export const dynamic = 'force-dynamic';

interface PendingGoogleUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  next?: string;
}

export async function GET() {
  const raw = (await cookies()).get(GOOGLE_PENDING_COOKIE)?.value;
  const pending = verifyOAuthState<PendingGoogleUser>(raw);
  if (!pending) {
    return NextResponse.json({ success: true, pending: null });
  }
  return NextResponse.json({
    success: true,
    pending: { email: pending.email, name: pending.name, next: pending.next || '' },
  });
}

export async function POST(req: Request) {
  const store = await cookies();
  const raw = store.get(GOOGLE_PENDING_COOKIE)?.value;
  const pending = verifyOAuthState<PendingGoogleUser>(raw);
  if (!pending) {
    return NextResponse.json(
      { success: false, error: 'Google sign-in session expired. Please click Continue with Google again.' },
      { status: 400 },
    );
  }

  const body = await req.json().catch(() => ({}));
  if (body.role !== 'organizer' && body.role !== 'participant') {
    return NextResponse.json({ success: false, error: 'Choose organizer or participant.' }, { status: 400 });
  }
  const role = body.role as UserRole;
  const organization = typeof body.organization === 'string' ? body.organization.trim().slice(0, 80) : '';

  let user = await findUserByGoogleSub(pending.sub);
  if (!user) {
    const existing = await findUserRecordByEmail(pending.email);
    if (existing) {
      user = (await linkGoogleAccount(existing.user.id, pending.sub, pending.picture)) ?? existing.user;
    } else {
      user = await createUser({
        name: pending.name,
        email: pending.email,
        role,
        title: role === 'organizer' ? 'Organizer' : 'Participant',
        organization: role === 'organizer' ? organization : '',
        avatarUrl: pending.picture || undefined,
        googleSub: pending.sub,
      });
    }
  }

  store.delete(GOOGLE_PENDING_COOKIE);
  store.set(AUTH_COOKIE_NAME, signSessionToken(user.id), sessionCookieOptions());
  return NextResponse.json({ success: true, user });
}
