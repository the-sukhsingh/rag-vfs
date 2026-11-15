import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { errorResponse, requireUser } from '@/lib/auth/require-user';
import type { GroupRecord, GroupSettings } from '@/lib/storage/adapter';

const TONES = ['professional', 'friendly', 'concise', 'technical'] as const;
const POSITIONS = ['bottom-right', 'bottom-left'] as const;

const str = (v: unknown, fallback: string) => (typeof v === 'string' ? v : fallback);
const strList = (v: unknown, fallback: string[]) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : fallback;

/** Narrows an untrusted body into group settings; missing fields fall back to defaults. */
function parseSettings(body: any): GroupSettings | string {
  const name = str(body.name, '').trim();
  const slug = str(body.slug, '').trim();
  if (!name || !slug) return 'Group name and slug are required.';
  const threshold = Number(body.verificationThreshold ?? 80);
  return {
    name,
    slug,
    description: str(body.description, ''),
    botName: str(body.botName, 'Verified Bot'),
    welcomeMessage: str(body.welcomeMessage, 'Hello! How can I help you?'),
    systemPrompt: str(body.systemPrompt, 'You are a verified support assistant.'),
    tone: TONES.includes(body.tone) ? body.tone : 'friendly',
    rules: strList(body.rules, []),
    bannedKeywords: strList(body.bannedKeywords, []),
    verificationThreshold: Number.isFinite(threshold) ? Math.min(100, Math.max(0, threshold)) : 80,
    fallbackMessage: str(body.fallbackMessage, 'I could not find official policy on this.'),
    accentColor: str(body.accentColor, '#10b981'),
    position: POSITIONS.includes(body.position) ? body.position : 'bottom-right',
    quickPrompts: strList(body.quickPrompts, []),
    allowedOrigins: strList(body.allowedOrigins, ['*']),
  };
}

/** Fields the public widget needs for branding; owner data and prompts stay private. */
function publicGroup(g: GroupRecord) {
  return {
    id: g.id,
    name: g.name,
    slug: g.slug,
    botName: g.botName,
    welcomeMessage: g.welcomeMessage,
    accentColor: g.accentColor,
    position: g.position,
    quickPrompts: g.quickPrompts,
  };
}

export const Route = createFileRoute('/api/groups')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);

          // Public: the embed widget loads its branding by workspace slug.
          const slug = url.searchParams.get('slug');
          if (slug) {
            const group = await knowledgeStore.getGroupBySlug(slug);
            return Response.json({ success: true, group: group ? publicGroup(group) : null });
          }

          const user = await requireUser(request);
          if (user instanceof Response) return user;

          const groupId = url.searchParams.get('id');
          if (groupId) {
            const group = await knowledgeStore.getGroup(groupId, user.id);
            return Response.json({ success: true, group });
          }

          const groups = await knowledgeStore.listGroups(user.id);
          return Response.json({ success: true, groups });
        } catch (err) {
          return errorResponse(err);
        }
      },

      POST: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const settings = parseSettings(await request.json().catch(() => ({})));
          if (typeof settings === 'string') {
            return Response.json({ success: false, error: settings }, { status: 400 });
          }
          const group = await knowledgeStore.createGroup(user.id, settings);
          return Response.json({ success: true, groupId: group.id, group }, { status: 201 });
        } catch (err) {
          return errorResponse(err);
        }
      },

      /** Update settings: { id, ...fields }. Omitted fields keep their stored values. */
      PATCH: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const body = await request.json().catch(() => ({}));
          if (typeof body.id !== 'string') {
            return Response.json({ success: false, error: 'Group ID is required.' }, { status: 400 });
          }
          const existing = await knowledgeStore.getGroup(body.id, user.id);
          if (!existing) {
            return Response.json({ success: false, error: 'Group not found.' }, { status: 404 });
          }
          const merged = { ...existing, ...body };
          if (body.minConfidence !== undefined && body.verificationThreshold === undefined) {
            merged.verificationThreshold = body.minConfidence;
          }
          const settings = parseSettings(merged);
          if (typeof settings === 'string') {
            return Response.json({ success: false, error: settings }, { status: 400 });
          }
          const group = await knowledgeStore.updateGroup(user.id, body.id, settings);
          return Response.json({ success: true, group });
        } catch (err) {
          return errorResponse(err);
        }
      },

      /**
       * Mount or unmount documents:
       * { action: 'link' | 'unlink', groupId, documentId } or { action: 'link', groupId, documentIds: [...] }.
       */
      PUT: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const { action, groupId, documentId, documentIds } = await request.json().catch(() => ({}));
          if (typeof groupId !== 'string') {
            return Response.json({ success: false, error: 'groupId is required.' }, { status: 400 });
          }
          if (action === 'link' && Array.isArray(documentIds)) {
            const ids = documentIds.filter((id: unknown): id is string => typeof id === 'string');
            if (ids.length === 0) {
              return Response.json({ success: false, error: 'documentIds is empty.' }, { status: 400 });
            }
            const attached = await knowledgeStore.linkDocumentsToGroup(user.id, groupId, ids);
            return Response.json({ success: true, attached });
          }
          if (typeof documentId !== 'string') {
            return Response.json(
              { success: false, error: 'documentId or documentIds is required.' },
              { status: 400 }
            );
          }
          if (action === 'link') {
            await knowledgeStore.linkDocumentToGroup(user.id, groupId, documentId);
          } else if (action === 'unlink') {
            await knowledgeStore.unlinkDocumentFromGroup(user.id, groupId, documentId);
          } else {
            return Response.json(
              { success: false, error: 'Invalid action: must be "link" or "unlink"' },
              { status: 400 }
            );
          }
          return Response.json({ success: true });
        } catch (err) {
          return errorResponse(err);
        }
      },

      /** Deletes the group, its keys and its query logs; documents stay in the library. */
      DELETE: async ({ request }) => {
        const user = await requireUser(request);
        if (user instanceof Response) return user;
        try {
          const groupId = new URL(request.url).searchParams.get('id');
          if (!groupId) {
            return Response.json({ success: false, error: 'Group ID is required.' }, { status: 400 });
          }
          await knowledgeStore.deleteGroup(user.id, groupId);
          return Response.json({ success: true });
        } catch (err) {
          return errorResponse(err);
        }
      },
    },
  },
});
