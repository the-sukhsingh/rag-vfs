import { action, env, internalAction, internalMutation, internalQuery } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';
import type { Id } from './_generated/dataModel';
import { assertServer } from './lib/serverAuth';

/**
 * Chunking, embedding and vector search for documents.
 *
 * Both document chunks and search queries are embedded here, so they always
 * use the same model: Gemini gemini-embedding-001 (768-d) when GEMINI_API_KEY is
 * set on the deployment, otherwise a deterministic local embedding.
 */

const DIMENSIONS = 768;
const GEMINI_MODEL = 'models/gemini-embedding-001';
// Tried in order: Google retires older models for new keys (404) and flash models
// often return 503 under load, so generation falls through to the next one.
const GEMINI_GEN_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const GEMINI_GEN_TIMEOUT_MS = 12_000;
const GEMINI_TIMEOUT_MS = 15_000;
const GEMINI_BATCH = 100;
const CHUNK_LINES = 25;
const CHUNK_OVERLAP = 5;
const INSERT_BATCH = 50;
// Vector filters are expressions over filter fields; keep the OR list bounded.
const MAX_FILTER_DOCS = 64;
const MAX_VECTOR_RESULTS = 256;

// ---------------------------------------------------------------------------
// Embedding
// ---------------------------------------------------------------------------

function deterministicEmbedding(text: string): number[] {
  const vector = new Array<number>(DIMENSIONS).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return vector;

  const hash = (s: string): number => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h) ^ s.charCodeAt(i);
    return Math.abs(h >>> 0);
  };

  tokens.forEach((token, pos) => {
    vector[hash(token) % DIMENSIONS] += 3.0;
    vector[hash(`${token}_${pos}`) % DIMENSIONS] += 1.5;
    for (let i = 0; i + 3 <= token.length; i++) {
      vector[hash(token.slice(i, i + 3)) % DIMENSIONS] += 1.0;
    }
  });

  const magnitude = Math.sqrt(vector.reduce((sum, x) => sum + x * x, 0));
  return magnitude > 0 ? vector.map((x) => x / magnitude) : vector;
}

type EmbedTask = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

/** gemini-embedding-001 only returns unit-length vectors at 3072-d; shortened vectors must be re-normalized. */
function normalize(values: number[]): number[] {
  const mag = Math.sqrt(values.reduce((s, x) => s + x * x, 0));
  return mag > 0 ? values.map((x) => x / mag) : values;
}

