import { canManageHackathon, getSessionUser } from '@/lib/session';
import { acquireSlot, clientIp, rateLimit, tooMany } from '@/lib/rate-limit';
import { getSubmission } from '@/lib/open-innovation/store';
import { submissionSnapshot } from '@/lib/open-innovation/views';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Open streams one address may hold at once, and in total per project, on one server instance */
const MAX_STREAMS_PER_IP = 6;
const MAX_STREAMS_PER_SUBMISSION = 60;
/** A stream is closed after this long; the page reconnects if the review is still going */
const MAX_STREAM_MS = 10 * 60_000;
const POLL_MS = 2000;

/**
 * Server-sent events for one submission's pipeline. Sends a full snapshot
 * first, then every couple of seconds the step states plus any new log lines,
 * and ends once the run is finished and nothing is left to send.
 *
 * Each stream polls the database, so they are capped per address and per
 * project, are rate limited to open, and do not live past ten minutes.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ip = clientIp(req);
  const opened = await rateLimit('stream-open', ip, 60, 60);
  if (!opened.ok) return tooMany(opened.retryAfter, 'connections');

  const releaseIp = acquireSlot(`ip:${ip}`, MAX_STREAMS_PER_IP);
  if (!releaseIp) return tooMany(10, 'open connections from your network');
  const releaseSub = acquireSlot(`sub:${id}`, MAX_STREAMS_PER_SUBMISSION);
  if (!releaseSub) {
    releaseIp();
    return tooMany(10, 'viewers on this project');
  }
  const release = () => {
    releaseIp();
    releaseSub();
  };

  // Who is watching decides which scores they may see. Worked out once, not on every tick.
  let first;
  let viewer;
  try {
    const user = await getSessionUser();
    const row = await getSubmission(id);
    viewer = {
      isOwner: !!user && !!row && row.submittedBy === user.id,
      canManage: !!row && (await canManageHackathon(user, row.hackathonId)),
    };
    first = await submissionSnapshot(id, 0, viewer);
  } catch (err) {
    release();
    throw err;
  }
  if (!first) {
    release();
    return new Response('Submission not found', { status: 404 });
  }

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
      const endsAt = Date.now() + MAX_STREAM_MS;

      try {
        while (!closed && Date.now() < endsAt) {
          await new Promise((r) => setTimeout(r, POLL_MS));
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
      } finally {
        release();
        try {
          controller.close();
        } catch {}
      }
    },
    cancel() {
      closed = true;
      release();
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
