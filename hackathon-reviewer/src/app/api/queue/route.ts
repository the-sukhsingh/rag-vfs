import { NextResponse } from 'next/server';
import { batchQueue } from '@/lib/batch-queue';
import { inngest } from '@/inngest/client';

export async function GET() {
  try {
    const queue = batchQueue.getQueue();
    return NextResponse.json({
      success: true,
      queue,
      total: queue.length,
      pendingCount: queue.filter((q) => q.status === 'pending' || q.status === 'fetching' || q.status === 'evaluating').length,
      completedCount: queue.filter((q) => q.status === 'completed').length,
      inngestActive: true,
      inngestEndpoint: '/api/inngest',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { urls, githubToken, hackathonId } = body;

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Please provide an array of GitHub repository URLs' },
        { status: 400 }
      );
    }

    // 1. Enqueue in local persistent queue engine
    const queued = batchQueue.enqueueUrls(urls, githubToken, hackathonId);

    // 2. Dispatch durable background evaluation event to Inngest
    let inngestEventDispatched = false;
    try {
      await inngest.send({
        name: 'evaluation/batch.submitted',
        data: {
          urls,
          githubToken,
          requestedBy: 'api-queue',
        },
      });
      inngestEventDispatched = true;
    } catch (inngestErr: any) {
      // In local dev without inngest-cli daemon running on 8288,
      // the built-in batchQueue seamlessly handles immediate local processing
      console.info('[Inngest] Local event bus note: inngest daemon not actively listening, falling back to built-in runner:', inngestErr.message);
    }

    return NextResponse.json({
      success: true,
      enqueuedCount: queued.length,
      queued,
      allQueue: batchQueue.getQueue(),
      inngestEventDispatched,
      inngestFunctions: ['evaluate-repository', 'batch-evaluate-repositories', 'dispatch-evaluation-webhook'],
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
