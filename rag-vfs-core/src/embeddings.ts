/**
 * Embedding Providers
 * Hybrid Local (ONNX/@xenova) & Cloud (Gemini/OpenAI) Vector Embeddings
 */

import type { EmbeddingProvider } from './types.js';

/**
 * Calculates cosine similarity between two numeric vectors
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
 * High-accuracy deterministic local subword & n-gram vectorizer
 * Uses 256-dimensional feature hashing with subword tri-grams
 * Guarantees zero external network dependencies and immediate execution
 */
export class DeterministicLocalEmbeddingProvider implements EmbeddingProvider {
  public name = 'deterministic-local-256d';
  private dimensions = 256;

  private hashString(str: string): number {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 33) ^ str.charCodeAt(i);
    }
    return Math.abs(hash >>> 0);
  }

  public async embedText(text: string): Promise<number[]> {
    const vector = new Array(this.dimensions).fill(0);
    const cleaned = text.toLowerCase().replace(/[^\w\s-]/g, ' ');
    const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);

    if (tokens.length === 0) {
      return vector;
    }

    // 1. Full word hashing
    for (const token of tokens) {
      const idx = this.hashString(token) % this.dimensions;
      vector[idx] += 3.0; // Higher weight for exact words

      // 2. Character 3-grams for semantic substring overlap (e.g. "auth" in "authentication")
      if (token.length >= 3) {
        for (let i = 0; i <= token.length - 3; i++) {
          const tri = token.slice(i, i + 3);
          const triIdx = this.hashString(tri) % this.dimensions;
          vector[triIdx] += 1.0;
        }
      }
    }

    // 3. L2 unit length normalization
    let sumSq = 0;
    for (let i = 0; i < this.dimensions; i++) {
      sumSq += vector[i] * vector[i];
    }
    const magnitude = Math.sqrt(sumSq);
    if (magnitude > 0) {
      for (let i = 0; i < this.dimensions; i++) {
        vector[i] /= magnitude;
      }
    }

    return vector;
  }

  public async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((t) => this.embedText(t)));
  }
}

/**
 * Transformers.js Local ONNX Embedding Provider
 */
export class XenovaEmbeddingProvider implements EmbeddingProvider {
  public name = 'xenova-all-MiniLM-L6-v2';
  private pipelineInstance: any = null;
  private fallback = new DeterministicLocalEmbeddingProvider();

  private async getPipeline() {
    if (!this.pipelineInstance) {
      try {
        // Dynamic runtime import without webpack static bundling failure
        const importModule = new Function('m', 'return import(m)');
        const { pipeline } = await importModule('@xenova/transformers');
        this.pipelineInstance = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      } catch {
        return null;
      }
    }
    return this.pipelineInstance;
  }

  public async embedText(text: string): Promise<number[]> {
    const pipe = await this.getPipeline();
    if (!pipe) {
      return this.fallback.embedText(text);
    }
    try {
      const output = await pipe(text, { pooling: 'mean', normalize: true });
      return Array.from(output.data);
    } catch {
      return this.fallback.embedText(text);
    }
  }

  public async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((t) => this.embedText(t)));
  }
}

/**
 * Cloud Gemini Embedding Provider
 */
export class GeminiEmbeddingProvider implements EmbeddingProvider {
  public name = 'google-gemini-embedding';
  private apiKey: string;
  private fallback = new DeterministicLocalEmbeddingProvider();

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GEMINI_API_KEY || '';
  }

  public async embedText(text: string): Promise<number[]> {
    if (!this.apiKey) {
      return this.fallback.embedText(text);
    }
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${this.apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'models/text-embedding-004',
          content: { parts: [{ text }] },
        }),
      });
      if (!res.ok) {
        return this.fallback.embedText(text);
      }
      const data = await res.json();
      return data.embedding?.values || this.fallback.embedText(text);
    } catch {
      return this.fallback.embedText(text);
    }
  }

  public async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((t) => this.embedText(t)));
  }
}

/**
 * Factory helper: chooses the best available provider
 */
export function createEmbeddingProvider(): EmbeddingProvider {
  if (process.env.GEMINI_API_KEY) {
    return new GeminiEmbeddingProvider();
  }
  return new XenovaEmbeddingProvider();
}

