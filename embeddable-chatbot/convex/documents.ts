import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const list = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('documents')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .order('desc')
      .collect();
  },
});

export const get = query({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.documentId);
  },
});

export const create = mutation({
  args: {
    userId: v.string(),
    name: v.string(),
    fileType: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const lines = args.content.split('\n').length;
    const sizeBytes = new TextEncoder().encode(args.content).length;
    const now = Date.now();

    const documentId = await ctx.db.insert('documents', {
      userId: args.userId,
      name: args.name,
      fileType: args.fileType,
      content: args.content,
      sizeBytes,
      lineCount: lines,
      status: 'indexed',
      createdAt: now,
      updatedAt: now,
    });

    return documentId;
  },
});

export const deleteDocument = mutation({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    // Delete chunks
    const chunks = await ctx.db
      .query('documentChunks')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .collect();
    for (const chunk of chunks) {
      await ctx.db.delete(chunk._id);
    }

    // Delete group links
    const groupLinks = await ctx.db
      .query('groupDocuments')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .collect();
    for (const link of groupLinks) {
      await ctx.db.delete(link._id);
    }

    // Delete document
    await ctx.db.delete(args.documentId);
    return { success: true };
  },
});

export const getChunkById = query({
  args: { chunkId: v.id('documentChunks') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.chunkId);
  },
});


