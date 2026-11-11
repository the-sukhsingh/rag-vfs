import { createFileRoute } from '@tanstack/react-router';
import { getTenantWorkspace, uploadDocumentToWorkspace } from '@/lib/chatbot-engine';

export const Route = createFileRoute('/api/documents')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const workspaceId = url.searchParams.get('workspaceId') || 'acme-saas';
          const tenant = await getTenantWorkspace(workspaceId);

          const files = tenant.vfs.getAllFiles().map((f) => ({
            path: f.path,
            name: f.name,
            size: f.size,
            lines: f.lineCount,
          }));

          return Response.json({ success: true, workspaceId, files });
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
          const { workspaceId, fileName, content } = body;

          if (!fileName || !content) {
            return Response.json(
              { success: false, error: 'fileName and content required' },
              { status: 400 }
            );
          }

          const ws = workspaceId || 'acme-saas';
          const chunkCount = await uploadDocumentToWorkspace(ws, fileName, content);

          return Response.json({ success: true, workspaceId: ws, fileName, chunkCount });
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

