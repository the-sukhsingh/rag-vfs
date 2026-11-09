import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  findUserByEmail,
  findUserById,
  createUser,
  DEMO_USERS,
  AUTH_COOKIE_NAME,
  getAllUsers,
} from '@/lib/auth';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const cookieStore = await cookies();

  if (action === 'me') {
    const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME);
    const userId = sessionCookie?.value;
    const user = userId ? await findUserById(userId) : DEMO_USERS[0];
    return NextResponse.json({
      success: true,
      user: user || DEMO_USERS[0],
      demoUsers: DEMO_USERS,
    });
  }

  if (action === 'users') {
    const usersList = await getAllUsers();
    return NextResponse.json({
      success: true,
      users: usersList,
      demoUsers: DEMO_USERS,
    });
  }

  return NextResponse.json({ success: false, error: 'Unknown GET action' }, { status: 404 });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const cookieStore = await cookies();

  try {
    const body = await req.json().catch(() => ({}));

    // 1. One-click demo login
    if (action === 'demo') {
      const { role } = body;
      const targetUser = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];

      cookieStore.set(AUTH_COOKIE_NAME, targetUser.id, {
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        sameSite: 'lax',
      });

      return NextResponse.json({ success: true, user: targetUser });
    }

    // 2. Standard email login
    if (action === 'login') {
      const { email } = body;
      if (!email) {
        return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
      }

      let user = await findUserByEmail(email);
      if (!user) {
        // Auto-provision user if new email
        user = await createUser({
          email,
          name: email.split('@')[0],
          role: 'contender',
          title: 'Developer',
          organization: 'Independent',
        });
      }

      cookieStore.set(AUTH_COOKIE_NAME, user.id, {
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
        sameSite: 'lax',
      });

      return NextResponse.json({ success: true, user });
    }

    // 3. Signup
    if (action === 'signup') {
      const { name, email, role, organization, title } = body;
      if (!email || !name) {
        return NextResponse.json(
          { success: false, error: 'Name and email are required' },
          { status: 400 }
        );
      }

      const user = await createUser({
        name,
        email,
        role: role || 'contender',
        organization: organization || 'Hackathon Contender',
        title: title || 'Engineer',
      });

      cookieStore.set(AUTH_COOKIE_NAME, user.id, {
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
        sameSite: 'lax',
      });

      return NextResponse.json({ success: true, user });
    }

    // 4. Logout
    if (action === 'logout') {
      cookieStore.delete(AUTH_COOKIE_NAME);
      return NextResponse.json({ success: true, message: 'Logged out successfully' });
    }

    return NextResponse.json({ success: false, error: 'Invalid auth action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
