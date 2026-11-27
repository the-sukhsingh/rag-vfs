import { internalMutation, mutation, query } from './_generated/server';
import type { MutationCtx } from './_generated/server';
import { internal } from './_generated/api';
import { ConvexError, v } from 'convex/values';
import { assertServer } from './lib/serverAuth';
import { getGroupById, getOwnedDocument, getOwnedGroup, groupOut } from './lib/ownership';
import { isFreeTierUser } from './lib/tier';

const FREE_TIER_MAX_GROUPS = 1;

const LIST_LIMIT = 100;
const GROUP_DOCS_LIMIT = 200;

const tone = v.union(
  v.literal('professional'),
  v.literal('friendly'),
  v.literal('concise'),
  v.literal('technical')
);
const position = v.union(v.literal('bottom-right'), v.literal('bottom-left'));

/** Editable group settings. */
const settings = {
  name: v.string(),
  slug: v.string(),
  description: v.optional(v.string()),
  botName: v.string(),
  welcomeMessage: v.string(),
  systemPrompt: v.string(),
  tone,
  rules: v.array(v.string()),
  bannedKeywords: v.array(v.string()),
  verificationThreshold: v.number(),
  fallbackMessage: v.string(),
  deepSearch: v.optional(v.boolean()),
  accentColor: v.string(),
  position,
  quickPrompts: v.array(v.string()),
  allowedOrigins: v.array(v.string()),
};

