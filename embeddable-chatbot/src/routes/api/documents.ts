import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

export const Route = createFileRoute('/api/documents')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const userId = url.searchParams.get('userId') || 'default-user';
          const groupId = url.searchParams.get('groupId');

          if (groupId) {
            const groupDocs = await knowledgeStore.getGroupDocuments(groupId);
            return Response.json({ success: true, documents: groupDocs });
          }

          const docs = await knowledgeStore.listDocuments(userId);
          return Response.json({ success: true, documents: docs });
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
          const { name, content, fileType = 'text/markdown', userId = 'default-user', groupId } = body;

          if (!name || !content) {
            return Response.json(
              { success: false, error: 'Document name and content are required.' },
              { status: 400 }
            );
          }

          const docId = await knowledgeStore.createDocument({
            userId,
            name,
            content,
            fileType,
          });

          // If groupId provided, link immediately
          if (groupId) {
            await knowledgeStore.linkDocumentToGroup(groupId, docId);
          }

          return Response.json({
            success: true,
            documentId: docId,
            name,
          });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500 }
          );
        }
      },
      DELETE: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const documentId = url.searchParams.get('id');

          if (!documentId) {
            return Response.json(
              { success: false, error: 'Document ID is required.' },
              { status: 400 }
            );
          }

          await knowledgeStore.deleteDocument(documentId);
          return Response.json({ success: true });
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
