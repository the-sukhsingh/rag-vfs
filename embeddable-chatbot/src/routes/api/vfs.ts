import { createFileRoute } from '@tanstack/react-router';
import { getTenantWorkspace } from '@/lib/chatbot-engine';
import { createAgentToolHandlers } from '@core/rag-vfs-engine';

export const Route = createFileRoute('/api/vfs')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const { workspaceId, action, params } = body;
          const ws = workspaceId || 'acme-saas';
          const tenant = await getTenantWorkspace(ws);
          const tools = createAgentToolHandlers({
            vfs: tenant.vfs,
            vectorStore: tenant.vectorStore,
          });

          let result;
          if (action === 'ls') {
            result = await tools.vfs_ls(params || { path: '/' });
          } else if (action === 'cat') {
            result = await tools.vfs_cat(params);
          } else if (action === 'grep') {
            result = await tools.vfs_grep(params);
          } else if (action === 'search') {
            result = await tools.rag_search(params);
          } else {
            return Response.json(
              { success: false, error: `Unknown action: ${action}` },
              { status: 400 }
            );
          }

          return Response.json(result);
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

