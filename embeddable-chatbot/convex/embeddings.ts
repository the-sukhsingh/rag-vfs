import { action, env, internalAction, internalMutation, internalQuery } from './_generated/server';
import type { ActionCtx } from './_generated/server';
import { api, internal } from './_generated/api';
import { v } from 'convex/values';
import type { Id } from './_generated/dataModel';
import { assertServer } from './lib/serverAuth';
import { generateChatAnswer } from './lib/chatModel';
import { CONTEXT_PLACEHOLDER } from './lib/promptPlaceholder';
import { enforceQueryLimits, type LimitScope } from './lib/rateLimits';
import { citationName, formatExcerpts, mergeExcerpts, type Excerpt } from './lib/citations';
import { runDeepSearch, type ToolCallRecord } from './lib/deepAgent';

/**
 * Chunking, embedding and vector search for documents.
 *
 * Both document chunks and search queries are embedded here, so they always
 * use the same model: Gemini gemini-embedding-001 (768-d) when GEMINI_API_KEY is
 * set on the deployment, otherwise a deterministic local embedding.
 */

const DIMENSIONS = 768;
const GEMINI_MODEL = 'models/gemini-embedding-001';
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
  // Split like the VFS does (/\r?\n/) so chunk line numbers match what verification reads.
  const lines = content.split(/\r?\n/);
  const chunks: Array<{ text: string; startLine: number; endLine: number }> = [];
  for (let i = 0; i < lines.length; i += CHUNK_LINES - CHUNK_OVERLAP) {
    const slice = lines.slice(i, i + CHUNK_LINES);
    // Skip blank edge lines without shifting the range: text must be exactly lines start..end.
    let first = 0;
    let last = slice.length - 1;
    while (first <= last && !slice[first].trim()) first++;
    while (last >= first && !slice[last].trim()) last--;
    if (first <= last) {
      chunks.push({
        text: slice.slice(first, last + 1).join('\n'),
        startLine: i + first + 1,
        endLine: i + last + 1,
      });
    }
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

async function searchChunks(
  ctx: ActionCtx,
  groupId: string,
  query: string,
  topKArg: number
): Promise<ChunkHit[]> {
  // Independent round trips: run the group lookup and the query embedding together.
  const [docIds, [vector]]: [Id<'documents'>[], number[][]] = await Promise.all([
    ctx.runQuery(internal.embeddings.groupDocumentIds, { groupId }),
    embedTexts([query], 'RETRIEVAL_QUERY'),
  ]);
  if (docIds.length === 0) return [];

  const topK = Math.max(1, Math.min(topKArg, MAX_VECTOR_RESULTS));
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
}

export const searchGroup = action({
  args: { secret: v.string(), groupId: v.string(), query: v.string(), topK: v.number() },
  handler: async (ctx, args): Promise<ChunkHit[]> => {
    assertServer(args.secret);
    return await searchChunks(ctx, args.groupId, args.query, args.topK);
  },
});

/**
 * Upper bound on excerpt text in a prompt (~2k tokens): keeps latency, cost and rate-limit
 * usage flat for big documents. Merged, line-numbered excerpts make this plenty.
 */
const MAX_CONTEXT_CHARS = 8_000;
const MAX_LEXICAL_EXCERPTS = 6;
const MAX_LEXICAL_EXCERPT_CHARS = 4_000;

/**
 * Balance check, retrieval and answer generation in one call, so a chat message costs the
 * app server a single round trip to Convex. Vector hits are merged with the keyword
 * excerpts the app server found in its VFS (`lexicalExcerpts`), overlapping ranges are
 * folded together, and the result is capped at MAX_CONTEXT_CHARS. `promptTemplate` is the
 * compiled prompt with CONTEXT_PLACEHOLDER where the excerpts go.
 */
export const answerQuery = action({
  args: {
    secret: v.string(),
    groupId: v.string(),
    userId: v.string(),
    query: v.string(),
    topK: v.number(),
    promptTemplate: v.string(),
    lexicalExcerpts: v.optional(
      v.array(
        v.object({ fileName: v.string(), startLine: v.number(), endLine: v.number(), text: v.string() })
      )
    ),
    /** The group's Deep search setting: let the model explore the documents with tools first. */
    deepSearch: v.optional(v.boolean()),
    /** Who is asking, for rate limiting. Without it the request is limited as anonymous publishable traffic. */
    client: v.optional(
      v.object({
        keyType: v.union(v.literal('publishable'), v.literal('secret')),
        keyId: v.optional(v.string()),
        ipHash: v.optional(v.string()),
        sessionHash: v.optional(v.string()),
        userHash: v.optional(v.string()),
      })
    ),
  },
  handler: async (
    ctx,
    args
  ): Promise<{
    balanceUSD: number;
    chunks: ChunkHit[];
    excerpts: Excerpt[];
    answer: string | null;
    generationError?: string;
    timings: { retrievalMs: number; generationMs: number };
    /** Deep search only: the commands it ran, real token usage, and the documents it read. */
    deep?: {
      toolCalls: ToolCallRecord[];
      usage: { inputTokens: number; outputTokens: number };
      touchedFiles: string[];
      vectorSearches: number;
    };
    /** Set when a rate limit refused the request; nothing else was done or charged. */
    rateLimited?: { retryAfterMs: number; scope: LimitScope; limit: number; windowMs: number };
  }> => {
    assertServer(args.secret);
    const t0 = Date.now();

    // First, before any retrieval or generation is paid for.
    const decision = await enforceQueryLimits(ctx, {
      keyType: args.client?.keyType ?? 'publishable',
      keyId: args.client?.keyId,
      ipHash: args.client?.ipHash,
      sessionHash: args.client?.sessionHash,
      userHash: args.client?.userHash,
      groupId: args.groupId,
    });
    if (!decision.ok) {
      const { ok: _ok, ...rateLimited } = decision;
      return {
        balanceUSD: 0,
        chunks: [],
        excerpts: [],
        answer: null,
        timings: { retrievalMs: 0, generationMs: 0 },
        rateLimited,
      };
    }

    const [balanceUSD, chunks]: [number, ChunkHit[]] = await Promise.all([
      ctx.runQuery(api.credits.getBalance, { secret: args.secret, userId: args.userId }),
      searchChunks(ctx, args.groupId, args.query, args.topK),
    ]);

    // Best vector hit first, then exact keyword hits, then the remaining vector hits.
    const vectorExcerpts: Excerpt[] = chunks.map((c) => ({
      fileName: citationName(c.fileName),
      startLine: c.startLine,
      endLine: c.endLine,
      text: c.text,
    }));
    const lexical: Excerpt[] = (args.lexicalExcerpts ?? [])
      .slice(0, MAX_LEXICAL_EXCERPTS)
      .map((e) => ({ ...e, fileName: citationName(e.fileName), text: e.text.slice(0, MAX_LEXICAL_EXCERPT_CHARS) }));
    const excerpts = mergeExcerpts(
      [...vectorExcerpts.slice(0, 1), ...lexical, ...vectorExcerpts.slice(1)],
      MAX_CONTEXT_CHARS
    );

    const retrievalMs = Date.now() - t0;
    // Nothing to ground on, or no credit to pay for generation: let the caller decide.
    if (balanceUSD <= 0.0001 || excerpts.length === 0) {
      return { balanceUSD, chunks, excerpts, answer: null, timings: { retrievalMs, generationMs: 0 } };
    }

    const context = formatExcerpts(excerpts);
    const timings = () => ({ retrievalMs, generationMs: Date.now() - t0 - retrievalMs });
    const prompt = args.promptTemplate.replace(CONTEXT_PLACEHOLDER, () => context);

    if (args.deepSearch) {
      try {
        const deep = await runDeepSearch(ctx, {
          groupId: args.groupId,
          prompt,
          vectorSearch: async (query, topK) =>
            (await searchChunks(ctx, args.groupId, query, topK)).map((c) => ({
              fileName: citationName(c.fileName),
              startLine: c.startLine,
              endLine: c.endLine,
              text: c.text,
              score: c.score,
            })),
        });
        const { answer, ...rest } = deep;
        return { balanceUSD, chunks, excerpts, answer, timings: timings(), deep: rest };
      } catch (err) {
        // Fall through to a normal answer; the visitor still gets a reply.
        console.error('[deep search] falling back to a normal answer:', err instanceof Error ? err.message : err);
      }
    }

    try {
      const answer = await generateChatAnswer(prompt);
      return { balanceUSD, chunks, excerpts, answer, timings: timings() };
    } catch (err) {
      return {
        balanceUSD,
        chunks,
        excerpts,
        answer: null,
        generationError: err instanceof Error ? err.message : 'Generation failed.',
        timings: timings(),
      };
    }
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

/** Writes an answer from retrieved excerpts with the model set in convex/lib/chatModel.ts. */
export const generateAnswer = action({
  args: { secret: v.string(), prompt: v.string() },
  handler: async (_ctx, args): Promise<string | null> => {
    assertServer(args.secret);
    return await generateChatAnswer(args.prompt);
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
