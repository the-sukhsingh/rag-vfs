import { serve } from 'inngest/next';
import { inngest } from '@/inngest/client';
import {
  evaluateRepositoryFunction,
  batchEvaluateFunction,
  dispatchWebhookFunction,
} from '@/inngest/functions';

// Next.js App Router API Route for Inngest
const handlers = serve({
  client: inngest,
  functions: [
    evaluateRepositoryFunction,
    batchEvaluateFunction,
    dispatchWebhookFunction,
  ],
});

export async function GET(req: Request) {
  try {
    return await handlers.GET(req);
  } catch (err: any) {
    console.error('[Inngest GET Error]:', err);
    return new Response(JSON.stringify({ error: err.message, stack: err.stack }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function POST(req: Request) {
  try {
    return await handlers.POST(req);
  } catch (err: any) {
    console.error('[Inngest POST Error]:', err);
    return new Response(JSON.stringify({ error: err.message, stack: err.stack }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function PUT(req: Request) {
  try {
    return await handlers.PUT(req);
  } catch (err: any) {
    console.error('[Inngest PUT Error]:', err);
    return new Response(JSON.stringify({ error: err.message, stack: err.stack }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
