import { internalMutation, internalQuery, mutation, query } from './_generated/server';
import { internal } from './_generated/api';
import { ConvexError, v } from 'convex/values';
import { assertServer } from './lib/serverAuth';
import {
  documentOut,
  getOwnedDocument,
  getOwnedGroup,
  groupIdsForDocument,
} from './lib/ownership';
import { isFreeTierUser } from './lib/tier';

// Convex documents are capped at 1 MiB; leave headroom for the other fields.
const MAX_CONTENT_BYTES = 900_000;
const FREE_TIER_MAX_DOCS = 1;
const FREE_TIER_MAX_CHARS = 300;
const LIST_LIMIT = 200;
const CHUNK_DELETE_BATCH = 200;

export const list = query({
  args: { secret: v.string(), userId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const docs = await ctx.db
      .query('documents')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .order('desc')
      .take(LIST_LIMIT);
    return await Promise.all(
      docs.map(async (d) => documentOut(d, await groupIdsForDocument(ctx, d._id)))
    );
  },
});

export const get = query({
  args: { secret: v.string(), userId: v.string(), documentId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const doc = await getOwnedDocument(ctx, args.userId, args.documentId);
    return doc ? documentOut(doc, await groupIdsForDocument(ctx, doc._id)) : null;
  },
});

export const create = mutation({
  args: {
    secret: v.string(),
    userId: v.string(),
    name: v.string(),
    fileType: v.string(),
    content: v.string(),
    groupId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const name = args.name.trim();
    if (!name) throw new ConvexError('Document name is required.');
    if (!args.content.trim()) throw new ConvexError('Document has no text content.');

    const sizeBytes = new TextEncoder().encode(args.content).length;
    if (sizeBytes > MAX_CONTENT_BYTES) {
      throw new ConvexError(
        `This file's text is ${(sizeBytes / 1024 / 1024).toFixed(1)} MB; the limit is 0.9 MB (under 1 MB).`
      );
    }

    const freeTier = await isFreeTierUser(ctx, args.userId);
    if (freeTier) {
      const existingDocs = await ctx.db
        .query('documents')
        .withIndex('by_user', (q) => q.eq('userId', args.userId))
        .take(FREE_TIER_MAX_DOCS + 1);
      if (existingDocs.length >= FREE_TIER_MAX_DOCS) {
        throw new ConvexError(
          'Free accounts are limited to 1 document. Delete your existing document or add credits in Billing to upload more.'
        );
      }
    }

    const storedContent = freeTier ? args.content.slice(0, FREE_TIER_MAX_CHARS) : args.content;
    const storedBytes = new TextEncoder().encode(storedContent).length;

    const group = args.groupId ? await getOwnedGroup(ctx, args.userId, args.groupId) : null;
    if (args.groupId && !group) throw new ConvexError('Group not found.');

    const now = Date.now();
    const documentId = await ctx.db.insert('documents', {
      userId: args.userId,
      name,
      fileType: args.fileType,
      content: storedContent,
      sizeBytes: storedBytes,
      lineCount: storedContent.split('\n').length,
      status: 'pending',
      tags: [],
      createdAt: now,
      updatedAt: now,
    });

    if (group) {
      await ctx.db.insert('groupDocuments', { groupId: group._id, documentId, addedAt: now });
    }

    // Indexing runs in Convex, so it survives app-server restarts.
    await ctx.scheduler.runAfter(0, internal.embeddings.indexDocument, { documentId });

    const doc = (await ctx.db.get(documentId))!;
    return documentOut(doc, group ? [group._id] : []);
  },
});

export const update = mutation({
  args: {
    secret: v.string(),
    userId: v.string(),
    documentId: v.string(),
    name: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const doc = await getOwnedDocument(ctx, args.userId, args.documentId);
    if (!doc) throw new ConvexError('Document not found.');

    const patch: { name?: string; tags?: string[]; updatedAt: number } = { updatedAt: Date.now() };
    if (args.name !== undefined) {
      const name = args.name.trim();
      if (!name) throw new ConvexError('Document name is required.');
      patch.name = name;
    }
    if (args.tags !== undefined) patch.tags = args.tags.slice(0, 50);

    await ctx.db.patch('documents', doc._id, patch);
    return null;
  },
});

export const remove = mutation({
  args: { secret: v.string(), userId: v.string(), documentId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const doc = await getOwnedDocument(ctx, args.userId, args.documentId);
    if (!doc) return null;

    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_document', (q) => q.eq('documentId', doc._id))
      .take(100);
    for (const link of links) await ctx.db.delete(link._id);

    // Remove the document now; its chunks are cleaned up in batches. Search
    // skips chunks whose document no longer exists.
    await ctx.db.delete(doc._id);
    await ctx.scheduler.runAfter(0, internal.documents.deleteChunksBatch, { documentId: doc._id });
    return null;
  },
});

// ---------------------------------------------------------------------------
// Internal (indexing pipeline)
// ---------------------------------------------------------------------------

export const getForIndexing = internalQuery({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.documentId);
    return doc ? { name: doc.name, content: doc.content } : null;
  },
});

export const markIndexed = internalMutation({
  args: { documentId: v.id('documents'), chunkCount: v.number() },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.documentId);
    if (!doc) return null;
    await ctx.db.patch('documents', args.documentId, {
      status: 'indexed',
      chunkCount: args.chunkCount,
      errorMessage: undefined,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const markIndexError = internalMutation({
  args: { documentId: v.id('documents'), message: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.documentId);
    if (!doc) return null;
    await ctx.db.patch('documents', args.documentId, {
      status: 'error',
      errorMessage: args.message.slice(0, 500),
      updatedAt: Date.now(),
    });
    return null;
  },
});

/** Deletes a document's chunks in bounded batches, rescheduling itself until done. */
export const deleteChunksBatch = internalMutation({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    const chunks = await ctx.db
      .query('documentChunks')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .take(CHUNK_DELETE_BATCH);
    for (const chunk of chunks) await ctx.db.delete(chunk._id);
    if (chunks.length === CHUNK_DELETE_BATCH) {
      await ctx.scheduler.runAfter(0, internal.documents.deleteChunksBatch, args);
    }
    return null;
  },
});
