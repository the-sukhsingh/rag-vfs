import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { errorResponse, requireUser } from '@/lib/auth/require-user';

export const Route = createFileRoute('/api/credits')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const balanceUSD = await knowledgeStore.getUserBalanceUSD(user.id);
          return Response.json({ success: true, userId: user.id, balanceUSD });
        } catch (err) {
          return errorResponse(err);
        }
      },

      /** { amountUSD }: adds credits to the signed-in user's balance (demo billing, no payment step). */
      POST: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const body = await request.json().catch(() => ({}));
          const amountUSD = Number(body.amountUSD ?? 25);
          if (!Number.isFinite(amountUSD)) {
            return Response.json({ success: false, error: 'amountUSD must be a number.' }, { status: 400 });
          }
          const balanceUSD = await knowledgeStore.topUpCredits(user.id, amountUSD);
          return Response.json({ success: true, balanceUSD, addedUSD: amountUSD });
        } catch (err) {
          return errorResponse(err);
        }
      },
    },
  },
});
