import { canManageHackathon, getSessionUser } from '@/lib/session';
import { getSubmission } from '@/lib/open-innovation/store';
import { submissionSnapshot } from '@/lib/open-innovation/views';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Server-sent events for one submission's pipeline. Sends a full snapshot
 * first, then every second the step states plus any new log lines, and ends
 * once the run is finished and nothing is left to send.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Who is watching decides which scores they may see. Worked out once, not on every tick.
  const user = await getSessionUser();
  const row = await getSubmission(id);
  const viewer = {
    isOwner: !!user && !!row && row.submittedBy === user.id,
    canManage: !!row && (await canManageHackathon(user, row.hackathonId)),
  };
  const first = await submissionSnapshot(id, 0, viewer);
  if (!first) return new Response('Submission not found', { status: 404 });

  const encoder = new TextEncoder();
  let lastEvent = first.events.at(-1)?.id ?? 0;
  let closed = false;
  req.signal.addEventListener('abort', () => {
    closed = true;
  });

  const stream = new ReadableStream({
    async start(controller) {
      const send = (type: string, data: unknown) => {
        if (!closed) controller.enqueue(encoder.encode(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      send('snapshot', first);
      let lastSteps = JSON.stringify(first.steps) + JSON.stringify(first.submission);
      let idleTicks = 0;

      while (!closed) {
        await new Promise((r) => setTimeout(r, 1000));
        if (closed) break;
        const snap = await submissionSnapshot(id, lastEvent, viewer);
        if (!snap) break;
        if (snap.events.length) {
          lastEvent = snap.events.at(-1)!.id;
          send('events', snap.events);
        }
        const key = JSON.stringify(snap.steps) + JSON.stringify(snap.submission);
        if (key !== lastSteps) {
          lastSteps = key;
          send('state', { submission: snap.submission, steps: snap.steps, scoresHidden: snap.scoresHidden });
        }
        const finished = snap.submission.status === 'judged' || snap.submission.status === 'failed';
        idleTicks = finished && !snap.events.length ? idleTicks + 1 : 0;
        if (idleTicks >= 2) {
          send('end', {});
          break;
        }
        // Keep proxies from closing a quiet connection
        if (!closed) controller.enqueue(encoder.encode(': ping\n\n'));
      }
      try {
        controller.close();
      } catch {}
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
