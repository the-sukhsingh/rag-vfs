import { NextResponse } from 'next/server';
import { batchQueue } from '@/lib/batch-queue';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await batchQueue.getQueueItem(id);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Queue item not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, item });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
