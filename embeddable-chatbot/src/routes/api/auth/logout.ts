import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export const Route = createFileRoute('/api/auth/logout')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => {
        const origin = request.headers.get('origin');
        return new Response(null, {
          status: 204,
          headers: corsHeaders(origin),
        });
      },

      POST: async ({ request }) => {
        const origin = request.headers.get('origin');
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace(/^Bearer\s+/i, '').trim();

        if (token) {
          try {
            await knowledgeStore.logout(token);
          } catch {
            // The client discards the token either way; the server session expires on its own.
          }
        }

        return Response.json(
          { success: true, message: 'Logged out successfully' },
          { headers: corsHeaders(origin) }
        );
      },
    },
  },
});
