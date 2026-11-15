import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { extractPdfText, isPdf } from '@/lib/pdf/extract-text';

export const Route = createFileRoute('/api/documents')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const userId = url.searchParams.get('userId') || 'default-user';
          const groupId = url.searchParams.get('groupId');
          const id = url.searchParams.get('id');

          if (id) {
            const doc = knowledgeStore.getDocument(id);
            if (!doc) {
              return Response.json({ success: false, error: 'Document not found.' }, { status: 404 });
            }
            return Response.json({ success: true, document: doc });
          }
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
          let name: string | undefined;
          let content: string | undefined;
          let fileType = 'text/markdown';
          let userId = 'default-user';
          let groupId: string | undefined;

          const contentType = request.headers.get('content-type') || '';
          if (contentType.includes('multipart/form-data')) {
            const form = await request.formData();
            const file = form.get('file');
            if (!(file instanceof File)) {
              return Response.json(
                { success: false, error: 'A file is required.' },
                { status: 400 }
              );
            }
            name = (form.get('name') as string) || file.name;
            userId = (form.get('userId') as string) || userId;
            groupId = (form.get('groupId') as string) || undefined;

            if (isPdf(file)) {
              fileType = 'application/pdf';
              try {
                content = await extractPdfText(await file.arrayBuffer());
              } catch {
                return Response.json(
                  { success: false, error: 'Could not read this PDF. It may be corrupted or password-protected.' },
                  { status: 422 }
                );
              }
              if (!content.trim()) {
                return Response.json(
                  { success: false, error: 'No extractable text found in this PDF (it may be a scanned image).' },
                  { status: 422 }
                );
              }
            } else {
              fileType = file.type || fileType;
              content = await file.text();
            }
          } else {
            const body = await request.json();
            ({ name, content, groupId } = body);
            fileType = body.fileType ?? fileType;
            userId = body.userId ?? userId;
          }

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

          // Link only when the caller explicitly asks for a group.
          if (groupId) {
            await knowledgeStore.linkDocumentToGroup(groupId, docId);
          }

          // Indexing continues in the background; poll GET ?id= for status.
          return Response.json({
            success: true,
            documentId: docId,
            document: knowledgeStore.getDocument(docId),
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
