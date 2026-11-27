import type { Excerpt } from '../../../convex/lib/citations';

export interface DocumentRecord {
  id: string;
  userId: string;
  name: string;
  fileType: string;
  content: string;
  sizeBytes: number;
  lineCount: number;
  status: 'pending' | 'indexed' | 'error';
  tags: string[];
  chunkCount: number;
  errorMessage: string | null;
  /** Groups this document is mounted in. */
  groupIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ChunkRecord {
  documentId: string;
  fileName: string;
  chunkIndex: number;
  startLine: number;
  endLine: number;
  text: string;
  score: number;
}

export interface GroupSettings {
  name: string;
  slug: string;
  description?: string;
  botName: string;
  welcomeMessage: string;
  systemPrompt: string;
  tone: 'professional' | 'friendly' | 'concise' | 'technical';
  rules: string[];
  bannedKeywords: string[];
  verificationThreshold: number;
  fallbackMessage: string;
  /** Deep search: the model may explore the documents with ls, cat, grep and search before answering. */
  deepSearch?: boolean;
  accentColor: string;
  position: 'bottom-right' | 'bottom-left';
  quickPrompts: string[];
  allowedOrigins: string[];
}

/** One command deep search ran, as stored with the query log. */
export interface ToolCallRecord {
  tool: string;
  input: string;
  summary: string;
  ms: number;
}

/** A group's document without its text, as the query pipeline reads it on every question. */
export interface DocumentMeta {
  id: string;
  name: string;
  sizeBytes: number;
  lineCount: number;
  updatedAt: number;
}

export interface GroupRecord extends GroupSettings {
  id: string;
  userId: string;
  createdAt: number;
  updatedAt: number;
}

export interface ApiKeyRecord {
  id: string;
  groupId: string;
  userId: string;
  name: string;
  keyType: 'publishable' | 'secret';
  keyPrefix: string;
  displayKey: string;
  isActive: boolean;
  allowedOrigins: string[] | null;
  overrideSystemPrompt: string | null;
  additionalRules: string[] | null;
  lastUsedAt: number | null;
  requestCount: number;
  createdAt: number;
}

export interface QueryLogRecord {
  id: string;
  groupId: string;
  userId: string;
  apiKeyId: string | null;
  query: string;
  reply: string;
  verified: boolean;
  verificationScore: number;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  costUSD: number;
  citations: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
  region: 'NA' | 'EU' | 'APAC' | 'OTH' | null;
  country: string | null;
  channel: 'web-embed' | 'api-request' | 'sdk-widget' | null;
  deepSearch: boolean;
  toolCalls: ToolCallRecord[];
  timestamp: number;
}

export interface CreditTransactionRecord {
  id: string;
  /** Positive for deposits and bonuses, negative for usage. */
  amountUSD: number;
  resultingBalanceUSD: number;
  type: 'deposit' | 'usage' | 'refund' | 'bonus';
  description: string;
  timestamp: number;
}

export interface KeyValidationResult {
  valid: boolean;
  keyId?: string;
  groupId?: string;
  userId?: string;
  keyType?: 'publishable' | 'secret';
  overrideSystemPrompt?: string;
  additionalRules?: string[];
  allowedOrigins?: string[];
  group?: GroupRecord;
  error?: string;
}

/**
 * Storage contract. Every user-facing operation takes the server-verified
 * userId and only touches that user's data. Methods without a userId are for
 * the public query pipeline, after an API key or workspace has been validated.
 */
export interface IKnowledgeStoreAdapter {
  // Documents
  createDocument(doc: {
    userId: string;
    name: string;
    content: string;
    fileType: string;
    groupId?: string;
  }): Promise<DocumentRecord>;
  getDocument(userId: string, documentId: string): Promise<DocumentRecord | null>;
  updateDocument(userId: string, documentId: string, patch: { name?: string; tags?: string[] }): Promise<void>;
  deleteDocument(userId: string, documentId: string): Promise<void>;
  reindexDocument(userId: string, documentId: string): Promise<boolean>;
  listDocuments(userId: string): Promise<DocumentRecord[]>;

  // Groups
  createGroup(userId: string, settings: GroupSettings): Promise<GroupRecord>;
  updateGroup(userId: string, groupId: string, settings: GroupSettings): Promise<GroupRecord>;
  deleteGroup(userId: string, groupId: string): Promise<void>;
  getGroup(groupId: string, userId?: string): Promise<GroupRecord | null>;
  getGroupBySlug(slugOrId: string): Promise<GroupRecord | null>;
  listGroups(userId: string): Promise<GroupRecord[]>;
  getGroupDocuments(
    groupId: string,
    userId?: string
  ): Promise<Array<{ id: string; name: string; content: string; fileType: string }>>;
  /** The group's documents without their text. */
  getGroupDocumentMeta(groupId: string): Promise<DocumentMeta[]>;
  /** Full text of some of the group's documents (others are ignored), for cache misses. */
  getDocumentContents(
    groupId: string,
    documentIds: string[]
  ): Promise<Array<{ id: string; name: string; content: string; updatedAt: number }>>;
  linkDocumentToGroup(userId: string, groupId: string, documentId: string): Promise<void>;
  /** Atomic: attaches every document or none. Returns how many were newly attached. */
  linkDocumentsToGroup(userId: string, groupId: string, documentIds: string[]): Promise<number>;
  unlinkDocumentFromGroup(userId: string, groupId: string, documentId: string): Promise<void>;

