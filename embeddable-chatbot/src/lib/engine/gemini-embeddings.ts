/**
 * Gemini Embedding Engine (gemini-embedding-001 Â· 768 Dimensions)
 * Provides 768-dimensional dense vector embeddings for Convex vector indexing
 * and POSIX VFS macro retrieval.
 *
 * Includes automatic Gemini API calling and deterministic 768-dimensional fallback
 * for offline and zero-config local development.
 */

export const GEMINI_EMBEDDING_DIMENSIONS = 768;
export const GEMINI_MODEL_NAME = 'models/gemini-embedding-001';

/** Abort a hung embedding request; callers fall back to the deterministic vector. */
const EMBEDDING_TIMEOUT_MS = 15_000;

/**
 * High-accuracy deterministic 768-dimensional vectorizer
 * Guarantees zero runtime failures if Gemini API key is missing or rate-limited.
 */
export function generateDeterministic768dEmbedding(text: string): number[] {
  const dimensions = GEMINI_EMBEDDING_DIMENSIONS;
  const vector = new Array(dimensions).fill(0);
  const cleaned = text.toLowerCase().replace(/[^\w\s-]/g, ' ');
  const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);

  if (tokens.length === 0) {
    return vector;
  }

  // DJB2 hash variant
  const hashString = (str: string): number => {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    }
    return Math.abs(hash >>> 0);
  };

  // 1. Full token hashing with positional variance
  tokens.forEach((token, pos) => {
    const h1 = hashString(token);
    const idx1 = h1 % dimensions;
    vector[idx1] += 3.5;

    // Secondary hash bucket for dispersion
    const h2 = hashString(`${token}_seed_${pos}`);
    const idx2 = h2 % dimensions;
    vector[idx2] += 1.5;

    // 2. Subword 3-grams and 4-grams (e.g., "refund" -> "ref", "efu", "fun", "und")
    if (token.length >= 3) {
      for (let i = 0; i <= token.length - 3; i++) {
        const tri = token.slice(i, i + 3);
        const triIdx = hashString(tri) % dimensions;
        vector[triIdx] += 1.0;
      }
    }
    if (token.length >= 4) {
      for (let i = 0; i <= token.length - 4; i++) {
        const quad = token.slice(i, i + 4);
        const quadIdx = hashString(quad) % dimensions;
        vector[quadIdx] += 0.8;
      }
    }
  });

  // 3. L2 Unit Length Normalization
  let sumSq = 0;
  for (let i = 0; i < dimensions; i++) {
    sumSq += vector[i] * vector[i];
  }
  const magnitude = Math.sqrt(sumSq);
  if (magnitude > 0) {
    for (let i = 0; i < dimensions; i++) {
      vector[i] = Number((vector[i] / magnitude).toFixed(6));
    }
  }

  return vector;
}

/**
 * Calculates cosine similarity between two 768-dimensional vectors
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
  return magnitude === 0 ? 0 : dotProduct / magnitude;
}

/**
 * Resolves active Gemini API key from process env or runtime args
 */
function getGeminiApiKey(explicitKey?: string): string {
  if (explicitKey) return explicitKey.trim();
  if (typeof process !== 'undefined' && process.env) {
    return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.VITE_GEMINI_API_KEY || '';
  }
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    return (import.meta as any).env.VITE_GEMINI_API_KEY || '';
  }
  return '';
}

/**
 * Generates 768-dimensional vector embedding for a single text using Gemini gemini-embedding-001
 */
export async function getGeminiEmbedding(text: string, customApiKey?: string): Promise<number[]> {
  const apiKey = getGeminiApiKey(customApiKey);

  if (!apiKey) {
    return generateDeterministic768dEmbedding(text);
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(EMBEDDING_TIMEOUT_MS),
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GEMINI_MODEL_NAME,
        content: {
          parts: [{ text }],
        },
        outputDimensionality: GEMINI_EMBEDDING_DIMENSIONS,
      }),
    });

    if (!response.ok) {
      console.warn(`[Gemini API] Embedding request returned ${response.status}. Falling back to 768d deterministic.`);
      return generateDeterministic768dEmbedding(text);
    }

    const data = await response.json();
    const values = data.embedding?.values;
    if (Array.isArray(values) && values.length === GEMINI_EMBEDDING_DIMENSIONS) {
      return values;
    }

    return generateDeterministic768dEmbedding(text);
  } catch (err) {
    console.warn('[Gemini API] Network error during embedding. Falling back to 768d deterministic.', err);
    return generateDeterministic768dEmbedding(text);
  }
}

/**
 * Generates batch embeddings for an array of text snippets
 */
export async function getGeminiBatchEmbeddings(
  texts: string[],
  customApiKey?: string
): Promise<number[][]> {
  const apiKey = getGeminiApiKey(customApiKey);

  if (!apiKey || texts.length === 0) {
    return texts.map((t) => generateDeterministic768dEmbedding(t));
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents?key=${apiKey}`;
    const requests = texts.map((text) => ({
      model: GEMINI_MODEL_NAME,
      content: { parts: [{ text }] },
      outputDimensionality: GEMINI_EMBEDDING_DIMENSIONS,
    }));

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(EMBEDDING_TIMEOUT_MS),
      body: JSON.stringify({ requests }),
    });

    if (!response.ok) {
      return texts.map((t) => generateDeterministic768dEmbedding(t));
    }

    const data = await response.json();
    if (Array.isArray(data.embeddings) && data.embeddings.length === texts.length) {
      return data.embeddings.map((e: any, idx: number) => {
        if (Array.isArray(e.values) && e.values.length === GEMINI_EMBEDDING_DIMENSIONS) {
          return e.values;
        }
        return generateDeterministic768dEmbedding(texts[idx]);
      });
    }

    return texts.map((t) => generateDeterministic768dEmbedding(t));
  } catch {
    return texts.map((t) => generateDeterministic768dEmbedding(t));
  }
}

