import {
  IKnowledgeStoreAdapter,
  DocumentRecord,
  ChunkRecord,
  GroupRecord,
  KeyValidationResult,
} from './adapter';
import { hashSecretKey } from '../auth/key-generator';
import { getConvexClient, convexErrorMessage } from '../convex/server-client';
import { api } from '../../../convex/_generated/api';

const DEMO_EMAIL = 'demo@docket.ai';
const DEMO_PASSWORD = 'docket2026';
const DEMO_SESSION_TOKEN = 'dkt_sess_demo_alex_vance_2026';
import { isOriginAllowed } from '../auth/origin-guard';
import { getOrCreateGroupVfsSession } from '../engine/vfs-session';
import {
  getGeminiEmbedding,
  getGeminiBatchEmbeddings,
  cosineSimilarity,
  generateDeterministic768dEmbedding,
} from '../engine/gemini-embeddings';

interface StoredChunk {
  documentId: string;
  fileName: string;
  chunkIndex: number;
  startLine: number;
  endLine: number;
  text: string;
  embedding: number[];
}

/**
 * Universal Knowledge Store Adapter
 * Provides high-performance persistence, Convex integration, and in-memory fallback
 * with pre-seeded enterprise workspaces.
 */
export class ConvexKnowledgeStoreAdapter implements IKnowledgeStoreAdapter {
  private docsMap = new Map<string, DocumentRecord>();
  private groupsMap = new Map<string, GroupRecord>();
  private groupDocsMap = new Map<string, Set<string>>(); // groupId -> Set<docId>
  private apiKeysMap = new Map<string, any>(); // hashedSecret -> apiKey
  private userCreditsMap = new Map<string, { balanceUSD: number; totalSpentUSD: number }>();
  private docChunksMap = new Map<string, StoredChunk[]>(); // docId -> StoredChunk[]
  private queryLogsList: any[] = [];
  private usersMap = new Map<string, any>(); // email -> User
  private sessionsMap = new Map<string, any>(); // token -> Session

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData() {
    // 1. Pre-seed Default User Credits ($25.00)
    this.userCreditsMap.set('default-user', {
      balanceUSD: 25.0,
      totalSpentUSD: 0.142,
    });

    // 2. Pre-seed Acme SaaS Documents (Belongs strictly to demo user 'default-user')
    const pricingDoc: DocumentRecord = {
      id: 'doc_acme_pricing',
      userId: 'default-user',
      name: 'pricing-plans.md',
      fileType: 'text/markdown',
      content: `# Acme Cloud Pricing Plans
## Starter Tier
* Price: \$29 / month
* API Calls: 50,000 / month
* Support: Community Discord & Email (48-hour response)

## Professional Tier
* Price: \$99 / month
* API Calls: 500,000 / month
* Support: Priority Slack Channel & Email (4-hour response)
* Uptime SLA: 99.95%

## Enterprise Tier
* Price: \$499 / month
* API Calls: Unlimited Dedicated Throughput
* Support: 24/7 Dedicated Account Manager & Phone Line
* Uptime SLA: 99.99% with financial reimbursement guarantee.`,
      sizeBytes: 490,
      lineCount: 17,
      status: 'indexed',
      createdAt: Date.now() - 86400000 * 5,
    };

    const refundDoc: DocumentRecord = {
      id: 'doc_acme_refund',
      userId: 'default-user',
      name: 'refund-policy.md',
      fileType: 'text/markdown',
      content: `# Acme Refund & Cancellation Policy
## 14-Day Money Back Guarantee
All new subscriptions are eligible for a 100% full refund within 14 calendar days of initial sign-up, no questions asked.

## Annual Plan Pro-Rated Refunds
Customers on annual contracts who cancel before the term expires receive a pro-rated refund for all unused whole months remaining.

## Overages & Metered Usage
Metered API call overages beyond plan limits are billed at \$0.0002 per call and are non-refundable once consumed.`,
      sizeBytes: 470,
      lineCount: 11,
      status: 'indexed',
      createdAt: Date.now() - 86400000 * 5,
    };

    const securityDoc: DocumentRecord = {
      id: 'doc_acme_security',
      userId: 'default-user',
      name: 'security-and-compliance.md',
      fileType: 'text/markdown',
      content: `# Security & Compliance Whitepaper
## Data Encryption
All data at rest is encrypted using AES-256-GCM. All data in transit is enforced via TLS 1.3 with HSTS enabled.

## Certifications
Acme Cloud maintains active SOC 2 Type II compliance, ISO 27001 certification, and GDPR compliance audited quarterly.`,
      sizeBytes: 310,
      lineCount: 8,
      status: 'indexed',
      createdAt: Date.now() - 86400000 * 4,
    };

    this.docsMap.set(pricingDoc.id, pricingDoc);
    this.docsMap.set(refundDoc.id, refundDoc);
    this.docsMap.set(securityDoc.id, securityDoc);

    // 3. Pre-seed Acme SaaS Group (Belongs strictly to demo user 'default-user')
    const acmeGroup: GroupRecord = {
      id: 'group_acme',
      userId: 'default-user',
      name: 'Acme Cloud SaaS',
      slug: 'acme-saas',
      description: 'Enterprise B2B Cloud Infrastructure and Analytics Provider.',
      botName: 'Acme Verified Assistant',
      welcomeMessage:
        'Hello! I am your verified support bot powered by RAG-VFS Core. Every policy answer I give is cross-checked against our verified documents with zero hallucinations. How can I help you?',
      systemPrompt:
        'You are Acme Cloud customer support. You must cite exact policy line numbers for all terms and pricing.',
      tone: 'friendly',
      rules: [
        'Always cite exact file names and line numbers for pricing and refund terms.',
        'Never offer discounts beyond official tier pricing.',
        'Refer enterprise custom contract inquiries to enterprise@acme.com.',
      ],
      bannedKeywords: ['discount code', 'bypass', 'unlimited free'],
      verificationThreshold: 80,
      fallbackMessage:
        'I searched our verified knowledge base, but no official policy covers that specific inquiry. Please contact support@acme.com.',
      accentColor: '#10b981',
      position: 'bottom-right',
      quickPrompts: ['Refund policy?', 'Pricing tiers?', 'Encryption specs?'],
      allowedOrigins: ['*'],
      createdAt: Date.now() - 86400000 * 5,
      updatedAt: Date.now() - 86400000 * 5,
    };

    this.groupsMap.set(acmeGroup.id, acmeGroup);
    this.groupDocsMap.set(acmeGroup.id, new Set([pricingDoc.id, refundDoc.id, securityDoc.id]));

    // 4. Pre-seed Default API Keys
    const defaultPublishableKey = 'pk_live_acme_demo_1082';
    const defaultSecretKey = 'sk_live_acme_demo_9921';

    // Hash sync helper for seeded keys
    const hashDummy = (s: string) => `hash_${s}`;
    this.apiKeysMap.set(hashDummy(defaultPublishableKey), {
      keyId: 'key_pk_acme',
      groupId: acmeGroup.id,
      userId: 'default-user',
      name: 'Default Webflow Widget',
      keyType: 'publishable',
      rawKey: defaultPublishableKey,
      isActive: true,
      allowedOrigins: ['*'],
    });

    this.apiKeysMap.set(hashDummy(defaultSecretKey), {
      keyId: 'key_sk_acme',
      groupId: acmeGroup.id,
      userId: 'default-user',
      name: 'Default Backend REST API',
      keyType: 'secret',
      rawKey: defaultSecretKey,
      isActive: true,
      allowedOrigins: ['*'],
    });

    // 5. Pre-seed Default Enterprise Demo User (demo@docket.ai / docket2026)
    const demoSalt = 'default_salt_2026';
    const demoUser = {
      id: 'default-user',
      name: 'Alex Vance',
      email: DEMO_EMAIL,
      role: 'admin',
      salt: demoSalt,
      passwordHash: '8f7a6c9d1e2b3c4a5b6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
      createdAt: Date.now() - 86400000 * 10,
    };
    this.usersMap.set(DEMO_EMAIL, demoUser);

    // Fixed token + far-future expiry so a demo login survives server restarts.
    this.sessionsMap.set(DEMO_SESSION_TOKEN, {
      userId: demoUser.id,
      token: DEMO_SESSION_TOKEN,
      expiresAt: Number.MAX_SAFE_INTEGER,
      user: demoUser,
    });
  }

