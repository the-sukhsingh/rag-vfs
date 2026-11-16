import { NextResponse } from 'next/server';
import { getSessionUser, isOrganizer } from '@/lib/session';
import { ArenaError, closeMatch } from '@/lib/open-innovation/arena';

/** Close voting and settle the match. Organizers only. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!isOrganizer(user)) {
    return NextResponse.json({ success: false, error: 'Only organizers can close a match.' }, { status: 403 });
  }
  const { id } = await params;
  try {
    await closeMatch(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const status = err instanceof ArenaError ? err.status : 500;
    return NextResponse.json({ success: false, error: (err as Error).message }, { status });
  }
}
