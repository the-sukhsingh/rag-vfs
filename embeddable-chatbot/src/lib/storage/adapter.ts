export interface DocumentRecord {
  id: string;
  userId?: string;
  name: string;
  fileType: string;
  content: string;
  sizeBytes: number;
  lineCount: number;
  status: 'pending' | 'indexed' | 'error';
  createdAt: number;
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

export interface GroupRecord {
  id: string;
  userId?: string;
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
  accentColor: string;
  position: 'bottom-right' | 'bottom-left';
  quickPrompts: string[];
  allowedOrigins: string[];
  createdAt: number;
  updatedAt: number;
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

export interface IKnowledgeStoreAdapter {
  // Document Operations
  createDocument(doc: { userId: string; name: string; content: string; fileType: string }): Promise<string>;
  deleteDocument(documentId: string): Promise<void>;
  listDocuments(userId: string): Promise<DocumentRecord[]>;
  getDocumentContent(documentId: string): Promise<{ name: string; content: string } | null>;

  // Group Operations
  createGroup(group: Omit<GroupRecord, 'id' | 'createdAt' | 'updatedAt'> & { userId: string }): Promise<string>;
  getGroup(groupId: string): Promise<GroupRecord | null>;
  getGroupBySlug(slug: string): Promise<GroupRecord | null>;
  listGroups(userId: string): Promise<GroupRecord[]>;
  getGroupDocuments(groupId: string): Promise<Array<{ id: string; name: string; content: string }>>;
  linkDocumentToGroup(groupId: string, documentId: string): Promise<void>;
  unlinkDocumentFromGroup(groupId: string, documentId: string): Promise<void>;

  // Vector & Retrieval Operations
  searchChunksByGroup(params: { groupId: string; query: string; topK: number }): Promise<ChunkRecord[]>;

  // Key & Auth Operations
  validateApiKey(token: string, origin?: string): Promise<KeyValidationResult>;
  listApiKeys(groupId: string): Promise<any[]>;
  createApiKey(params: {
    groupId: string;
    userId: string;
    name: string;
    keyType: 'publishable' | 'secret';
    allowedOrigins?: string[];
  }): Promise<{ keyId: string; rawKey: string }>;
  revokeApiKey(keyId: string): Promise<boolean>;

  // Credit & Billing Operations
  getUserBalanceUSD(userId: string): Promise<number>;
  deductQueryCredits(params: {
    userId: string;
    groupId: string;
    costUSD: number;
    querySnippet: string;
  }): Promise<{ success: boolean; balanceUSD: number; error?: string }>;

  // Telemetry Operations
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
    channel?: 'web-embed' | 'api-request' | 'sdk-widget';
  }): Promise<void>;
  listQueryLogs(groupId?: string, limit?: number): Promise<any[]>;

  // User & Authentication Operations
  createUser(params: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ user: any; token: string }>;
  verifyUserLogin(params: {
    email: string;
    password: string;
  }): Promise<{ user: any; token: string } | null>;
  getUserByToken(token: string): Promise<any | null>;
  logout(token: string): Promise<boolean>;
}