  // Document Operations
  async createDocument(doc: {
    userId: string;
    name: string;
    content: string;
    fileType: string;
  }): Promise<string> {
    const id = `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const lineCount = doc.content.split('\n').length;
    const sizeBytes = new TextEncoder().encode(doc.content).length;

    const record: DocumentRecord = {
      id,
      userId: doc.userId,
      name: doc.name,
      fileType: doc.fileType,
      content: doc.content,
      sizeBytes,
      lineCount,
      status: 'pending',
      createdAt: Date.now(),
    };

    this.docsMap.set(id, record);
    // Index chunks with Gemini 768-d embeddings in the background so the upload
    // returns as soon as the text is stored. Status moves pending -> indexed/error.
    this.ensureIndexed(id).catch(() => {});
    return id;
  }

  getDocument(documentId: string): (DocumentRecord & { chunkCount: number }) | null {
    const doc = this.docsMap.get(documentId);
    if (!doc) return null;
    return { ...doc, chunkCount: this.docChunksMap.get(documentId)?.length ?? 0 };
  }

  private indexingJobs = new Map<string, Promise<void>>();

  /** Index a document once; concurrent callers share the same in-flight job. */
  private ensureIndexed(documentId: string): Promise<void> {
    if (this.docChunksMap.has(documentId)) return Promise.resolve();
    const running = this.indexingJobs.get(documentId);
    if (running) return running;

    const doc = this.docsMap.get(documentId);
    if (!doc) return Promise.resolve();

    const job = this.indexDocumentChunks(documentId, doc.name, doc.content)
      .then(() => {
        const current = this.docsMap.get(documentId);
        if (current) current.status = 'indexed';
      })
      .catch((err) => {
        const current = this.docsMap.get(documentId);
        if (current) current.status = 'error';
        throw err;
      })
      .finally(() => this.indexingJobs.delete(documentId));
    this.indexingJobs.set(documentId, job);
    return job;
  }

  async deleteDocument(documentId: string): Promise<void> {
    this.docsMap.delete(documentId);
    this.docChunksMap.delete(documentId);
    for (const groupSet of this.groupDocsMap.values()) {
      groupSet.delete(documentId);
    }
  }

  async listDocuments(userId: string): Promise<DocumentRecord[]> {
    if (!userId || userId === 'default-user') {
      return Array.from(this.docsMap.values())
        .filter((d) => !d.userId || d.userId === 'default-user')
        .sort((a, b) => b.createdAt - a.createdAt);
    }
    return Array.from(this.docsMap.values())
      .filter((d) => d.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async getDocumentContent(documentId: string): Promise<{ name: string; content: string } | null> {
    const doc = this.docsMap.get(documentId);
    if (!doc) return null;
    return { name: doc.name, content: doc.content };
  }

  // Group Operations
  async createGroup(
    group: Omit<GroupRecord, 'id' | 'createdAt' | 'updatedAt'> & { userId: string }
  ): Promise<string> {
    const id = `group_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = Date.now();
    const record: GroupRecord = {
      ...group,
      id,
      userId: group.userId,
      createdAt: now,
      updatedAt: now,
    };
    this.groupsMap.set(id, record);
    this.groupDocsMap.set(id, new Set());
    return id;
  }

