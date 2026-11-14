import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export const Route = createFileRoute('/api/auth/me')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => {
        const origin = request.headers.get('origin');
        return new Response(null, {
          status: 204,
          headers: corsHeaders(origin),
        });
      },

      GET: async ({ request }) => {
        const origin = request.headers.get('origin');
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace(/^Bearer\s+/i, '').trim();

        if (!token) {
          return Response.json(
            { success: false, error: 'No authorization token provided' },
            { status: 401, headers: corsHeaders(origin) }
          );
        }

        const user = await knowledgeStore.getUserByToken(token);
        if (!user) {
          return Response.json(
            { success: false, error: 'Session expired or invalid' },
            { status: 401, headers: corsHeaders(origin) }
          );
        }

        const balanceUSD = await knowledgeStore.getUserBalanceUSD(user.id);

        return Response.json(
          {
            success: true,
            user,
            balanceUSD,
          },
          { headers: corsHeaders(origin) }
        );
      },
    },
  },
});
