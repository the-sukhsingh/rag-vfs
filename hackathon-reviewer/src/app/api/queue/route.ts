import { NextResponse } from 'next/server';
import { batchQueue } from '@/lib/batch-queue';

export async function GET() {
  try {
    const queue = batchQueue.getQueue();
    return NextResponse.json({
      success: true,
      queue,
      total: queue.length,
      pendingCount: queue.filter((q) => q.status === 'pending' || q.status === 'fetching' || q.status === 'evaluating').length,
      completedCount: queue.filter((q) => q.status === 'completed').length,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { urls, githubToken } = body;

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Please provide an array of GitHub repository URLs' },
        { status: 400 }
      );
    }

    const queued = batchQueue.enqueueUrls(urls, githubToken);

    return NextResponse.json({
      success: true,
      enqueuedCount: queued.length,
      queued,
      allQueue: batchQueue.getQueue(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    batchQueue.clearQueue();
    return NextResponse.json({ success: true, message: 'Batch queue cleared' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

