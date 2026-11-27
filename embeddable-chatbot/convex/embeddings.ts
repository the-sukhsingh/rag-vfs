import { action, env, internalAction, internalMutation, internalQuery } from './_generated/server';
import type { ActionCtx } from './_generated/server';
import { api, internal } from './_generated/api';
import { ConvexError, v } from 'convex/values';
import type { Id } from './_generated/dataModel';
import { assertServer } from './lib/serverAuth';
import { generateChatAnswer } from './lib/chatModel';
import { CONTEXT_PLACEHOLDER } from './lib/promptPlaceholder';
import { enforceQueryLimits, type LimitScope } from './lib/rateLimits';
import { citationName, formatExcerpts, mergeExcerpts, type Excerpt } from './lib/citations';
import { runDeepSearch, type ToolCallRecord } from './lib/deepAgent';
import { lexicalSearch, queryTerms } from './lib/lexical';
import { isFreeTierUser } from './lib/tier';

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

/** The embedding service refused for now (rate limit or overload); `retryAfterMs` says how long to wait. */
class EmbeddingBusy extends Error {
  constructor(
    readonly retryAfterMs: number,
    message: string
  ) {
    super(message);
  }
}

/** Wait time from Gemini's RetryInfo ("retryDelay": "34s") or a Retry-After header, kept within 5s to 2 min. */
function retryDelayMs(body: string, header: string | null): number {
  const fromBody = /"retryDelay"\s*:\s*"([\d.]+)s"/.exec(body)?.[1];
  const seconds = fromBody ? Number(fromBody) : header ? Number(header) : 30;
  const ms = Math.round((Number.isFinite(seconds) ? seconds : 30) * 1000) + 1_000;
  return Math.min(120_000, Math.max(5_000, ms));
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
      const body = await res.text();
      if (res.status === 429 || res.status === 503) {
        throw new EmbeddingBusy(
          retryDelayMs(body, res.headers.get('retry-after')),
          `Gemini embedding quota exceeded (${res.status}). Indexing waits and retries by itself.`
        );
      }
      throw new Error(`Gemini embedding request failed (${res.status}): ${body.slice(0, 300)}`);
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

/** Cache key for a query embedding: the model and the normalized text, hashed. */
async function queryEmbeddingKey(text: string): Promise<string> {
  const normalized = text.trim().toLowerCase().replace(/\s+/g, ' ');
  const bytes = new TextEncoder().encode(`${GEMINI_MODEL}:${DIMENSIONS}:${normalized}`);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Embeds a search query, reusing the stored vector when the same question was asked before:
 * a cache lookup takes a few ms where the Gemini call takes about 150 ms. The cache write
 * goes into `background` when given, so it overlaps with what the caller does next.
 */
async function embedQuery(ctx: ActionCtx, text: string, background?: Promise<unknown>[]): Promise<number[]> {
  if (!env.GEMINI_API_KEY) return deterministicEmbedding(text);
  const key = await queryEmbeddingKey(text);
  const cached: number[] | null = await ctx.runQuery(internal.embeddings.cachedQueryEmbedding, { key });
  if (cached) return cached;
  const [vector] = await embedTexts([text], 'RETRIEVAL_QUERY');
  const store = ctx.runMutation(internal.embeddings.storeQueryEmbedding, { key, embedding: vector }).catch(() => {});
  if (background) background.push(store);
  else await store;
  return vector;
}

export const cachedQueryEmbedding = internalQuery({
  args: { key: v.string() },
  handler: async (ctx, args): Promise<number[] | null> => {
    const hit = await ctx.db
      .query('queryEmbeddings')
      .withIndex('by_key', (q) => q.eq('key', args.key))
      .first();
    return hit?.embedding ?? null;
  },
});

export const storeQueryEmbedding = internalMutation({
  args: { key: v.string(), embedding: v.array(v.float64()) },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('queryEmbeddings')
      .withIndex('by_key', (q) => q.eq('key', args.key))
      .first();
    if (!existing) await ctx.db.insert('queryEmbeddings', args);
    return null;
  },
});

const QUERY_EMBEDDING_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** Daily (convex/crons.ts): drops query embeddings older than a week, in batches. */
export const pruneQueryEmbeddings = internalMutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - QUERY_EMBEDDING_TTL_MS;
    const old = await ctx.db
      .query('queryEmbeddings')
      .withIndex('by_creation_time', (q) => q.lt('_creationTime', cutoff))
      .take(500);
    for (const row of old) await ctx.db.delete(row._id);
    if (old.length === 500) await ctx.scheduler.runAfter(0, internal.embeddings.pruneQueryEmbeddings, {});
    return null;
  },
});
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

