import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { errorResponse, requireUser } from '@/lib/auth/require-user';
import { extractPdfPages, isPdf } from '@/lib/pdf/extract-text';
import { cleanDocumentText, cleanPdfPages, detectKind } from '@/lib/ingest';

export const Route = createFileRoute('/api/documents')({
  server: {
    handlers: {
      /** ?id=<doc> one document · ?groupId=<group> a group's documents · otherwise the whole library. */
      GET: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const url = new URL(request.url);
          const id = url.searchParams.get('id');
          const groupId = url.searchParams.get('groupId');

          if (id) {
            const document = await knowledgeStore.getDocument(user.id, id);
            if (!document) {
              return Response.json({ success: false, error: 'Document not found.' }, { status: 404 });
            }
            return Response.json({ success: true, document });
          }

          if (groupId) {
            const documents = await knowledgeStore.getGroupDocuments(groupId, user.id);
            return Response.json({ success: true, documents });
          }

          const documents = await knowledgeStore.listDocuments(user.id);
          return Response.json({ success: true, documents });
        } catch (err) {
          return errorResponse(err);
        }
      },

      /**
       * multipart/form-data with `file` (PDFs are text-extracted here), or JSON { name, content }.
       * The text is cleaned once here (see src/lib/ingest) and stored; everything downstream, from
       * chunking to citation line numbers, reads the cleaned text.
       */
      POST: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          let name: string | undefined;
          let content: string | undefined;
          let fileType = 'text/markdown';
          let groupId: string | undefined;
          const warnings: string[] = [];
          let alreadyCleaned = false;

          const MAX_UPLOAD_BYTES = 1_048_576; // 1 MB
          const contentType = request.headers.get('content-type') || '';
          if (contentType.includes('multipart/form-data')) {
            const form = await request.formData();
            const file = form.get('file');
            if (!(file instanceof File)) {
              return Response.json({ success: false, error: 'A file is required.' }, { status: 400 });
            }
            if (file.size >= MAX_UPLOAD_BYTES) {
              return Response.json(
                { success: false, error: 'Uploaded document must be less than 1 MB.' },
                { status: 413 }
              );
            }
            name = (form.get('name') as string) || file.name;
            groupId = (form.get('groupId') as string) || undefined;

            if (isPdf(file)) {
              fileType = 'application/pdf';
              try {
                const cleaned = cleanPdfPages(await extractPdfPages(await file.arrayBuffer()));
                content = cleaned.text;
                warnings.push(...cleaned.warnings);
                alreadyCleaned = true;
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
            const body = await request.json().catch(() => ({}));
            name = typeof body.name === 'string' ? body.name : undefined;
            content = typeof body.content === 'string' ? body.content : undefined;
            groupId = typeof body.groupId === 'string' ? body.groupId : undefined;
            if (typeof body.fileType === 'string') fileType = body.fileType;
          }

          if (!name || !content) {
            return Response.json(
              { success: false, error: 'Document name and content are required.' },
              { status: 400 }
            );
          }

          if (new TextEncoder().encode(content).length >= MAX_UPLOAD_BYTES) {
            return Response.json(
              { success: false, error: 'Uploaded document must be less than 1 MB.' },
              { status: 413 }
            );
          }

          if (!alreadyCleaned) {
            const cleaned = cleanDocumentText(content, detectKind(name, fileType));
            content = cleaned.text;
            warnings.push(...cleaned.warnings);
            if (!content) {
              return Response.json(
                { success: false, error: 'This document has no readable text.' },
                { status: 422 }
              );
            }
          }

          // Stored and linked in one transaction; indexing is scheduled in Convex.
          // Poll GET ?id= for status.
          const document = await knowledgeStore.createDocument({
            userId: user.id,
            name,
            content,
            fileType,
            groupId,
          });
          return Response.json(
            { success: true, documentId: document.id, document, warnings },
            { status: 201 }
          );
        } catch (err) {
          return errorResponse(err);
        }
      },

      /** { id, name?, tags? } to edit · { id, action: 'reindex' } to rebuild its vectors. */
      PATCH: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const body = await request.json().catch(() => ({}));
          if (typeof body.id !== 'string') {
            return Response.json({ success: false, error: 'Document ID is required.' }, { status: 400 });
          }
          if (body.action === 'reindex') {
            const ok = await knowledgeStore.reindexDocument(user.id, body.id);
            return ok
              ? Response.json({ success: true })
              : Response.json({ success: false, error: 'Document not found.' }, { status: 404 });
          }
          const tags = Array.isArray(body.tags) ? body.tags.filter((t: unknown) => typeof t === 'string') : undefined;
          await knowledgeStore.updateDocument(user.id, body.id, {
            name: typeof body.name === 'string' ? body.name : undefined,
            tags,
          });
          return Response.json({ success: true });
        } catch (err) {
          return errorResponse(err);
        }
      },

      DELETE: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const documentId = new URL(request.url).searchParams.get('id');
          if (!documentId) {
            return Response.json({ success: false, error: 'Document ID is required.' }, { status: 400 });
          }
          await knowledgeStore.deleteDocument(user.id, documentId);
          return Response.json({ success: true });
        } catch (err) {
          return errorResponse(err);
        }
      },
    },
  },
});