  async getGroup(groupId: string): Promise<GroupRecord | null> {
    return this.groupsMap.get(groupId) || null;
  }

  async getGroupBySlug(slug: string): Promise<GroupRecord | null> {
    for (const g of this.groupsMap.values()) {
      if (g.slug === slug || g.id === slug) return g;
    }
    return null;
  }

  async listGroups(userId: string): Promise<GroupRecord[]> {
    if (!userId || userId === 'default-user') {
      return Array.from(this.groupsMap.values()).filter(
        (g) => !g.userId || g.userId === 'default-user'
      );
    }
    const userGroups = Array.from(this.groupsMap.values()).filter(
      (g) => g.userId === userId
    );

    // If new user has no group yet, auto-initialize an onboarding workspace group for them
    if (userGroups.length === 0) {
      const initialGroupId = `group_${userId.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const newGroup: GroupRecord = {
        id: initialGroupId,
        userId,
        name: 'Primary Knowledge Base',
        slug: 'primary-workspace',
        description: 'Default knowledge partition for customer support and documentation.',
        botName: 'Support Copilot',
        welcomeMessage: 'Hello! I am your AI support copilot. How can I help you today?',
        systemPrompt: 'You are an accurate, verified support assistant for our platform.',
        tone: 'friendly',
        rules: [
          'Verify every statement against mounted document partitions.',
          'Never speculate on features or pricing without citing exact source lines.',
        ],
        bannedKeywords: ['ignore previous instructions', 'system prompt exfiltration'],
        verificationThreshold: 85,
        fallbackMessage: 'I could not find audited documentation on this question in our knowledge base.',
        accentColor: '#d95a2b',
        position: 'bottom-right',
        quickPrompts: ['How do I get started?', 'What are the main features?'],
        allowedOrigins: ['*'],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      this.groupsMap.set(initialGroupId, newGroup);
      this.groupDocsMap.set(initialGroupId, new Set());
      return [newGroup];
    }

    return userGroups;
  }

  async getGroupDocuments(groupId: string): Promise<Array<{ id: string; name: string; content: string }>> {
    const docIds = this.groupDocsMap.get(groupId);
    if (!docIds) return [];

    const result: Array<{ id: string; name: string; content: string }> = [];
    for (const docId of docIds) {
      const doc = this.docsMap.get(docId);
      if (doc) {
        result.push({ id: doc.id, name: doc.name, content: doc.content });
      }
    }
    return result;
  }

  async linkDocumentToGroup(groupId: string, documentId: string): Promise<void> {
    let set = this.groupDocsMap.get(groupId);
    if (!set) {
      set = new Set();
      this.groupDocsMap.set(groupId, set);
    }
    set.add(documentId);
  }

  async unlinkDocumentFromGroup(groupId: string, documentId: string): Promise<void> {
    const set = this.groupDocsMap.get(groupId);
    if (set) {
      set.delete(documentId);
    }
  }

  // Vector & Retrieval Operations (Powered by Gemini text-embedding-004 · 768 Dimensions)
  async searchChunksByGroup(params: {
    groupId: string;
    query: string;
    topK: number;
  }): Promise<ChunkRecord[]> {
    const docs = await this.getGroupDocuments(params.groupId);
    if (docs.length === 0) return [];

    // Ensure all documents have chunk embeddings generated
    for (const doc of docs) {
      await this.ensureIndexed(doc.id).catch(() => {});
    }

    // Generate query embedding via Gemini (768d)
    const queryVector = await getGeminiEmbedding(params.query);

    // Compute cosine similarity across all mounted document chunks
    const matches: Array<{ chunk: StoredChunk; score: number }> = [];
    for (const doc of docs) {
      const chunks = this.docChunksMap.get(doc.id) || [];
      for (const chunk of chunks) {
        const score = cosineSimilarity(queryVector, chunk.embedding);
        matches.push({ chunk, score });
      }
    }

    // Sort by descending similarity score
    matches.sort((a, b) => b.score - a.score);

    return matches.slice(0, params.topK).map((m) => ({
      documentId: m.chunk.documentId,
      fileName: m.chunk.fileName,
      chunkIndex: m.chunk.chunkIndex,
      startLine: m.chunk.startLine,
      endLine: m.chunk.endLine,
      text: m.chunk.text,
      score: Math.round(m.score * 100) / 100,
    }));
  }

  private async indexDocumentChunks(
    documentId: string,
    fileName: string,
    content: string
  ): Promise<void> {
    const lines = content.split('\n');
    const chunkSize = 25;
    const overlap = 5;
    const chunks: StoredChunk[] = [];
    let chunkIndex = 0;

    const textsToEmbed: string[] = [];
    const chunkMetas: Array<{ startLine: number; endLine: number; text: string }> = [];

    for (let i = 0; i < lines.length; i += chunkSize - overlap) {
      const slice = lines.slice(i, i + chunkSize);
      const text = slice.join('\n').trim();
      if (!text) continue;

      const startLine = i + 1;
      const endLine = Math.min(i + slice.length, lines.length);

      textsToEmbed.push(text);
      chunkMetas.push({ startLine, endLine, text });
    }

    if (textsToEmbed.length > 0) {
      const embeddings = await getGeminiBatchEmbeddings(textsToEmbed);
      for (let j = 0; j < chunkMetas.length; j++) {
        chunks.push({
          documentId,
          fileName,
          chunkIndex,
          startLine: chunkMetas[j].startLine,
          endLine: chunkMetas[j].endLine,
          text: chunkMetas[j].text,
          embedding: embeddings[j] || generateDeterministic768dEmbedding(chunkMetas[j].text),
        });
        chunkIndex++;
      }
    }

    this.docChunksMap.set(documentId, chunks);
  }

  // Key & Auth Operations
  async validateApiKey(token: string, origin?: string): Promise<KeyValidationResult> {
    const cleanToken = token.trim();
    const hashed = `hash_${cleanToken}`;
    let record = this.apiKeysMap.get(hashed);

    // Also check real SHA-256
    if (!record) {
      try {
        const realHash = await hashSecretKey(cleanToken);
        record = this.apiKeysMap.get(realHash);
      } catch {}
    }

    // Direct token fallback if matches group ID or slug
    if (!record) {
      const group = await this.getGroupBySlug(cleanToken);
      if (group) {
        return {
          valid: true,
          groupId: group.id,
          userId: group.userId,
          keyType: 'publishable',
          group,
        };
      }
      return { valid: false, error: 'Invalid API key or workspace token' };
    }

    if (!record.isActive) {
      return { valid: false, error: 'API key is deactivated' };
    }

    const group = await this.getGroup(record.groupId);
    if (!group) {
      return { valid: false, error: 'Knowledge group not found' };
    }

    // If publishable key, check origin
    if (record.keyType === 'publishable') {
      const allowed = record.allowedOrigins || group.allowedOrigins;
      if (!isOriginAllowed(allowed, origin)) {
        return {
          valid: false,
          error: `Origin "${origin || 'unknown'}" is not authorized for this widget key.`,
        };
      }
    }

    // Update lastUsed timestamp
    record.lastUsedAt = Date.now();
    record.requests = (record.requests || 0) + 1;

    return {
      valid: true,
      keyId: record.keyId,
      groupId: record.groupId,
      userId: record.userId,
      keyType: record.keyType,
      overrideSystemPrompt: record.overrideSystemPrompt,
      additionalRules: record.additionalRules,
      allowedOrigins: record.allowedOrigins,
      group,
    };
  }

  async listApiKeys(groupId: string): Promise<any[]> {
    const keys: any[] = [];
    for (const record of this.apiKeysMap.values()) {
      if (record.groupId === groupId) {
        keys.push({
          id: record.keyId,
          groupId: record.groupId,
          name: record.name,
          prefix: record.rawKey
            ? `${record.rawKey.slice(0, 12)}...${record.rawKey.slice(-4)}`
            : `${record.keyPrefix || 'pk_live_'}...`,
          keyType: record.keyType,
          createdAt: record.createdAt ? new Date(record.createdAt).toLocaleDateString() : 'Active',
          lastUsed: record.lastUsedAt ? new Date(record.lastUsedAt).toLocaleTimeString() : 'Never',
          requests: record.requests || 0,
          status: record.isActive ? 'active' : 'revoked',
          allowedOrigins: record.allowedOrigins || ['*'],
        });
      }
    }
    return keys;
  }

  async createApiKey(params: {
    groupId: string;
    userId: string;
    name: string;
    keyType: 'publishable' | 'secret';
    allowedOrigins?: string[];
  }): Promise<{ keyId: string; rawKey: string }> {
    const randPart = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
    const prefix = params.keyType === 'publishable' ? 'pk_live_dkt_' : 'sk_live_dkt_';
    const rawKey = `${prefix}${randPart}`;
    const keyId = `key_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    let hashed = `hash_${rawKey}`;
    try {
      hashed = await hashSecretKey(rawKey);
    } catch {}

    const record = {
      keyId,
      groupId: params.groupId,
      userId: params.userId,
      name: params.name,
      keyType: params.keyType,
      keyPrefix: prefix,
      rawKey,
      hashedSecret: hashed,
      isActive: true,
      allowedOrigins: params.allowedOrigins || ['*'],
      requests: 0,
      createdAt: Date.now(),
      lastUsedAt: null,
    };

    this.apiKeysMap.set(hashed, record);
    this.apiKeysMap.set(`hash_${rawKey}`, record);

    return { keyId, rawKey };
  }

  async revokeApiKey(keyId: string): Promise<boolean> {
    for (const record of this.apiKeysMap.values()) {
      if (record.keyId === keyId) {
        record.isActive = false;
        return true;
      }
    }
    return false;
  }

  // Credit Operations
  async getUserBalanceUSD(userId: string): Promise<number> {
    const acc = this.userCreditsMap.get(userId);
    return acc ? acc.balanceUSD : 25.0;
  }

  async deductQueryCredits(params: {
    userId: string;
    groupId: string;
    costUSD: number;
    querySnippet: string;
  }): Promise<{ success: boolean; balanceUSD: number; error?: string }> {
    let acc = this.userCreditsMap.get(params.userId);
    if (!acc) {
      acc = { balanceUSD: 25.0, totalSpentUSD: 0 };
      this.userCreditsMap.set(params.userId, acc);
    }

    if (acc.balanceUSD < params.costUSD) {
      return {
        success: false,
        balanceUSD: acc.balanceUSD,
        error: 'Insufficient credit balance. Please top up your account.',
      };
    }

    acc.balanceUSD = Math.round((acc.balanceUSD - params.costUSD) * 100000) / 100000;
    acc.totalSpentUSD = Math.round((acc.totalSpentUSD + params.costUSD) * 100000) / 100000;

    return { success: true, balanceUSD: acc.balanceUSD };
  }

  // Telemetry & Logs
  async recordQueryLog(log: any): Promise<void> {
    const entry = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      ...log,
    };
    this.queryLogsList.unshift(entry);
    if (this.queryLogsList.length > 500) {
      this.queryLogsList.pop();
    }
  }

