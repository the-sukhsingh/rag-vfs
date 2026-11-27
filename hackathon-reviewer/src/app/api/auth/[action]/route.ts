import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  AUTH_COOKIE_NAME,
  AccountExistsError,
  DEMO_USERS,
  createUser,
  findUserByEmail,
  findUserById,
  findUserRecordByEmail,
  type UserRole,
} from '@/lib/auth';
import { hashPassword, sessionCookieOptions, signSessionToken, verifyPassword, verifySessionToken } from '@/lib/auth-crypto';

function isGoogleConfigured(): boolean {
  return Boolean((process.env.GOOGLE_CLIENT_ID || '').trim() && (process.env.GOOGLE_CLIENT_SECRET || '').trim());
}

function isDemoEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.ENABLE_DEMO_LOGIN === '1';
}

export async function GET(_req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action === 'me') {
    const raw = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    const id = verifySessionToken(raw);
    const user = id ? await findUserById(id) : undefined;
    return NextResponse.json({
      success: true,
      user: user ?? null,
      googleEnabled: isGoogleConfigured(),
      demoEnabled: isDemoEnabled(),
    });
  }
  return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 404 });
}

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const store = await cookies();
  const body = await req.json().catch(() => ({}));
  const cookieOpts = sessionCookieOptions();

  try {
    // Demo accounts: available in development or when explicitly enabled
    if (action === 'demo') {
      if (!isDemoEnabled()) {
        return NextResponse.json({ success: false, error: 'Demo accounts are disabled in production.' }, { status: 403 });
      }
      const role: UserRole = body.role === 'organizer' ? 'organizer' : 'participant';
      const demo = DEMO_USERS.find((u) => u.role === role)!;
      const user = (await findUserByEmail(demo.email)) ?? demo;
      store.set(AUTH_COOKIE_NAME, signSessionToken(user.id), cookieOpts);
      return NextResponse.json({ success: true, user });
    }

    if (action === 'login') {
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      if (!email || !password) {
        return NextResponse.json({ success: false, error: 'Enter your email and password.' }, { status: 400 });
      }
      const record = await findUserRecordByEmail(email);
      if (!record) {
        return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
      }
      if (!record.passwordHash) {
        return NextResponse.json(
          {
            success: false,
            error: record.googleSub
              ? 'This account uses Google Sign-In. Click Continue with Google.'
              : 'This account has no password set. Sign in with Google.',
          },
          { status: 401 },
        );
      }
      if (!verifyPassword(password, record.passwordHash)) {
        return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
      }
      store.set(AUTH_COOKIE_NAME, signSessionToken(record.user.id), cookieOpts);
      return NextResponse.json({ success: true, user: record.user });
    }

    if (action === 'signup') {
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
      const password = typeof body.password === 'string' ? body.password : '';
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ success: false, error: 'Enter your name and a valid email.' }, { status: 400 });
      }
      if (password.length < 8 || password.length > 128) {
        return NextResponse.json({ success: false, error: 'Password must be between 8 and 128 characters.' }, { status: 400 });
      }
      if (body.role !== 'organizer' && body.role !== 'participant') {
        return NextResponse.json({ success: false, error: 'Choose organizer or participant.' }, { status: 400 });
      }
      const role = body.role as UserRole;
      const user = await createUser({
        name,
        email,
        role,
        title: role === 'organizer' ? 'Organizer' : 'Participant',
        organization: typeof body.organization === 'string' ? body.organization.trim().slice(0, 80) : '',
        passwordHash: hashPassword(password),
      });
      store.set(AUTH_COOKIE_NAME, signSessionToken(user.id), cookieOpts);
      return NextResponse.json({ success: true, user });
    }

    if (action === 'logout') {
      store.delete(AUTH_COOKIE_NAME);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    if (err instanceof AccountExistsError) {
      return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}
