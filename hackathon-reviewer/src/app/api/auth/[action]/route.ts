import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  AUTH_COOKIE_NAME,
  AccountExistsError,
  DEMO_USERS,
  createUser,
  findUserByEmail,
  findUserById,
  type UserRole,
} from '@/lib/auth';

const COOKIE = { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 30, sameSite: 'lax' as const };

export async function GET(_req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action === 'me') {
    const id = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    const user = id ? await findUserById(id) : undefined;
    return NextResponse.json({ success: true, user: user ?? null });
  }
  return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 404 });
}

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const store = await cookies();
  const body = await req.json().catch(() => ({}));

  try {
    // Demo accounts: one organizer, one participant
    if (action === 'demo') {
      const role: UserRole = body.role === 'organizer' ? 'organizer' : 'participant';
      const demo = DEMO_USERS.find((u) => u.role === role)!;
      const user = (await findUserByEmail(demo.email)) ?? demo;
      store.set(AUTH_COOKIE_NAME, user.id, COOKIE);
      return NextResponse.json({ success: true, user });
    }

    if (action === 'login') {
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      if (!email) return NextResponse.json({ success: false, error: 'Enter your email.' }, { status: 400 });
      const user = await findUserByEmail(email);
      if (!user) {
        return NextResponse.json({ success: false, error: 'No account uses this email. Create one first.' }, { status: 404 });
      }
      store.set(AUTH_COOKIE_NAME, user.id, COOKIE);
      return NextResponse.json({ success: true, user });
    }

    if (action === 'signup') {
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ success: false, error: 'Enter your name and a valid email.' }, { status: 400 });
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
      });
      store.set(AUTH_COOKIE_NAME, user.id, COOKIE);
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
