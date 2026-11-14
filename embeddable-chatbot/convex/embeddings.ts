import { action, mutation, query } from './_generated/server';
import { v } from 'convex/values';
import { api } from './_generated/api';

const GEMINI_EMBEDDING_DIMENSIONS = 768;
const GEMINI_MODEL_NAME = 'models/text-embedding-004';

/**
 * Deterministic fallback generator for 768d vectors if Gemini API key is unset
 */
function deterministic768d(text: string): number[] {
  const dimensions = GEMINI_EMBEDDING_DIMENSIONS;
  const vector = new Array(dimensions).fill(0);
  const cleaned = text.toLowerCase().replace(/[^\w\s-]/g, ' ');
  const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length === 0) return vector;

  const hashString = (str: string): number => {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    }
    return Math.abs(hash >>> 0);
  };

  tokens.forEach((token, pos) => {
    const h1 = hashString(token);
    vector[h1 % dimensions] += 3.0;

    const h2 = hashString(`${token}_${pos}`);
    vector[h2 % dimensions] += 1.5;

    if (token.length >= 3) {
      for (let i = 0; i <= token.length - 3; i++) {
        const tri = token.slice(i, i + 3);
        vector[hashString(tri) % dimensions] += 1.0;
      }
    }
  });

  let sumSq = 0;
  for (let i = 0; i < dimensions; i++) sumSq += vector[i] * vector[i];
  const mag = Math.sqrt(sumSq);
  if (mag > 0) {
    for (let i = 0; i < dimensions; i++) {
      vector[i] = Number((vector[i] / mag).toFixed(6));
    }
  }
  return vector;
}

/**
 * Action: Generate 768-dimensional embedding using Google Gemini
 */
export const generateGeminiEmbedding = action({
  args: { text: v.string() },
  handler: async (_ctx, args): Promise<number[]> => {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      return deterministic768d(args.text);
    }

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: GEMINI_MODEL_NAME,
          content: { parts: [{ text: args.text }] },
          outputDimensionality: GEMINI_EMBEDDING_DIMENSIONS,
        }),
      });

      if (!response.ok) {
        return deterministic768d(args.text);
      }

      const data = await response.json();
      const values = data.embedding?.values;
      if (Array.isArray(values) && values.length === GEMINI_EMBEDDING_DIMENSIONS) {
        return values;
      }
      return deterministic768d(args.text);
    } catch {
      return deterministic768d(args.text);
    }
  },
});

/**
 * Mutation: Insert chunk into documentChunks table
 */
export const insertChunk = mutation({
  args: {
    documentId: v.id('documents'),
    chunkIndex: v.number(),
    text: v.string(),
    startLine: v.number(),
    endLine: v.number(),
    embedding: v.array(v.float64()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('documentChunks', args);
  },
});

/**
 * Action: Index document by chunking lines and generating Gemini embeddings
 */
export const indexDocument = action({
  args: {
    documentId: v.id('documents'),
  },
  handler: async (ctx, args) => {
    // 1. Fetch document
    const doc = await ctx.runQuery(api.documents.get, { documentId: args.documentId });
    if (!doc) throw new Error('Document not found');

    const lines = doc.content.split('\n');
    const chunkSize = 25; // lines per chunk
    const overlap = 5;
    let chunkIndex = 0;

    for (let i = 0; i < lines.length; i += chunkSize - overlap) {
      const chunkLines = lines.slice(i, i + chunkSize);
      const text = chunkLines.join('\n').trim();
      if (!text) continue;

      const startLine = i + 1;
      const endLine = Math.min(i + chunkLines.length, lines.length);

      // 2. Generate 768d Gemini embedding
      const embedding: number[] = await ctx.runAction(api.embeddings.generateGeminiEmbedding, {
        text,
      });

      // 3. Store in documentChunks
      await ctx.runMutation(api.embeddings.insertChunk, {
        documentId: args.documentId,
        chunkIndex,
        text,
        startLine,
        endLine,
        embedding,
      });

      chunkIndex++;
    }

    return { success: true, chunksCount: chunkIndex };
  },
});

/**
 * Action: Vector search across document chunks with Gemini query embedding
 */
export const searchDocumentChunks = action({
  args: {
    query: v.string(),
    documentId: v.optional(v.id('documents')),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // 1. Generate query embedding
    const queryVector: number[] = await ctx.runAction(api.embeddings.generateGeminiEmbedding, {
      text: args.query,
    });

    const searchLimit = args.limit || 5;

    // 2. Vector search in documentChunks
    const filter = args.documentId
      ? (q: any) => q.eq('documentId', args.documentId!)
      : undefined;

    const results = await ctx.vectorSearch('documentChunks', 'by_embedding', {
      vector: queryVector,
      limit: searchLimit,
      filter,
    });

    // 3. Resolve chunk documents
    const chunks = await Promise.all(
      results.map(async (r) => {
        const chunk = await ctx.runQuery(api.documents.getChunkById, { chunkId: r._id as any });
        return {
          ...chunk,
          score: r._score,
        };
      })
    );

    return chunks.filter(Boolean);
  },
});
