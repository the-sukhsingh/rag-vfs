import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { errorResponse, requireUser } from '@/lib/auth/require-user';

export const Route = createFileRoute('/api/keys')({
  server: {
    handlers: {
      /** The user's keys; ?groupId= narrows to one group. Raw keys are never returned here. */
      GET: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const groupId = new URL(request.url).searchParams.get('groupId') || undefined;
          const keys = await knowledgeStore.listApiKeys(user.id, groupId);
          return Response.json({ success: true, keys });
        } catch (err) {
          return errorResponse(err);
        }
      },

      /** Creates a key. The response is the only time the full key is available. */
      POST: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const body = await request.json().catch(() => ({}));
          if (typeof body.groupId !== 'string') {
            return Response.json({ success: false, error: 'groupId is required.' }, { status: 400 });
          }
          const keyType = body.keyType === 'secret' ? 'secret' : 'publishable';
          const allowedOrigins = Array.isArray(body.allowedOrigins)
            ? body.allowedOrigins.filter((o: unknown) => typeof o === 'string')
            : ['*'];

          const { key, rawKey } = await knowledgeStore.createApiKey(user.id, {
            groupId: body.groupId,
            name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : 'Production API Key',
            keyType,
            allowedOrigins,
          });
          // The only response that ever carries the raw key: don't let it be cached.
          return Response.json(
            { success: true, key, rawKey },
            { status: 201, headers: { 'Cache-Control': 'no-store' } }
          );
        } catch (err) {
          return errorResponse(err);
        }
      },

      DELETE: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const keyId = new URL(request.url).searchParams.get('id');
          if (!keyId) {
            return Response.json({ success: false, error: 'Key ID is required.' }, { status: 400 });
          }
          const deleted = await knowledgeStore.deleteApiKey(user.id, keyId);
          return deleted
            ? Response.json({ success: true })
            : Response.json({ success: false, error: 'Key not found.' }, { status: 404 });
        } catch (err) {
          return errorResponse(err);
        }
      },
    },
  },
});
