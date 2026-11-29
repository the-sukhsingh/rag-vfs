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
import { hashPassword, sessionCookieOptions, signPurposeToken, signSessionToken, verifyPassword, verifyPurposeToken, verifySessionToken } from '@/lib/auth-crypto';
import { markEmailVerified, type User } from '@/lib/auth';
import { sendEmail, verificationRequired } from '@/lib/email';
import { appBaseUrl } from '@/lib/dodo';
import { ensureDemoData } from '@/lib/demo-data';
import { clientIp, rateLimit, tooMany } from '@/lib/rate-limit';

function isGoogleConfigured(): boolean {
  return Boolean((process.env.GOOGLE_CLIENT_ID || '').trim() && (process.env.GOOGLE_CLIENT_SECRET || '').trim());
}

function isDemoEnabled(): boolean {
  // On by default so anyone can look around; set ENABLE_DEMO_LOGIN=0 to switch it off
  return process.env.ENABLE_DEMO_LOGIN !== '0';
}

/** Email the person a link that proves they own the address. The link works for 24 hours. */
async function sendVerification(req: Request, user: User): Promise<boolean> {
  const token = signPurposeToken('verify-email', user.id, 60 * 60 * 24);
  const link = `${appBaseUrl(req)}/api/auth/verify?token=${encodeURIComponent(token)}`;
  return sendEmail(user.email, 'Confirm your email', `Hi ${user.name},

Confirm your email address to join hackathons, submit projects and vote:
${link}

If you did not create this account, ignore this message.`);
}

export async function GET(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action === 'verify') {
    const base = appBaseUrl(req);
    const userId = verifyPurposeToken('verify-email', new URL(req.url).searchParams.get('token'));
    if (!userId || !(await markEmailVerified(userId))) {
      return NextResponse.redirect(`${base}/login?error=${encodeURIComponent('That confirmation link is invalid or has expired. Sign in and ask for a new one.')}`);
    }
    return NextResponse.redirect(`${base}/hackathons?verified=1`);
  }
  if (action === 'me') {
    const raw = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    const id = verifySessionToken(raw);
    const user = id ? await findUserById(id) : undefined;
    return NextResponse.json({
      success: true,
      user: user ?? null,
      googleEnabled: isGoogleConfigured(),
      demoEnabled: isDemoEnabled(),
      verificationRequired: verificationRequired(),
    });
  }
  return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 404 });
}

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const store = await cookies();
  const body = await req.json().catch(() => ({}));
  const cookieOpts = sessionCookieOptions();
  const ip = clientIp(req);

  try {
    if (action === 'resend') {
      const id = verifySessionToken(store.get(AUTH_COOKIE_NAME)?.value);
      const current = id ? await findUserById(id) : undefined;
      if (!current) return NextResponse.json({ success: false, error: 'Sign in first.' }, { status: 401 });
      if (current.emailVerified) return NextResponse.json({ success: true, alreadyVerified: true });
      const limit = await rateLimit('verify-resend', current.id, 3, 3600);
      if (!limit.ok) return tooMany(limit.retryAfter, 'confirmation emails');
      return NextResponse.json({ success: true, sent: await sendVerification(req, current) });
    }

    // Demo accounts: available in development or when explicitly enabled
    if (action === 'demo') {
      if (!isDemoEnabled()) {
        return NextResponse.json({ success: false, error: 'Demo accounts are disabled in production.' }, { status: 403 });
      }
      const role: UserRole = body.role === 'organizer' ? 'organizer' : 'participant';
      const demo = DEMO_USERS.find((u) => u.role === role)!;
      // Fill the demo hackathons with dummy data the first time. A failure here must not block signing in.
      await ensureDemoData().catch((err) => console.warn('[demo] could not write demo data:', (err as Error).message));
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
      // Slow down password guessing, per address and per account
      const [byIp, byEmail] = await Promise.all([
        rateLimit('login-ip', ip, 20, 900),
        rateLimit('login-email', email.toLowerCase(), 8, 900),
      ]);
      if (!byIp.ok || !byEmail.ok) return tooMany(Math.max(byIp.retryAfter, byEmail.retryAfter), 'sign-in attempts');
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
      const signups = await rateLimit('signup-ip', ip, 5, 3600);
      if (!signups.ok) return tooMany(signups.retryAfter, 'sign-ups from your network');
      const user = await createUser({
        name,
        email,
        role,
        title: role === 'organizer' ? 'Organizer' : 'Participant',
        organization: typeof body.organization === 'string' ? body.organization.trim().slice(0, 80) : '',
        passwordHash: hashPassword(password),
      });
      store.set(AUTH_COOKIE_NAME, signSessionToken(user.id), cookieOpts);
      const verificationSent = verificationRequired() ? await sendVerification(req, user) : false;
      return NextResponse.json({ success: true, user, verificationSent });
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
