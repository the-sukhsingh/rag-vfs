/**
 * Macro Vector Indexer
 * Semantic routing across VFS file trees with code/markdown-aware chunking
 */

import { VirtualFileSystem } from './vfs.js';
import type { VectorChunk, SearchResult, EmbeddingProvider } from './types.js';
import { cosineSimilarity, createEmbeddingProvider } from './embeddings.js';

export interface ChunkingOptions {
  maxLinesPerChunk?: number;
  overlapLines?: number;
}

export class VectorStore {
  private chunks: VectorChunk[] = [];
  private provider: EmbeddingProvider;

  constructor(provider?: EmbeddingProvider) {
    this.provider = provider || createEmbeddingProvider();
  }

  /**
   * Chunks a single virtual file into semantically coherent blocks
   */
  public chunkFile(
    filePath: string,
    content: string,
    options: ChunkingOptions = {}
  ): VectorChunk[] {
    const maxLines = options.maxLinesPerChunk || 35;
    const overlap = options.overlapLines || 5;
    const lines = content.split(/\r?\n/);
    const fileChunks: VectorChunk[] = [];

    if (lines.length === 0) return fileChunks;

    let currentStart = 1;
    let chunkIndex = 0;

    while (currentStart <= lines.length) {
      const currentEnd = Math.min(lines.length, currentStart + maxLines - 1);
      const slice = lines.slice(currentStart - 1, currentEnd);
      const chunkText = slice.join('\n');

      // Attempt to extract top heading or code signature
      let heading: string | undefined;
      for (const line of slice) {
        const trimmed = line.trim();
        if (trimmed.startsWith('#')) {
          heading = trimmed.replace(/^#+\s*/, '');
          break;
        } else if (
          trimmed.startsWith('export ') ||
          trimmed.startsWith('function ') ||
          trimmed.startsWith('class ') ||
          trimmed.startsWith('interface ') ||
          trimmed.startsWith('type ')
        ) {
          heading = trimmed.split('{')[0].trim();
          break;
        }
      }

      fileChunks.push({
        id: `${filePath}#chunk-${chunkIndex++}`,
        filePath,
        startLine: currentStart,
        endLine: currentEnd,
        content: chunkText,
        heading,
      });

      if (currentEnd >= lines.length) {
        break;
      }
      currentStart = currentEnd - overlap + 1;
    }

    return fileChunks;
  }

  /**
   * Indexes all files currently mounted in the VirtualFileSystem
   */
  public async indexVFS(vfs: VirtualFileSystem, options: ChunkingOptions = {}): Promise<number> {
    const files = vfs.getAllFiles();
    const newChunks: VectorChunk[] = [];

    for (const file of files) {
      // Skip binary, lockfiles, or huge minified files
      if (
        file.name.endsWith('.lock') ||
        file.name.endsWith('.png') ||
        file.name.endsWith('.jpg') ||
        file.size > 500 * 1024
      ) {
        continue;
      }
      const chunks = this.chunkFile(file.path, file.content, options);
      newChunks.push(...chunks);
    }

    // Generate embeddings in batches
    const textsToEmbed = newChunks.map(
      (c) => `File: ${c.filePath}\nHeading: ${c.heading || 'None'}\n\n${c.content}`
    );

    const embeddings = await this.provider.embedBatch(textsToEmbed);
    for (let i = 0; i < newChunks.length; i++) {
      newChunks[i].embedding = embeddings[i];
    }

    this.chunks = newChunks;
    return this.chunks.length;
  }

  /**
   * Performs semantic macro-search across indexed chunks
   */
  public async search(
    query: string,
    options: { topK?: number; minScore?: number; pathPrefix?: string } = {}
  ): Promise<SearchResult[]> {
    if (this.chunks.length === 0) {
      return [];
    }

    const topK = options.topK || 5;
    const minScore = options.minScore || 0.05;
    const queryEmbedding = await this.provider.embedText(query);

    const results: SearchResult[] = [];

    for (const chunk of this.chunks) {
      if (options.pathPrefix && !chunk.filePath.startsWith(options.pathPrefix)) {
        continue;
      }
      if (!chunk.embedding) {
        continue;
      }

      const score = cosineSimilarity(queryEmbedding, chunk.embedding);
      if (score >= minScore) {
        results.push({ chunk, score });
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }

  public getChunkCount(): number {
    return this.chunks.length;
  }

  public getAllChunks(): VectorChunk[] {
    return this.chunks;
  }
}

