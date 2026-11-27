import { createFileRoute } from '@tanstack/react-router';
import { getDodoClient } from '@/lib/billing/dodo';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

export const Route = createFileRoute('/api/webhooks/dodo')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawBody = await request.text();
        const client = getDodoClient();

        let event: ReturnType<typeof client.webhooks.unwrap>;
        try {
          event = client.webhooks.unwrap(rawBody, {
            headers: {
              'webhook-id': request.headers.get('webhook-id') ?? '',
              'webhook-signature': request.headers.get('webhook-signature') ?? '',
              'webhook-timestamp': request.headers.get('webhook-timestamp') ?? '',
            },
          });
        } catch {
          return Response.json({ error: 'Invalid webhook signature' }, { status: 401 });
        }

        if (event.type === 'payment.succeeded') {
          const data = event.data as {
            payment_id?: string;
            metadata?: Record<string, string>;
            total_amount?: number;
          };
          const metadata = data.metadata ?? {};
          const userId = metadata.userId;
          const creditUSD = Number(metadata.creditUSD);

          if (metadata.app === 'docket' && userId && Number.isFinite(creditUSD) && creditUSD > 0) {
            const referenceId = data.payment_id || request.headers.get('webhook-id') || undefined;
            await knowledgeStore.topUpCredits(userId, creditUSD, {
              referenceId,
              description: `Dodo Payments top-up ($${creditUSD})`,
            });
          }
        }

        return Response.json({ received: true });
      },
    },
  },
});