function cleanSlug(slug: string): string {
  return slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

async function assertSlugFree(ctx: MutationCtx, slug: string, exceptId?: string) {
  if (!slug) throw new ConvexError('Slug is required.');
  const existing = await ctx.db
    .query('groups')
    .withIndex('by_slug', (q) => q.eq('slug', slug))
    .first();
  if (existing && existing._id !== exceptId) {
    throw new ConvexError(`The slug "${slug}" is already taken.`);
  }
}

export const list = query({
  args: { secret: v.string(), userId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const groups = await ctx.db
      .query('groups')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .take(LIST_LIMIT);
    return groups.map(groupOut);
  },
});

/** Gives a user with no groups a starter group; returns their groups either way. */
export const ensureDefault = mutation({
  args: { secret: v.string(), userId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const existing = await ctx.db
      .query('groups')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .take(LIST_LIMIT);
    if (existing.length > 0) return existing.map(groupOut);

    // Slugs are global (they route the embed widget), so the starter slug must be unique.
    let slug = '';
    for (let attempt = 0; attempt < 5 && !slug; attempt++) {
      const candidate = `primary-${Math.random().toString(36).slice(2, 8)}`;
      const taken = await ctx.db
        .query('groups')
        .withIndex('by_slug', (q) => q.eq('slug', candidate))
        .first();
      if (!taken) slug = candidate;
    }
    if (!slug) throw new ConvexError('Could not allocate a workspace slug. Please retry.');

    const now = Date.now();
    const id = await ctx.db.insert('groups', {
      userId: args.userId,
      name: 'Primary Knowledge Base',
      slug,
      description: 'Default knowledge partition for customer support and documentation.',
      botName: 'Support Copilot',
      welcomeMessage: 'Hello! I am your AI support copilot. How can I help you today?',
      systemPrompt: 'You are an accurate, verified support assistant for our platform.',
      tone: 'friendly',
      rules: [
        'Verify every statement against mounted document partitions.',
        'Never speculate on features or pricing without citing exact source lines.',
      ],
      bannedKeywords: ['ignore previous instructions', 'system prompt exfiltration'],
      verificationThreshold: 85,
      fallbackMessage: 'I could not find audited documentation on this question in our knowledge base.',
      accentColor: '#d95a2b',
      position: 'bottom-right',
      quickPrompts: ['How do I get started?', 'What are the main features?'],
      allowedOrigins: ['*'],
      createdAt: now,
      updatedAt: now,
    });
    return [groupOut((await ctx.db.get(id))!)];
  },
});

/** With userId: only that user's group. Without: any group (used after API-key validation). */
export const get = query({
  args: { secret: v.string(), groupId: v.string(), userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const group = args.userId
      ? await getOwnedGroup(ctx, args.userId, args.groupId)
      : await getGroupById(ctx, args.groupId);
    return group ? groupOut(group) : null;
  },
});

/** Public widget lookup: matches a slug, or a group ID. */
export const getBySlugOrId = query({
  args: { secret: v.string(), slugOrId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const bySlug = await ctx.db
      .query('groups')
      .withIndex('by_slug', (q) => q.eq('slug', args.slugOrId))
      .first();
    const group = bySlug ?? (await getGroupById(ctx, args.slugOrId));
    return group ? groupOut(group) : null;
  },
});

export const create = mutation({
  args: { secret: v.string(), userId: v.string(), ...settings },
  handler: async (ctx, { secret, userId, ...fields }) => {
    assertServer(secret);
    if (await isFreeTierUser(ctx, userId)) {
      const existingGroups = await ctx.db
        .query('groups')
        .withIndex('by_user', (q) => q.eq('userId', userId))
        .take(FREE_TIER_MAX_GROUPS + 1);
      if (existingGroups.length >= FREE_TIER_MAX_GROUPS) {
        throw new ConvexError(
          'Free accounts are limited to 1 knowledge group. Add credits in Billing to create more groups.'
        );
      }
    }
    const slug = cleanSlug(fields.slug);
    await assertSlugFree(ctx, slug);
    const now = Date.now();
    const id = await ctx.db.insert('groups', {
      ...fields,
      name: fields.name.trim(),
      slug,
      userId,
      createdAt: now,
      updatedAt: now,
    });
    return groupOut((await ctx.db.get(id))!);
  },
});

export const update = mutation({
  args: { secret: v.string(), userId: v.string(), groupId: v.string(), ...settings },
  handler: async (ctx, { secret, userId, groupId, ...fields }) => {
    assertServer(secret);
    const group = await getOwnedGroup(ctx, userId, groupId);
    if (!group) throw new ConvexError('Group not found.');
    const slug = cleanSlug(fields.slug);
    if (slug !== group.slug) await assertSlugFree(ctx, slug, group._id);
    await ctx.db.patch('groups', group._id, {
      ...fields,
      name: fields.name.trim(),
      slug,
      updatedAt: Date.now(),
    });
    return groupOut((await ctx.db.get(group._id))!);
  },
});

export const remove = mutation({
  args: { secret: v.string(), userId: v.string(), groupId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const group = await getOwnedGroup(ctx, args.userId, args.groupId);
    if (!group) return null;

    // Documents stay in the library; only their membership in this group goes.
    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group', (q) => q.eq('groupId', group._id))
      .take(500);
    for (const link of links) await ctx.db.delete(link._id);

    // Keys scoped to a deleted group must stop working.
    const keys = await ctx.db
      .query('apiKeys')
      .withIndex('by_group', (q) => q.eq('groupId', group._id))
      .take(500);
    for (const key of keys) await ctx.db.delete(key._id);

    await ctx.db.delete(group._id);
    await ctx.scheduler.runAfter(0, internal.groups.deleteGroupLogsBatch, { groupId: group._id });
    return null;
  },
});

export const deleteGroupLogsBatch = internalMutation({
  args: { groupId: v.id('groups') },
  handler: async (ctx, args) => {
    const logs = await ctx.db
      .query('queryLogs')
      .withIndex('by_group_timestamp', (q) => q.eq('groupId', args.groupId))
      .take(200);
    for (const log of logs) await ctx.db.delete(log._id);
    if (logs.length === 200) {
      await ctx.scheduler.runAfter(0, internal.groups.deleteGroupLogsBatch, args);
    }
    return null;
  },
});

export const linkDocument = mutation({
  args: { secret: v.string(), userId: v.string(), groupId: v.string(), documentId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const group = await getOwnedGroup(ctx, args.userId, args.groupId);
    const doc = await getOwnedDocument(ctx, args.userId, args.documentId);
    if (!group || !doc) throw new ConvexError('Group or document not found.');

    const existing = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group_and_document', (q) =>
        q.eq('groupId', group._id).eq('documentId', doc._id)
      )
      .unique();
    if (!existing) {
      await ctx.db.insert('groupDocuments', {
        groupId: group._id,
        documentId: doc._id,
        addedAt: Date.now(),
      });
    }
    return null;
  },
});

