import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Origin',
  };
}

export const Route = createFileRoute('/api/query-logs')({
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
        try {
          const url = new URL(request.url);
          const groupId = url.searchParams.get('groupId') || undefined;
          const limit = parseInt(url.searchParams.get('limit') || '50', 10);

          const logs = await knowledgeStore.listQueryLogs(groupId, limit);
          return Response.json({ success: true, logs }, { headers: corsHeaders(origin) });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500, headers: corsHeaders(origin) }
          );
        }
      },
    },
  },
});
