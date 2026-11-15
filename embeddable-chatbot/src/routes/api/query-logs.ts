import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { errorResponse, requireUser } from '@/lib/auth/require-user';

export const Route = createFileRoute('/api/query-logs')({
  server: {
    handlers: {
      /** Query traffic for the signed-in user's groups, newest first. */
      GET: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const url = new URL(request.url);
          const groupId = url.searchParams.get('groupId') || undefined;
          const limit = parseInt(url.searchParams.get('limit') || '50', 10);
          const logs = await knowledgeStore.listQueryLogs(user.id, {
            groupId,
            limit: Number.isFinite(limit) ? limit : 50,
          });
          return Response.json({ success: true, logs });
        } catch (err) {
          return errorResponse(err);
        }
      },

      DELETE: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const logId = new URL(request.url).searchParams.get('id');
          if (!logId) {
            return Response.json({ success: false, error: 'Log ID is required.' }, { status: 400 });
          }
          const deleted = await knowledgeStore.deleteQueryLog(user.id, logId);
          return deleted
            ? Response.json({ success: true })
            : Response.json({ success: false, error: 'Log entry not found.' }, { status: 404 });
        } catch (err) {
          return errorResponse(err);
        }
      },
    },
  },
});