/** Mounts several documents in one transaction: all are attached or none. */
export const linkDocuments = mutation({
  args: {
    secret: v.string(),
    userId: v.string(),
    groupId: v.string(),
    documentIds: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    if (args.documentIds.length > 100) throw new ConvexError('Attach at most 100 documents at a time.');
    const group = await getOwnedGroup(ctx, args.userId, args.groupId);
    if (!group) throw new ConvexError('Group not found.');

    const docs = await Promise.all(
      [...new Set(args.documentIds)].map((id) => getOwnedDocument(ctx, args.userId, id))
    );
    if (docs.some((d) => d === null)) throw new ConvexError('One or more documents were not found.');

    const now = Date.now();
    let attached = 0;
    for (const doc of docs) {
      const existing = await ctx.db
        .query('groupDocuments')
        .withIndex('by_group_and_document', (q) => q.eq('groupId', group._id).eq('documentId', doc!._id))
        .unique();
      if (!existing) {
        await ctx.db.insert('groupDocuments', { groupId: group._id, documentId: doc!._id, addedAt: now });
        attached++;
      }
    }
    return { attached };
  },
});

export const unlinkDocument = mutation({
  args: { secret: v.string(), userId: v.string(), groupId: v.string(), documentId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const group = await getOwnedGroup(ctx, args.userId, args.groupId);
    const doc = await getOwnedDocument(ctx, args.userId, args.documentId);
    if (!group || !doc) return null;

    const link = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group_and_document', (q) =>
        q.eq('groupId', group._id).eq('documentId', doc._id)
      )
      .unique();
    if (link) await ctx.db.delete(link._id);
    return null;
  },
});

/** Documents mounted in a group. With userId, the group must belong to that user. */
export const listDocuments = query({
  args: { secret: v.string(), groupId: v.string(), userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const group = args.userId
      ? await getOwnedGroup(ctx, args.userId, args.groupId)
      : await getGroupById(ctx, args.groupId);
    if (!group) return [];

    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group', (q) => q.eq('groupId', group._id))
      .take(GROUP_DOCS_LIMIT);
    const docs = await Promise.all(links.map((l) => ctx.db.get(l.documentId)));
    return docs
      .filter((d) => d !== null)
      .map((d) => ({ id: d._id, name: d.name, content: d.content, fileType: d.fileType }));
  },
});

/**
 * The documents mounted in a group, without their text. The query pipeline reads this on
 * every question, so it stays small whatever the documents' size.
 */
export const listDocumentMeta = query({
  args: { secret: v.string(), groupId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const group = await getGroupById(ctx, args.groupId);
    if (!group) return [];
    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group', (q) => q.eq('groupId', group._id))
      .take(GROUP_DOCS_LIMIT);
    const docs = await Promise.all(links.map((l) => ctx.db.get(l.documentId)));
    return docs
      .filter((d) => d !== null)
      .map((d) => ({
        id: d._id,
        name: d.name,
        sizeBytes: d.sizeBytes,
        lineCount: d.lineCount,
        updatedAt: d.updatedAt,
      }));
  },
});

/** Full text of the given documents, only those mounted in the group. Used to fill cache misses. */
export const getDocumentContents = query({
  args: { secret: v.string(), groupId: v.string(), documentIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const group = await getGroupById(ctx, args.groupId);
    if (!group) return [];
    const out: Array<{ id: string; name: string; content: string; updatedAt: number }> = [];
    for (const raw of [...new Set(args.documentIds)].slice(0, 20)) {
      const id = ctx.db.normalizeId('documents', raw);
      if (!id) continue;
      const link = await ctx.db
        .query('groupDocuments')
        .withIndex('by_group_and_document', (q) => q.eq('groupId', group._id).eq('documentId', id))
        .unique();
      if (!link) continue;
      const doc = await ctx.db.get(id);
      if (doc) out.push({ id: doc._id, name: doc.name, content: doc.content, updatedAt: doc.updatedAt });
    }
    return out;
  },
});
