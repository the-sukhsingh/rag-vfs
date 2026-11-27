import { createFileRoute } from '@tanstack/react-router';
import { errorResponse, requireUser } from '@/lib/auth/require-user';
import { CREDIT_PACKS, getDodoClient } from '@/lib/billing/dodo';

export const Route = createFileRoute('/api/billing/checkout')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;

        try {
          const body = await request.json().catch(() => ({}));
          const amountUSD = Number(body?.amountUSD);
          const pack = CREDIT_PACKS[amountUSD];
          if (!pack) {
            return Response.json(
              { success: false, error: 'Choose a valid credit pack ($10, $25, $50, or $100).' },
              { status: 400 }
            );
          }

          const origin = new URL(request.url).origin;
          const client = getDodoClient();
          const session = await client.checkoutSessions.create({
            product_cart: [{ product_id: pack.productId, quantity: 1 }],
            customer: { email: user.email, name: user.name },
            metadata: {
              app: 'docket',
              userId: user.id,
              creditUSD: String(pack.amountUSD),
            },
            return_url: `${origin}/billing?checkout=success`,
          });

          return Response.json({
            success: true,
            checkoutUrl: session.checkout_url,
            sessionId: session.session_id,
          });
        } catch (err) {
          return errorResponse(err);
        }
      },
    },
  },
});