  // Retrieval
  searchChunksByGroup(params: { groupId: string; query: string; topK: number }): Promise<ChunkRecord[]>;

  generateAnswer(prompt: string): Promise<string | null>;

  /**
   * Balance check + retrieval + generation in one backend call. `promptTemplate` contains
   * CONTEXT_PLACEHOLDER (convex/lib/promptPlaceholder.ts) where the excerpts are inserted.
   */
  answerQuery(params: {
    groupId: string;
    userId: string;
    query: string;
    topK: number;
    promptTemplate: string;
    /** Keyword hits from the app's VFS, merged with the vector hits by the backend. */
    lexicalExcerpts?: Excerpt[];
    /** Let the model explore the documents with tools before answering. */
    deepSearch?: boolean;
    /** "id@updatedAt" of documents the app already caches; their text is not sent back. */
    cachedDocKeys?: string[];
    /** Who is asking, so the backend can apply per-key and per-IP rate limits. */
    client?: { keyType: 'publishable' | 'secret'; keyId?: string; ipHash?: string; sessionHash?: string; userHash?: string };
  }): Promise<{
    balanceUSD: number;
    chunks: ChunkRecord[];
    /** The merged, budgeted excerpts the answer was generated from. */
    excerpts: Excerpt[];
    answer: string | null;
    generationError?: string;
    /** The group's documents, without text. Empty when rate limited. */
    documents: Array<{ id: string; name: string; updatedAt: number; status: 'pending' | 'indexed' | 'error' }>;
    /** How many of the group's documents are still being indexed. */
    indexingCount: number;
    /** Text of the documents this answer needs that the app didn't report as cached. */
    contents: Array<{ id: string; name: string; content: string; updatedAt: number }>;
    timings?: { limitsMs?: number; retrievalMs: number; generationMs: number };
    /** Deep search only: the commands it ran, real token usage, and the documents it read. */
    deep?: {
      toolCalls: ToolCallRecord[];
      usage: { inputTokens: number; outputTokens: number };
      touchedFiles: string[];
      vectorSearches: number;
    };
    /** Set when a rate limit refused the request; nothing else was done or charged. */
    rateLimited?: { retryAfterMs: number; scope: 'ip' | 'ip_key' | 'key' | 'daily' | 'session' | 'user'; limit: number; windowMs: number };
  }>;

  // API keys
  validateApiKey(token: string, origin?: string): Promise<KeyValidationResult>;
  /** SHA-256 hashes of a group's active secret keys; the HMAC keys for end-user identity tokens. */
  getIdentityKeys(groupId: string): Promise<string[]>;
  listApiKeys(userId: string, groupId?: string): Promise<ApiKeyRecord[]>;
  createApiKey(
    userId: string,
    params: {
      groupId: string;
      name: string;
      keyType: 'publishable' | 'secret';
      allowedOrigins?: string[];
    }
  ): Promise<{ key: ApiKeyRecord; rawKey: string }>;
  deleteApiKey(userId: string, keyId: string): Promise<boolean>;

  // Credits
  getUserBalanceUSD(userId: string): Promise<number>;
  deductQueryCredits(params: {
    userId: string;
    groupId: string;
    costUSD: number;
    querySnippet: string;
  }): Promise<{ success: boolean; balanceUSD: number; error?: string }>;
  topUpCredits(
    userId: string,
    amountUSD: number,
    options?: { referenceId?: string; description?: string }
  ): Promise<number>;
  listCreditTransactions(userId: string, limit?: number): Promise<CreditTransactionRecord[]>;

  // Telemetry
  recordQueryLog(log: {
    groupId: string;
    userId: string;
    apiKeyId?: string;
    query: string;
    reply: string;
    verified: boolean;
    verificationScore: number;
    latencyMs: number;
    inputTokens: number;
    outputTokens: number;
    costUSD: number;
    citations: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
    region?: 'NA' | 'EU' | 'APAC' | 'OTH';
    country?: string;
    channel?: 'web-embed' | 'api-request' | 'sdk-widget';
    deepSearch?: boolean;
    toolCalls?: ToolCallRecord[];
  }): Promise<void>;
  listQueryLogs(userId: string, options?: { groupId?: string; limit?: number }): Promise<QueryLogRecord[]>;
  deleteQueryLog(userId: string, logId: string): Promise<boolean>;

  // Users & sessions
  createUser(params: { name: string; email: string; password: string }): Promise<{ user: any; token: string }>;
  verifyUserLogin(params: { email: string; password: string }): Promise<{ user: any; token: string } | null>;
  getUserByToken(token: string): Promise<any | null>;
  logout(token: string): Promise<boolean>;
}

