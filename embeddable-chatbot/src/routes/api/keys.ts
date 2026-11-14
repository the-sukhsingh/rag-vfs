import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Origin',
  };
}

export const Route = createFileRoute('/api/keys')({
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
          const groupId = url.searchParams.get('groupId') || 'group_acme';
          const keys = await knowledgeStore.listApiKeys(groupId);
          return Response.json({ success: true, keys }, { headers: corsHeaders(origin) });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500, headers: corsHeaders(origin) }
          );
        }
      },

      POST: async ({ request }) => {
        const origin = request.headers.get('origin');
        try {
          const body = await request.json();
          const {
            groupId = 'group_acme',
            userId = 'default-user',
            name = 'Production API Key',
            keyType = 'publishable',
            allowedOrigins = ['*'],
          } = body;

          const created = await knowledgeStore.createApiKey({
            groupId,
            userId,
            name,
            keyType,
            allowedOrigins,
          });

          return Response.json(
            {
              success: true,
              keyId: created.keyId,
              rawKey: created.rawKey,
              prefix: `${created.rawKey.slice(0, 12)}...${created.rawKey.slice(-4)}`,
              name,
              keyType,
              createdAt: 'Just now',
              lastUsed: 'Never',
              requests: 0,
              status: 'active',
            },
            { status: 201, headers: corsHeaders(origin) }
          );
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500, headers: corsHeaders(origin) }
          );
        }
      },

      DELETE: async ({ request }) => {
        const origin = request.headers.get('origin');
        try {
          const url = new URL(request.url);
          const keyId = url.searchParams.get('id');
          if (!keyId) {
            return Response.json(
              { success: false, error: 'Key ID is required' },
              { status: 400, headers: corsHeaders(origin) }
            );
          }

          const success = await knowledgeStore.revokeApiKey(keyId);
          return Response.json({ success }, { headers: corsHeaders(origin) });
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
