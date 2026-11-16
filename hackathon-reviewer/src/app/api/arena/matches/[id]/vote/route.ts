import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/session';
import { ArenaError, castVote } from '@/lib/open-innovation/arena';

/** One vote per signed-in user per match, final on the first click. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ success: false, error: 'Sign in to vote.' }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (body.side !== 'a' && body.side !== 'b') {
    return NextResponse.json({ success: false, error: 'Vote for side a or b.' }, { status: 400 });
  }
  try {
    await castVote(id, user.id, body.side);
    return NextResponse.json({ success: true, side: body.side });
  } catch (err) {
    const status = err instanceof ArenaError ? err.status : 500;
    return NextResponse.json({ success: false, error: (err as Error).message }, { status });
  }
}
