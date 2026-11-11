import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

export const Route = createFileRoute('/api/groups')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const groupId = url.searchParams.get('id');
          const slug = url.searchParams.get('slug');
          const userId = url.searchParams.get('userId') || 'default-user';

          if (groupId) {
            const group = await knowledgeStore.getGroup(groupId);
            return Response.json({ success: true, group });
          }

          if (slug) {
            const group = await knowledgeStore.getGroupBySlug(slug);
            return Response.json({ success: true, group });
          }

          const groups = await knowledgeStore.listGroups(userId);
          return Response.json({ success: true, groups });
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
          const {
            name,
            slug,
            description,
            botName = 'Verified Bot',
            welcomeMessage = 'Hello! How can I help you?',
            systemPrompt = 'You are a verified support assistant.',
            tone = 'friendly',
            rules = [],
            bannedKeywords = [],
            verificationThreshold = 80,
            fallbackMessage = 'I could not find official policy on this.',
            accentColor = '#10b981',
            position = 'bottom-right',
            quickPrompts = [],
            allowedOrigins = ['*'],
            userId = 'default-user',
          } = body;

          if (!name || !slug) {
            return Response.json(
              { success: false, error: 'Group name and slug are required.' },
              { status: 400 }
            );
          }

          const groupId = await knowledgeStore.createGroup({
            userId,
            name,
            slug,
            description,
            botName,
            welcomeMessage,
            systemPrompt,
            tone,
            rules,
            bannedKeywords,
            verificationThreshold,
            fallbackMessage,
            accentColor,
            position,
            quickPrompts,
            allowedOrigins,
          });

          return Response.json({ success: true, groupId });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500 }
          );
        }
      },
      PUT: async ({ request }) => {
        try {
          const body = await request.json();
          const { action, groupId, documentId } = body;

          if (!groupId || !documentId) {
            return Response.json(
              { success: false, error: 'groupId and documentId are required.' },
              { status: 400 }
            );
          }

          if (action === 'link') {
            await knowledgeStore.linkDocumentToGroup(groupId, documentId);
          } else if (action === 'unlink') {
            await knowledgeStore.unlinkDocumentFromGroup(groupId, documentId);
          } else {
            return Response.json(
              { success: false, error: 'Invalid action: must be "link" or "unlink"' },
              { status: 400 }
            );
          }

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

