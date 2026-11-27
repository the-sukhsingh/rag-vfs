import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { errorResponse, requireUser } from '@/lib/auth/require-user';

export const Route = createFileRoute('/api/credits')({
  server: {
    handlers: {
      /** Balance; with ?transactions=1 also the newest ledger entries. */
      GET: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const withTransactions = new URL(request.url).searchParams.get('transactions') === '1';
          const [balanceUSD, transactions] = await Promise.all([
            knowledgeStore.getUserBalanceUSD(user.id),
            withTransactions ? knowledgeStore.listCreditTransactions(user.id, 100) : Promise.resolve(undefined),
          ]);
          return Response.json({ success: true, userId: user.id, balanceUSD, transactions });
        } catch (err) {
          return errorResponse(err);
        }
      },

      /** Direct self-top-up is disabled; credits are added only via verified Dodo Payments webhooks. */
      POST: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        return Response.json(
          {
            success: false,
            error: 'Use /api/billing/checkout to purchase credits via Dodo Payments.',
          },
          { status: 403 }
        );
      },
    },
  },
});
