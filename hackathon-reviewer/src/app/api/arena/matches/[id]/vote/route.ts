import { NextResponse } from 'next/server';
import { getSessionUser, unverifiedMessage } from '@/lib/session';
import { ArenaError, castVote } from '@/lib/open-innovation/arena';
import { clientIp, hashIp, rateLimit, tooMany } from '@/lib/rate-limit';

/** One vote per signed-in user per match, final on the first click. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to vote.' }, { status: 401 });
  const unverified = unverifiedMessage(user);
  if (unverified) return NextResponse.json({ success: false, error: unverified }, { status: 403 });

  const ip = clientIp(req);
  const [byUser, byIp] = await Promise.all([rateLimit('vote-user', user.id, 30, 60), rateLimit('vote-ip', ip, 30, 60)]);
  if (!byUser.ok || !byIp.ok) return tooMany(Math.max(byUser.retryAfter, byIp.retryAfter), 'votes');

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (body.side !== 'a' && body.side !== 'b') {
    return NextResponse.json({ success: false, error: 'Vote for side a or b.' }, { status: 400 });
  }
  try {
    await castVote(id, user, body.side, ip === 'unknown' ? null : hashIp(ip));
    return NextResponse.json({ success: true, side: body.side });
  } catch (err) {
    const status = err instanceof ArenaError ? err.status : 500;
    return NextResponse.json({ success: false, error: (err as Error).message }, { status });
  }
}
