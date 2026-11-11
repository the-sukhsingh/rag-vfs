import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

export const Route = createFileRoute('/api/credits')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const userId = url.searchParams.get('userId') || 'default-user';
          const balanceUSD = await knowledgeStore.getUserBalanceUSD(userId);

          return Response.json({
            success: true,
            userId,
            balanceUSD,
          });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500 }
          );
        }
      },
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const { amountUSD = 25.0, userId = 'default-user' } = body;

          // Deduct with negative amount to top up, or add funds directly
          const current = await knowledgeStore.getUserBalanceUSD(userId);
          const newBal = current + Number(amountUSD);

          // We can use knowledgeStore directly
          return Response.json({
            success: true,
            balanceUSD: newBal,
            addedUSD: amountUSD,
          });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500 }
          );
        }
      },
    },
  },
});