async function geminiBatch(texts: string[], apiKey: string, task: EmbedTask): Promise<number[][]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${GEMINI_MODEL}:batchEmbedContents`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: controller.signal,
        body: JSON.stringify({
          requests: texts.map((text) => ({
            model: GEMINI_MODEL,
            content: { parts: [{ text }] },
            taskType: task,
            outputDimensionality: DIMENSIONS,
          })),
        }),
      }
    );
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 300);
      throw new Error(`Gemini embedding request failed (${res.status}): ${detail}`);
    }
    const data = await res.json();
    const embeddings: Array<{ values?: number[] }> = data.embeddings ?? [];
    return texts.map((_, i) => {
      const values = embeddings[i]?.values;
      if (!Array.isArray(values) || values.length !== DIMENSIONS) {
        throw new Error('Gemini returned a malformed embedding.');
      }
      return normalize(values);
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Embeds texts with Gemini when GEMINI_API_KEY is set. A Gemini failure throws instead of
 * silently falling back, because mixing local and Gemini vectors makes every search return
 * the same unrelated chunks. Without a key, the deterministic local embedding is used.
 */
async function embedTexts(texts: string[], task: EmbedTask): Promise<number[][]> {
  const apiKey = env.GEMINI_API_KEY;
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += GEMINI_BATCH) {
    const batch = texts.slice(i, i + GEMINI_BATCH);
    if (apiKey) out.push(...(await geminiBatch(batch, apiKey, task)));
    else out.push(...batch.map(deterministicEmbedding));
  }
  return out;
}
function chunkLines(content: string) {
  const lines = content.split('\n');
  const chunks: Array<{ text: string; startLine: number; endLine: number }> = [];
  for (let i = 0; i < lines.length; i += CHUNK_LINES - CHUNK_OVERLAP) {
    const slice = lines.slice(i, i + CHUNK_LINES);
    const text = slice.join('\n').trim();
    if (text) chunks.push({ text, startLine: i + 1, endLine: Math.min(i + slice.length, lines.length) });
    if (i + CHUNK_LINES >= lines.length) break;
  }
  return chunks;
}

// ---------------------------------------------------------------------------
// Indexing
// ---------------------------------------------------------------------------

export const indexDocument = internalAction({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args): Promise<null> => {
    const doc: { name: string; content: string } | null = await ctx.runQuery(
      internal.documents.getForIndexing,
      { documentId: args.documentId }
    );
    if (!doc) return null;

    try {
      await ctx.runMutation(internal.embeddings.clearChunks, { documentId: args.documentId });

      const chunks = chunkLines(doc.content);
      const vectors = await embedTexts(chunks.map((c) => c.text), 'RETRIEVAL_DOCUMENT');

      for (let i = 0; i < chunks.length; i += INSERT_BATCH) {
        await ctx.runMutation(internal.embeddings.insertChunks, {
          documentId: args.documentId,
          chunks: chunks.slice(i, i + INSERT_BATCH).map((c, j) => ({
            chunkIndex: i + j,
            text: c.text,
            startLine: c.startLine,
            endLine: c.endLine,
            embedding: vectors[i + j],
          })),
        });
      }

      await ctx.runMutation(internal.documents.markIndexed, {
        documentId: args.documentId,
        chunkCount: chunks.length,
      });
    } catch (err) {
      await ctx.runMutation(internal.documents.markIndexError, {
        documentId: args.documentId,
        message: err instanceof Error ? err.message : 'Indexing failed.',
      });
    }
    return null;
  },
});

export const clearChunks = internalMutation({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    // Re-index path only; fresh documents have no chunks. Bounded per call.
    const existing = await ctx.db
      .query('documentChunks')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .take(500);
    for (const chunk of existing) await ctx.db.delete(chunk._id);
    return null;
  },
});

export const insertChunks = internalMutation({
  args: {
    documentId: v.id('documents'),
    chunks: v.array(
      v.object({
        chunkIndex: v.number(),
        text: v.string(),
        startLine: v.number(),
        endLine: v.number(),
        embedding: v.array(v.float64()),
      })
    ),
  },
  handler: async (ctx, args) => {
    // The document may have been deleted while it was being embedded.
    if (!(await ctx.db.get(args.documentId))) return null;
    for (const chunk of args.chunks) {
      await ctx.db.insert('documentChunks', { documentId: args.documentId, ...chunk });
    }
    return null;
  },
});

/** Re-runs indexing for a document the caller owns (e.g. the "Re-index" button or a failed upload). */
export const reindex = action({
  args: { secret: v.string(), userId: v.string(), documentId: v.string() },
  handler: async (ctx, args): Promise<{ ok: boolean }> => {
    assertServer(args.secret);
    const ok: boolean = await ctx.runMutation(internal.embeddings.markPendingIfOwned, {
      userId: args.userId,
      documentId: args.documentId,
    });
    return { ok };
  },
});

export const markPendingIfOwned = internalMutation({
  args: { userId: v.string(), documentId: v.string() },
  handler: async (ctx, args): Promise<boolean> => {
    const id = ctx.db.normalizeId('documents', args.documentId);
    const doc = id ? await ctx.db.get(id) : null;
    if (!doc || doc.userId !== args.userId) return false;
    await ctx.db.patch('documents', doc._id, { status: 'pending', updatedAt: Date.now() });
    await ctx.scheduler.runAfter(0, internal.embeddings.indexDocument, { documentId: doc._id });
    return true;
  },
});

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

type ChunkHit = {
  documentId: Id<'documents'>;
  fileName: string;
  chunkIndex: number;
  startLine: number;
  endLine: number;
  text: string;
  score: number;
};

export const searchGroup = action({
  args: { secret: v.string(), groupId: v.string(), query: v.string(), topK: v.number() },
  handler: async (ctx, args): Promise<ChunkHit[]> => {
    assertServer(args.secret);
    const docIds: Id<'documents'>[] = await ctx.runQuery(internal.embeddings.groupDocumentIds, {
      groupId: args.groupId,
    });
    if (docIds.length === 0) return [];

    const topK = Math.max(1, Math.min(args.topK, MAX_VECTOR_RESULTS));
    const [vector] = await embedTexts([args.query], 'RETRIEVAL_QUERY');
    const allowed = new Set<string>(docIds);

    // Small groups filter inside the index; large ones over-fetch and filter after.
    const results =
      docIds.length <= MAX_FILTER_DOCS
        ? await ctx.vectorSearch('documentChunks', 'by_embedding', {
            vector,
            limit: topK,
            filter: (q) => q.or(...docIds.map((id) => q.eq('documentId', id))),
          })
        : await ctx.vectorSearch('documentChunks', 'by_embedding', {
            vector,
            limit: MAX_VECTOR_RESULTS,
          });

    const hydrated: Array<Omit<ChunkHit, 'score'> | null> = await ctx.runQuery(
      internal.embeddings.hydrateChunks,
      { ids: results.map((r) => r._id) }
    );

    const hits: ChunkHit[] = [];
    hydrated.forEach((chunk, i) => {
      if (chunk && allowed.has(chunk.documentId)) {
        hits.push({ ...chunk, score: Math.round(results[i]._score * 100) / 100 });
      }
    });
    return hits.slice(0, topK);
  },
});

export const groupDocumentIds = internalQuery({
  args: { groupId: v.string() },
  handler: async (ctx, args) => {
    const groupId = ctx.db.normalizeId('groups', args.groupId);
    if (!groupId) return [];
    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group', (q) => q.eq('groupId', groupId))
      .take(500);
    return links.map((l) => l.documentId);
  },
});

/** Loads chunks in search order; chunks of deleted documents come back as null. */
export const hydrateChunks = internalQuery({
  args: { ids: v.array(v.id('documentChunks')) },
  handler: async (ctx, args) => {
    const names = new Map<string, string | null>();
    return await Promise.all(
      args.ids.map(async (id) => {
        const chunk = await ctx.db.get(id);
        if (!chunk) return null;
        if (!names.has(chunk.documentId)) {
          names.set(chunk.documentId, (await ctx.db.get(chunk.documentId))?.name ?? null);
        }
        const fileName = names.get(chunk.documentId);
        if (!fileName) return null;
        return {
          documentId: chunk.documentId,
          fileName,
          chunkIndex: chunk.chunkIndex,
          startLine: chunk.startLine,
          endLine: chunk.endLine,
          text: chunk.text,
        };
      })
    );
  },
});


// ---------------------------------------------------------------------------
// Answer generation
// ---------------------------------------------------------------------------

/** Writes an answer from retrieved excerpts with Gemini. Returns null when no key is configured. */
export const generateAnswer = action({
  args: { secret: v.string(), prompt: v.string() },
  handler: async (_ctx, args): Promise<string | null> => {
    assertServer(args.secret);
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) return null;

    const errors: string[] = [];
    for (const model of GEMINI_GEN_MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
            signal: AbortSignal.timeout(GEMINI_GEN_TIMEOUT_MS),
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: args.prompt }] }],
              generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
            }),
          }
        );
        if (!res.ok) {
          const detail = (await res.text()).slice(0, 200);
          // Bad request or auth problems won't be fixed by another model.
          if (res.status === 400 || res.status === 401 || res.status === 403) {
            throw new Error(`Gemini generation failed (${res.status}): ${detail}`);
          }
          errors.push(`${model}: ${res.status}`);
          continue;
        }
        const data = await res.json();
        const parts: Array<{ text?: string; thought?: boolean }> =
          data.candidates?.[0]?.content?.parts ?? [];
        const text = parts
          .filter((p) => !p.thought)
          .map((p) => p.text ?? '')
          .join('')
          .trim();
        if (text) return text;
        errors.push(`${model}: empty response`);
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('Gemini generation failed')) throw err;
        errors.push(`${model}: ${err instanceof Error ? err.message : 'request failed'}`);
      }
    }
    throw new Error(`Gemini generation failed for all models (${errors.join('; ')})`);
  },
});

/** Operator tool: re-embeds every document, e.g. after changing the embedding model. Run `npx convex run embeddings:reindexAll`. */
export const reindexAll = internalAction({
  args: {},
  handler: async (ctx): Promise<number> => {
    const ids: Id<'documents'>[] = await ctx.runQuery(internal.embeddings.allDocumentIds, {});
    for (const documentId of ids) {
      await ctx.runMutation(internal.embeddings.markPendingById, { documentId });
      await ctx.scheduler.runAfter(0, internal.embeddings.indexDocument, { documentId });
    }
    return ids.length;
  },
});

export const allDocumentIds = internalQuery({
  args: {},
  handler: async (ctx) => (await ctx.db.query('documents').take(1000)).map((d) => d._id),
});

export const markPendingById = internalMutation({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    await ctx.db.patch('documents', args.documentId, { status: 'pending', updatedAt: Date.now() });
    return null;
  },
});
