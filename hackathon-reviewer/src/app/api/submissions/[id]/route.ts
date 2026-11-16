import { NextResponse } from 'next/server';
import { submissionSnapshot } from '@/lib/open-innovation/views';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const snap = await submissionSnapshot(id);
  if (!snap) return NextResponse.json({ success: false, error: 'Submission not found.' }, { status: 404 });
  return NextResponse.json({ success: true, ...snap });
}
