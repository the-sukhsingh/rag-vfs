import { internalQuery } from './_generated/server';
import { v } from 'convex/values';
import type { Id } from './_generated/dataModel';
import { citationName } from './lib/citations';

/**
 * Reads behind deep search's virtual file system (see convex/lib/deepVfs.ts). Every read is
 * bounded, and every document id is checked against the group by the caller's tree.
 */

const CHUNK_LINES = 25; // matches convex/embeddings.ts
const MAX_TREE_DOCS = 200;
const MAX_CHUNKS_LISTED = 500;
const MAX_SEARCH_DOCS = 40;
const MAX_SCAN_CHUNKS = 300;

/** The group's documents as folders: names and sizes, no text. */
export const groupTree = internalQuery({
  args: { groupId: v.string() },
  handler: async (ctx, args) => {
    const groupId = ctx.db.normalizeId('groups', args.groupId);
    if (!groupId) return [];
    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group', (q) => q.eq('groupId', groupId))
      .take(MAX_TREE_DOCS);
    const docs = await Promise.all(links.map((l) => ctx.db.get(l.documentId)));
    return docs
      .filter((d) => d !== null)
      .map((d) => ({
        id: d._id as string,
        path: citationName(d.name),
        name: d.name,
        lineCount: d.lineCount,
        sizeBytes: d.sizeBytes,
        chunkCount: d.chunkCount ?? 0,
        status: d.status,
        updatedAt: d.updatedAt,
      }));
  },
});

/** One document's chunks as files: their numbers and line ranges, no text. */
export const chunkList = internalQuery({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    const chunks = await ctx.db
      .query('documentChunks')
      .withIndex('by_document_and_start', (q) => q.eq('documentId', args.documentId))
      .take(MAX_CHUNKS_LISTED);
    return chunks.map((c) => ({ chunkIndex: c.chunkIndex, startLine: c.startLine, endLine: c.endLine }));
  },
});

/**
 * Lines start..end of a document, stitched from the chunks that cover them (chunks overlap
 * and carry exact line ranges). Lines no chunk covers are blank lines of the original.
 */
export const readLines = internalQuery({
  args: { documentId: v.id('documents'), start: v.number(), end: v.number() },
  handler: async (ctx, args) => {
    const chunks = await ctx.db
      .query('documentChunks')
      .withIndex('by_document_and_start', (q) =>
        q.eq('documentId', args.documentId).gte('startLine', args.start - CHUNK_LINES).lte('startLine', args.end)
      )
      .take(40);
    const byLine = new Map<number, string>();
    for (const c of chunks) {
      c.text.split('\n').forEach((text, i) => {
        const n = c.startLine + i;
        if (n >= args.start && n <= args.end && !byLine.has(n)) byLine.set(n, text);
      });
    }
    const lines: Array<{ line: number; text: string }> = [];
    for (let n = args.start; n <= args.end; n++) lines.push({ line: n, text: byLine.get(n) ?? '' });
    return lines;
  },
});

type ChunkText = { documentId: string; chunkIndex: number; startLine: number; endLine: number; text: string };

const chunkOut = (c: { documentId: Id<'documents'>; chunkIndex: number; startLine: number; endLine: number; text: string }): ChunkText => ({
  documentId: c.documentId,
  chunkIndex: c.chunkIndex,
  startLine: c.startLine,
  endLine: c.endLine,
  text: c.text,
});

/** Candidate chunks for grep from the full-text index, a few per document. */
export const searchText = internalQuery({
  args: { documentIds: v.array(v.id('documents')), text: v.string(), perDocument: v.number() },
  handler: async (ctx, args) => {
    const per = Math.max(1, Math.min(args.perDocument, 10));
    const results = await Promise.all(
      args.documentIds.slice(0, MAX_SEARCH_DOCS).map((documentId) =>
        ctx.db
          .query('documentChunks')
          .withSearchIndex('search_text', (q) => q.search('text', args.text).eq('documentId', documentId))
          .take(per)
      )
    );
    return results.flat().map(chunkOut);
  },
});

/** Fallback for patterns with no indexable words: the first chunks of each document, bounded. */
export const scanChunks = internalQuery({
  args: { documentIds: v.array(v.id('documents')) },
  handler: async (ctx, args) => {
    const ids = args.documentIds.slice(0, MAX_SEARCH_DOCS);
    const per = Math.max(1, Math.floor(MAX_SCAN_CHUNKS / Math.max(1, ids.length)));
    const results = await Promise.all(
      ids.map((documentId) =>
        ctx.db
          .query('documentChunks')
          .withIndex('by_document_and_start', (q) => q.eq('documentId', documentId))
          .take(per)
      )
    );
    return results.flat().map(chunkOut);
  },
});
