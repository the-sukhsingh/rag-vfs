import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const list = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('groups')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .order('desc')
      .collect();
  },
});

export const get = query({
  args: { groupId: v.id('groups') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.groupId);
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('groups')
      .withIndex('by_slug', (q) => q.eq('slug', args.slug))
      .first();
  },
});

export const create = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    botName: v.string(),
    welcomeMessage: v.string(),
    systemPrompt: v.string(),
    tone: v.union(
      v.literal('professional'),
      v.literal('friendly'),
      v.literal('concise'),
      v.literal('technical')
    ),
    rules: v.array(v.string()),
    bannedKeywords: v.array(v.string()),
    verificationThreshold: v.number(),
    fallbackMessage: v.string(),
    accentColor: v.string(),
    position: v.union(v.literal('bottom-right'), v.literal('bottom-left')),
    quickPrompts: v.array(v.string()),
    allowedOrigins: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert('groups', {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    groupId: v.id('groups'),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    botName: v.optional(v.string()),
    welcomeMessage: v.optional(v.string()),
    systemPrompt: v.optional(v.string()),
    tone: v.optional(
      v.union(
        v.literal('professional'),
        v.literal('friendly'),
        v.literal('concise'),
        v.literal('technical')
      )
    ),
    rules: v.optional(v.array(v.string())),
    bannedKeywords: v.optional(v.array(v.string())),
    verificationThreshold: v.optional(v.number()),
    fallbackMessage: v.optional(v.string()),
    accentColor: v.optional(v.string()),
    position: v.optional(v.union(v.literal('bottom-right'), v.literal('bottom-left'))),
    quickPrompts: v.optional(v.array(v.string())),
    allowedOrigins: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { groupId, ...patch } = args;
    await ctx.db.patch(groupId, {
      ...patch,
      updatedAt: Date.now(),
    });
    return { success: true };
  },
});

export const linkDocument = mutation({
  args: {
    groupId: v.id('groups'),
    documentId: v.id('documents'),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group_and_document', (q) =>
        q.eq('groupId', args.groupId).eq('documentId', args.documentId)
      )
      .first();

    if (!existing) {
      await ctx.db.insert('groupDocuments', {
        groupId: args.groupId,
        documentId: args.documentId,
        addedAt: Date.now(),
      });
    }
    return { success: true };
  },
});

export const unlinkDocument = mutation({
  args: {
    groupId: v.id('groups'),
    documentId: v.id('documents'),
  },
  handler: async (ctx, args) => {
    const link = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group_and_document', (q) =>
        q.eq('groupId', args.groupId).eq('documentId', args.documentId)
      )
      .first();

    if (link) {
      await ctx.db.delete(link._id);
    }
    return { success: true };
  },
});

export const getGroupDocuments = query({
  args: { groupId: v.id('groups') },
  handler: async (ctx, args) => {
    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group', (q) => q.eq('groupId', args.groupId))
      .collect();

    const docs = await Promise.all(
      links.map(async (l) => {
        const doc = await ctx.db.get(l.documentId);
        return doc;
      })
    );

    return docs.filter((d): d is NonNullable<typeof d> => d !== null);
  },
});

