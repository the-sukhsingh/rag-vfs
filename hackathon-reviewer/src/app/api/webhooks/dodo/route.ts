import { NextResponse } from 'next/server';
import type DodoPayments from 'dodopayments';
import { getDodoClient } from '@/lib/dodo';
import { processDodoWebhookEvent } from '@/lib/open-innovation/billing';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { client, hasWebhookKey } = getDodoClient();
  if (!hasWebhookKey) {
    return NextResponse.json(
      { error: 'Webhook secret not configured (DODO_PAYMENTS_WEBHOOK_KEY).' },
      { status: 503 },
    );
  }

  // Verify on the raw body bytes — never re-serialize parsed JSON
  const raw = await req.text();
  const webhookId = req.headers.get('webhook-id') ?? '';
  const webhookSignature = req.headers.get('webhook-signature') ?? '';
  const webhookTimestamp = req.headers.get('webhook-timestamp') ?? '';

  let event: DodoPayments.UnwrapWebhookEvent;
  try {
    event = client.webhooks.unwrap(raw, {
      headers: {
        'webhook-id': webhookId,
        'webhook-signature': webhookSignature,
        'webhook-timestamp': webhookTimestamp,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  try {
    const result = await processDodoWebhookEvent(webhookId || `no_id_${Date.now()}`, event);
    return NextResponse.json({ received: true, ...result });
  } catch (err) {
    console.error('Dodo webhook processing failed:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