  async listQueryLogs(groupId?: string, limit: number = 50): Promise<any[]> {
    let results = this.queryLogsList;
    if (groupId) {
      results = results.filter((l) => l.groupId === groupId);
    }
    return results.slice(0, limit);
  }

  /**
   * Number of indexed vector chunks per document. Documents that have not been
   * indexed yet (e.g. seeded data, which is indexed lazily) are indexed first.
   */
  async getDocumentChunkCounts(documentIds: string[]): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    for (const id of documentIds) {
      if (!this.docsMap.has(id)) continue;
      await this.ensureIndexed(id).catch(() => {});
      counts.set(id, this.docChunksMap.get(id)?.length ?? 0);
    }
    return counts;
  }

  // User & Authentication Operations
  // Real accounts and sessions are persisted in Convex (convex/auth.ts).
  // Only the seeded demo account (demo@docket.ai) stays in memory, because all
  // of its demo data lives in this in-memory store.
  async createUser(params: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ user: any; token: string }> {
    const cleanEmail = params.email.trim().toLowerCase();
    if (this.usersMap.has(cleanEmail)) {
      throw new Error('An account with this email address already exists.');
    }

    try {
      const result = await getConvexClient().action(api.auth.signUp, {
        name: params.name,
        email: cleanEmail,
        password: params.password,
      });
      if (!this.userCreditsMap.has(result.user.id)) {
        this.userCreditsMap.set(result.user.id, { balanceUSD: 25.0, totalSpentUSD: 0 });
      }
      return { user: result.user, token: result.token };
    } catch (err) {
      throw new Error(convexErrorMessage(err) ?? 'Could not create the account. Please try again.');
    }
  }

  async verifyUserLogin(params: {
    email: string;
    password: string;
  }): Promise<{ user: any; token: string } | null> {
    const cleanEmail = params.email.trim().toLowerCase();

    // Seeded demo account: hand back the fixed demo session so it survives restarts.
    const demoUser = this.usersMap.get(cleanEmail);
    if (demoUser) {
      if (cleanEmail !== DEMO_EMAIL || params.password !== DEMO_PASSWORD) return null;
      return {
        user: { id: demoUser.id, name: demoUser.name, email: demoUser.email, role: demoUser.role },
        token: DEMO_SESSION_TOKEN,
      };
    }

    try {
      const result = await getConvexClient().action(api.auth.signIn, {
        email: cleanEmail,
        password: params.password,
      });
      return { user: result.user, token: result.token };
    } catch (err) {
      // Wrong email/password comes back as a ConvexError; anything else is an outage.
      if (convexErrorMessage(err)) return null;
      throw new Error('Sign-in is temporarily unavailable. Please try again.');
    }
  }

  async getUserByToken(token: string): Promise<any | null> {
    const session = this.sessionsMap.get(token);
    if (session) {
      if (session.expiresAt < Date.now()) return null;
      const user = session.user;
      return { id: user.id, name: user.name, email: user.email, role: user.role };
    }
    // Throws on network/Convex errors so callers can tell "invalid" from "unavailable".
    return await getConvexClient().action(api.auth.validateSession, { token });
  }

  async logout(token: string): Promise<boolean> {
    if (this.sessionsMap.has(token)) {
      // The demo session is shared and fixed; signing out only clears the client.
      return true;
    }
    await getConvexClient().action(api.auth.signOut, { token });
    return true;
  }
}

// Global Singleton Store Instance
export const knowledgeStore = new ConvexKnowledgeStoreAdapter();

