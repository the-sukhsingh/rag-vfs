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
}

export type VerificationState = 'verified' | 'auto_corrected' | 'hallucinated' | 'file_not_found';

export interface CitationVerification {
  citation: Citation;
  state: VerificationState;
  originalLines: { start: number; end: number };
  correctedLines?: { start: number; end: number };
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

