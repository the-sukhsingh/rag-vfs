/**
 * Types & Interfaces for @core/rag-vfs-engine
 * Hybrid Retrieval & Virtual File-System Agent Engine
 */

export interface VFSNodeMetadata {
  path: string;
  name: string;
  size: number;
  lineCount: number;
  sha256?: string;
  isDir: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface VirtualFile extends VFSNodeMetadata {
  isDir: false;
  content: string;
  lines: string[];
}

export interface VirtualDirectory extends VFSNodeMetadata {
  isDir: true;
  children: Map<string, VFSNode>;
}

export type VFSNode = VirtualFile | VirtualDirectory;

export interface LsEntry {
  path: string;
  name: string;
  isDir: boolean;
  size: number;
  lineCount: number;
}

export interface LsResult {
  currentPath: string;
  entries: LsEntry[];
  totalFiles: number;
  totalDirectories: number;
  totalSize: number;
}

export interface GrepMatch {
  file: string;
  line: number;
  content: string;
  matchSnippet: string;
}

export interface GrepResult {
  pattern: string;
  matches: GrepMatch[];
  totalMatches: number;
  filesMatched: number;
}

export interface CatResult {
  file: string;
  totalLines: number;
  startLine: number;
  endLine: number;
  content: string;
  numberedLines: Array<{ line: number; text: string }>;
}

export interface StatResult {
  exists: boolean;
  path: string;
  isDir?: boolean;
  size?: number;
  lineCount?: number;
  sha256?: string;
}

// Vector & Chunking Types
export interface VectorChunk {
  id: string;
  filePath: string;
  startLine: number;
  endLine: number;
  content: string;
  heading?: string;
  embedding?: number[];
}

export interface SearchResult {
  chunk: VectorChunk;
  score: number;
}

export interface EmbeddingProvider {
  name: string;
  embedText(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}

// Verification Harness Types
export interface Citation {
  raw: string;
  filePath: string;
  startLine: number;
  endLine: number;
  snippet?: string;
  /** False for citations like [policy.md] that name a file but no lines. */
  hasLineRange?: boolean;
  /** Character offset of aw in the verified text. */
  index?: number;
}

export type VerificationState = 'verified' | 'auto_corrected' | 'hallucinated' | 'file_not_found';

export interface CitationVerification {
  citation: Citation;
  state: VerificationState;
  originalLines: { start: number; end: number };
  correctedLines?: { start: number; end: number };
  /** Set when the supporting lines were found in a different file than the one cited. */
  correctedFilePath?: string;
  /** Share (0-1) of the claim's content terms found in the verified lines. */
  support?: number;
  /** The sentence the citation was checked against. */
  claim?: string;
  actualContent?: string;
  reason?: string;
  confidence: number;
}

export interface VerificationReport {
  originalText: string;
  badgedText: string;
  citations: CitationVerification[];
  totalCitations: number;
  verifiedCount: number;
  autoCorrectedCount: number;
  hallucinatedCount: number;
  score: number; // 0 to 100%
  allVerified: boolean;
}

export interface VerificationOptions {
  /**
   * Minimum share (0-1) of a claim's content terms that must appear in the cited lines.
   * Lower accepts looser paraphrases; higher catches more unsupported claims. Default 0.34.
   */
  minSupport?: number;
  /** Lines around the cited range that also count as support (citations are often off by a line or two). Default 2. */
  tolerance?: number;
  /** Search the cited file for better-supporting lines when the cited ones don't support the claim. Default true. */
  autoCorrect?: boolean;
  /** Also search other files when the cited file doesn't support the claim. Default true. */
  searchOtherFiles?: boolean;
}

export interface KeywordSearchOptions {
  /** Only search under this path. */
  path?: string;
  /** Maximum hits returned. Default 5. */
  maxResults?: number;
  /** Lines of context on each side of a matching line. Default 2. */
  contextLines?: number;
  /** Lines longer than this are cut in the returned text. Default 400. */
  maxLineChars?: number;
}

export interface KeywordHit {
  file: string;
  /** The best matching line. */
  line: number;
  startLine: number;
  endLine: number;
  /** Lines startLine..endLine joined by "\n". */
  content: string;
  numberedLines: Array<{ line: number; text: string }>;
  score: number;
  matchedTerms: string[];
}