/** Chunks embedded and stored per step. Small enough to stay under Gemini's per-minute token limit. */
const INDEX_BATCH = 24;
/** Consecutive refusals tolerated before indexing gives up (about 10 minutes at the longest wait). */
const MAX_BUSY_RETRIES = 12;
/** An action may run 10 minutes; hand over to a fresh one well before that. */
const ACTION_BUDGET_MS = 7 * 60_000;

/**
 * Chunks a document, embeds the chunks and stores them. It saves progress after every batch
 * and, when the embedding service says it is busy (a rate limit on a free-tier key, say),
 * schedules itself to continue from the same spot after the wait it asks for, so a large
 * document finishes in a few minutes instead of failing. `run` ties the steps of one
 * indexing together: a re-index or a delete makes older steps stop.
 */
export const indexDocument = internalAction({
  args: {
    documentId: v.id('documents'),
    run: v.optional(v.number()),
    from: v.optional(v.number()),
    failures: v.optional(v.number()),
  },
  handler: async (ctx, args): Promise<null> => {
    const startedAt = Date.now();
    const doc: { name: string; content: string } | null = await ctx.runQuery(
      internal.documents.getForIndexing,
      { documentId: args.documentId }
    );
    if (!doc) return null;

    let run: number | undefined = args.run;
    let failures = args.failures ?? 0;
    try {
      if (run === undefined) {
        const began: number | null = await ctx.runMutation(internal.embeddings.beginIndexing, {
          documentId: args.documentId,
        });
        if (began === null) return null;
        run = began;
        // Chunks of an earlier indexing, removed in bounded batches.
        while ((await ctx.runMutation(internal.embeddings.clearChunks, { documentId: args.documentId })) === 500) {
          /* keep clearing */
        }
      }

      const chunks = chunkLines(doc.content);
      for (let i = args.from ?? 0; i < chunks.length; i += INDEX_BATCH) {
        if (Date.now() - startedAt > ACTION_BUDGET_MS) {
          await ctx.scheduler.runAfter(0, internal.embeddings.indexDocument, {
            documentId: args.documentId,
            run,
            from: i,
            failures,
          });
          return null;
        }
        const batch = chunks.slice(i, i + INDEX_BATCH);
        let vectors: number[][];
        try {
          vectors = await embedTexts(batch.map((c) => c.text), 'RETRIEVAL_DOCUMENT');
        } catch (err) {
          if (!(err instanceof EmbeddingBusy)) throw err;
          failures++;
          if (failures > MAX_BUSY_RETRIES) {
            throw new Error(
              'The embedding service kept refusing requests (quota exceeded). Try Re-index later, or raise the Gemini API quota.'
            );
          }
          await ctx.scheduler.runAfter(err.retryAfterMs, internal.embeddings.indexDocument, {
            documentId: args.documentId,
            run,
            from: i,
            failures,
          });
          return null;
        }
        failures = 0;
        const stored: boolean = await ctx.runMutation(internal.embeddings.insertChunks, {
          documentId: args.documentId,
          run,
          chunks: batch.map((c, j) => ({
            chunkIndex: i + j,
            text: c.text,
            startLine: c.startLine,
            endLine: c.endLine,
            embedding: vectors[j],
          })),
        });
        if (!stored) return null; // deleted, or a newer indexing took over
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

/** Starts a new indexing run: marks the document pending and returns the run id, or null if it is gone. */
export const beginIndexing = internalMutation({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args): Promise<number | null> => {
    const doc = await ctx.db.get(args.documentId);
    if (!doc) return null;
    const run = Date.now();
    await ctx.db.patch('documents', args.documentId, {
      status: 'pending',
      indexRun: run,
      errorMessage: undefined,
    });
    return run;
  },
});

/** Deletes up to 500 chunks of a document; returns how many it deleted (500 means call again). */
export const clearChunks = internalMutation({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args): Promise<number> => {
    const existing = await ctx.db
      .query('documentChunks')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .take(500);
    for (const chunk of existing) await ctx.db.delete(chunk._id);
    return existing.length;
  },
});

/** Stores a batch of chunks. Returns false when the document is gone or a newer indexing run owns it. */
export const insertChunks = internalMutation({
  args: {
    documentId: v.id('documents'),
    run: v.optional(v.number()),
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
  handler: async (ctx, args): Promise<boolean> => {
    const doc = await ctx.db.get(args.documentId);
    if (!doc) return false;
    if (args.run !== undefined && doc.indexRun !== args.run) return false;
    for (const chunk of args.chunks) {
      await ctx.db.insert('documentChunks', { documentId: args.documentId, ...chunk });
    }
    return true;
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
    if (doc.status === 'indexed' && (await isFreeTierUser(ctx, args.userId))) {
      throw new ConvexError('Re-indexing requires a positive credit balance. Add credits in Billing to re-index.');
    }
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

/**
 * Chunks found by words, not meaning, through the chunks' full-text index. The fallback when the
 * query can't be embedded (quota, outage), so the chat keeps answering instead of failing.
 */
async function textSearchChunks(ctx: ActionCtx, docs: GroupDoc[], query: string, topK: number): Promise<ChunkHit[]> {
  const terms = queryTerms(query, 6);
  if (terms.length === 0 || docs.length === 0) return [];
  const documentIds = docs.map((d) => d.id).slice(0, 40);
  const names = new Map(docs.map((d) => [d.id as string, d.name]));
  type Raw = { documentId: string; chunkIndex: number; startLine: number; endLine: number; text: string };
  let found: Raw[] = await ctx.runQuery(internal.deepVfs.searchText, {
    documentIds,
    text: terms.slice(0, 4).join(' '),
    perDocument: 3,
  });
  if (found.length === 0 && terms.length > 2) {
    found = await ctx.runQuery(internal.deepVfs.searchText, { documentIds, text: terms.slice(0, 2).join(' '), perDocument: 3 });
  }
  return found.slice(0, topK).flatMap((c) => {
    const fileName = names.get(c.documentId);
    return fileName ? [{ ...c, documentId: c.documentId as Id<'documents'>, fileName, score: 0 }] : [];
  });
}

async function searchChunks(
  ctx: ActionCtx,
  groupId: string,
  query: string,
  topKArg: number,
  /** The group's documents, when the caller already has them. */
  knownDocs?: GroupDoc[],
  /** Collects work that may finish after the search (the embedding cache write). */
  background?: Promise<unknown>[]
): Promise<ChunkHit[]> {
  // Independent round trips: run the group lookup and the query embedding together.
  const [docs, vector]: [GroupDoc[], number[] | null] = await Promise.all([
    knownDocs ?? ctx.runQuery(internal.embeddings.groupDocumentMeta, { groupId }),
    embedQuery(ctx, query, background).catch((err) => {
      console.error('[search] query embedding failed, using text search:', err instanceof Error ? err.message : err);
      return null;
    }),
  ]);
  const docIds = docs.map((d) => d.id);
  if (docIds.length === 0) return [];
  if (!vector) return await textSearchChunks(ctx, docs, query, Math.max(1, Math.min(topKArg, MAX_VECTOR_RESULTS)));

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
    /** "id@updatedAt" of the group's documents the app server already caches; their text is not sent back. */
    cachedDocKeys: v.optional(v.array(v.string())),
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
    /** The group's documents, without text (the app server's list for citation names). */
    documents: GroupDoc[];
    /** Text of the documents this answer needs that the app server hasn't cached. */
    contents: DocContent[];
    /** How many of the group's documents are still being indexed. */
    indexingCount: number;
    timings: { limitsMs: number; retrievalMs: number; generationMs: number };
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

    // Free reads start at once, alongside the limit check. Nothing that costs money (the
    // query embedding, generation) starts until the limits pass.
    const docsP: Promise<GroupDoc[]> = ctx.runQuery(internal.embeddings.groupDocumentMeta, { groupId: args.groupId });
    const balanceP: Promise<number> = ctx.runQuery(api.credits.getBalance, { secret: args.secret, userId: args.userId });
    docsP.catch(() => {});
    balanceP.catch(() => {});

    const decision = await enforceQueryLimits(ctx, {
      keyType: args.client?.keyType ?? 'publishable',
      keyId: args.client?.keyId,
      ipHash: args.client?.ipHash,
      sessionHash: args.client?.sessionHash,
      userHash: args.client?.userHash,
      groupId: args.groupId,
    });
    const limitsMs = Date.now() - t0;
    if (!decision.ok) {
      await Promise.allSettled([docsP, balanceP]);
      const { ok: _ok, ...rateLimited } = decision;
      return {
        balanceUSD: 0,
        chunks: [],
        excerpts: [],
        answer: null,
        documents: [],
        contents: [],
        indexingCount: 0,
        timings: { limitsMs, retrievalMs: 0, generationMs: 0 },
        rateLimited,
      };
    }

    const [documents, balanceUSD] = await Promise.all([docsP, balanceP]);
    // Do not run vector search, query embeddings, or generation when the account has $0.
    if (balanceUSD <= 0.0001) {
      return {
        balanceUSD,
        chunks: [],
        excerpts: [],
        answer: null,
        documents,
        contents: [],
        indexingCount: 0,
        timings: { limitsMs, retrievalMs: 0, generationMs: 0 },
      };
    }

    // Documents with no usable chunks (still indexing, or indexing failed) can't be found by
    // vector search, so their raw text is searched for words instead. Cheap and bounded: at most
    // three documents, and only while some are unindexed.
    const unindexed = documents.filter((d) => d.status !== 'indexed').slice(0, 3);
    const indexingCount = documents.filter((d) => d.status === 'pending').length;
    const unindexedP: Promise<Excerpt[]> = unindexed.length
      ? ctx.runQuery(internal.embeddings.lexicalForDocuments, { ids: unindexed.map((d) => d.id), query: args.query })
      : Promise.resolve([]);
    // Writes that may finish while the answer is generated; awaited before returning.
    const background: Promise<unknown>[] = [];
    const [chunks, unindexedExcerpts]: [ChunkHit[], Excerpt[]] = await Promise.all([
      searchChunks(ctx, args.groupId, args.query, args.topK, documents, background),
      unindexedP,
    ]);

    // Best vector hit first, then exact keyword hits, then the remaining vector hits.
    const vectorExcerpts: Excerpt[] = chunks.map((c) => ({
      fileName: citationName(c.fileName),
      startLine: c.startLine,
      endLine: c.endLine,
      text: c.text,
    }));
    const lexical: Excerpt[] = [...(args.lexicalExcerpts ?? []), ...unindexedExcerpts]
      .slice(0, MAX_LEXICAL_EXCERPTS)
      .map((e) => ({ ...e, fileName: citationName(e.fileName), text: e.text.slice(0, MAX_LEXICAL_EXCERPT_CHARS) }));
    const excerpts = mergeExcerpts(
      [...vectorExcerpts.slice(0, 1), ...lexical, ...vectorExcerpts.slice(1)],
      MAX_CONTEXT_CHARS
    );

    const retrievalMs = Date.now() - t0 - limitsMs;
    // The text of the documents the app server needs to verify this answer and doesn't have
    // cached yet, so verification never costs a second round trip.
    const cached = new Set(args.cachedDocKeys ?? []);
    const withContents = async (answer: string | null, touched: string[] = []) => {
      const named = new Set([...excerpts.map((e) => e.fileName.toLowerCase()), ...touched.map((t) => t.toLowerCase())]);
      const lowerAnswer = (answer ?? '').toLowerCase();
      const ids = documents
        .filter((d) => {
          const alias = citationName(d.name).toLowerCase();
          return named.has(alias) || lowerAnswer.includes(alias);
        })
        .filter((d) => !cached.has(`${d.id}@${d.updatedAt}`))
        .slice(0, MAX_RETURNED_CONTENTS)
        .map((d) => d.id);
      const [contents]: [DocContent[], unknown] = await Promise.all([
        ids.length ? ctx.runQuery(internal.embeddings.documentContents, { ids }) : Promise.resolve([]),
        Promise.allSettled(background),
      ]);
      return { documents, contents, indexingCount };
    };

    // Nothing to ground on, or no credit to pay for generation: let the caller decide.
    if (balanceUSD <= 0.0001 || excerpts.length === 0) {
      return {
        balanceUSD,
        chunks,
        excerpts,
        answer: null,
        ...(await withContents(null)),
        timings: { limitsMs, retrievalMs, generationMs: 0 },
      };
    }

    const context = formatExcerpts(excerpts);
    const timings = () => ({ limitsMs, retrievalMs, generationMs: Date.now() - t0 - limitsMs - retrievalMs });
    const prompt = args.promptTemplate.replace(CONTEXT_PLACEHOLDER, () => context);

    if (args.deepSearch) {
      try {
        const deep = await runDeepSearch(ctx, {
          groupId: args.groupId,
          prompt,
          vectorSearch: async (query, topK) =>
            (await searchChunks(ctx, args.groupId, query, topK, documents)).map((c) => ({
              fileName: citationName(c.fileName),
              startLine: c.startLine,
              endLine: c.endLine,
              text: c.text,
              score: c.score,
            })),
        });
        const { answer, ...rest } = deep;
        return {
          balanceUSD,
          chunks,
          excerpts,
          answer,
          ...(await withContents(answer, rest.touchedFiles)),
          timings: timings(),
          deep: rest,
        };
      } catch (err) {
        // Fall through to a normal answer; the visitor still gets a reply.
        console.error('[deep search] falling back to a normal answer:', err instanceof Error ? err.message : err);
      }
    }

    try {
      const answer = await generateChatAnswer(prompt);
      return { balanceUSD, chunks, excerpts, answer, ...(await withContents(answer)), timings: timings() };
    } catch (err) {
      return {
        balanceUSD,
        chunks,
        excerpts,
        answer: null,
        ...(await withContents(null)),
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

type GroupDoc = { id: Id<'documents'>; name: string; updatedAt: number; status: 'pending' | 'indexed' | 'error' };
type DocContent = { id: string; name: string; content: string; updatedAt: number };

/** At most this many documents' text goes back with one answer. */
const MAX_RETURNED_CONTENTS = 10;

/** The group's documents without their text: ids for the vector filter, names and versions for the app. */
export const groupDocumentMeta = internalQuery({
  args: { groupId: v.string() },
  handler: async (ctx, args): Promise<GroupDoc[]> => {
    const groupId = ctx.db.normalizeId('groups', args.groupId);
    if (!groupId) return [];
    const links = await ctx.db
      .query('groupDocuments')
      .withIndex('by_group', (q) => q.eq('groupId', groupId))
      .take(500);
    const docs = await Promise.all(links.map((l) => ctx.db.get(l.documentId)));
    return docs
      .filter((d) => d !== null)
      .map((d) => ({ id: d._id, name: d.name, updatedAt: d.updatedAt, status: d.status }));
  },
});

/**
 * Keyword hits from the raw text of documents that have no chunks yet (still indexing, or
 * indexing failed), so a question about a fresh upload is answered right away.
 */
export const lexicalForDocuments = internalQuery({
  args: { ids: v.array(v.id('documents')), query: v.string() },
  handler: async (ctx, args): Promise<Excerpt[]> => {
    const docs = await Promise.all(args.ids.slice(0, 3).map((id) => ctx.db.get(id)));
    return docs.flatMap((doc) =>
      doc
        ? lexicalSearch(doc.content, args.query, { maxHits: 2 }).map((h) => ({
            fileName: citationName(doc.name),
            startLine: h.startLine,
            endLine: h.endLine,
            text: h.text,
          }))
        : []
    );
  },
});

export const documentContents = internalQuery({
  args: { ids: v.array(v.id('documents')) },
  handler: async (ctx, args): Promise<DocContent[]> => {
    const docs = await Promise.all(args.ids.slice(0, MAX_RETURNED_CONTENTS).map((id) => ctx.db.get(id)));
    return docs
      .filter((d) => d !== null)
      .map((d) => ({ id: d._id, name: d.name, content: d.content, updatedAt: d.updatedAt }));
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
