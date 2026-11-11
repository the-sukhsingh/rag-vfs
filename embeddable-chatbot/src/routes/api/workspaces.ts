import { createFileRoute } from '@tanstack/react-router';
import { getAllTenantWorkspaces } from '@/lib/chatbot-engine';

export const Route = createFileRoute('/api/workspaces')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const list = getAllTenantWorkspaces();
          return Response.json({ success: true, workspaces: list });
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

