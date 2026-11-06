/**
 * Embedding Providers
 * Hybrid Local (ONNX/@xenova) & Cloud (Gemini/OpenAI) Vector Embeddings
 */

import { EmbeddingProvider } from './types';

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
 * Deterministic local feature hash / TF-IDF vectorizer fallback
 * Generates a 64-dimensional normalized vector from text tokens
 * Guarantees 0-external-dependency immediate embedding execution
 */
export class DeterministicLocalEmbeddingProvider implements EmbeddingProvider {
  public name = 'deterministic-local-64d';
  private dimensions = 64;

  public async embedText(text: string): Promise<number[]> {
    const vector = new Array(this.dimensions).fill(0);
    const tokens = text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1);

    if (tokens.length === 0) {
      return vector;
    }

    for (const token of tokens) {
      let hash = 0;
      for (let i = 0; i < token.length; i++) {
        hash = (hash << 5) - hash + token.charCodeAt(i);
        hash |= 0;
      }
      const index = Math.abs(hash) % this.dimensions;
      vector[index] += 1;
    }

    // L2 normalize
    let norm = 0;
    for (const val of vector) {
      norm += val * val;
    }
    const mag = Math.sqrt(norm);
    if (mag > 0) {
      for (let i = 0; i < vector.length; i++) {
        vector[i] /= mag;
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
 * Loads local MiniLM via `@xenova/transformers` dynamically if installed
 */
export class XenovaEmbeddingProvider implements EmbeddingProvider {
  public name = 'xenova-all-MiniLM-L6-v2';
  private pipelineInstance: any = null;
  private fallback = new DeterministicLocalEmbeddingProvider();

  private async getPipeline() {
    if (!this.pipelineInstance) {
      try {
        const { pipeline } = await import('@xenova/transformers');
        this.pipelineInstance = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      } catch (err) {
        // Graceful fallback to deterministic local provider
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
