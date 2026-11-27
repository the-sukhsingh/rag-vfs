import type {
  ApiKeyRecord,
  ChunkRecord,
  CreditTransactionRecord,
  DocumentRecord,
  GroupRecord,
  GroupSettings,
  IKnowledgeStoreAdapter,
  KeyValidationResult,
  QueryLogRecord,
} from './adapter';
import { generateApiKey, hashSecretKey } from '../auth/key-generator';
import { isOriginAllowed } from '../auth/origin-guard';
import { convexErrorMessage, getConvexClient, serverSecret } from '../convex/server-client';
import { api } from '../../../convex/_generated/api';

const DEMO_EMAIL = 'demo@docket.ai';
const DEMO_PASSWORD = 'docket2026';
const DEMO_USER = { id: 'default-user', name: 'Alex Vance', email: DEMO_EMAIL, role: 'admin' };
const DEMO_SESSION_TOKEN = 'dkt_sess_demo_alex_vance_2026';
// Published in docs and snippets, so they're seeded with these exact values.
const DEMO_PUBLISHABLE_KEY = 'pk_live_acme_demo_1082';
const DEMO_SECRET_KEY = 'sk_live_acme_demo_9921';

/** A Convex validation/ownership error with a message that is safe to show the user. */
export class StoreError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

/** Re-throws ConvexErrors as StoreError so routes can answer 4xx with the real message. */
async function call<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const message = convexErrorMessage(err);
    if (message === 'Unauthorized') {
      // Not the user's fault: the app server's secret doesn't match the deployment's.
      throw new StoreError(
        'Server misconfigured: CONVEX_SERVER_SECRET does not match APP_SERVER_SECRET on the Convex deployment. Restart the dev server after changing .env.local.',
        500
      );
    }
    if (message) throw new StoreError(message, 400);
    // Convex validation errors echo the call's arguments, including the server
    // secret; strip it before this reaches any log.
    if (err instanceof Error) {
      throw new Error(err.message.replace(/secret: "[^"]*"/g, 'secret: "[redacted]"'));
    }
    throw err;
  }
}

const maskKey = (raw: string) => `${raw.slice(0, 12)}...${raw.slice(-4)}`;

/**
 * Successful key validations (including the group settings) are reused so each chat message
 * doesn't pay an extra Convex round trip. Up to VALIDATION_FRESH_MS old they are used as is;
 * up to VALIDATION_STALE_MAX_MS they are still used, while a background re-check refreshes
 * them. Trade-off: a revoked key, or edited group settings, take effect on the request after
 * the re-check, at most VALIDATION_FRESH_MS plus one request for a key in steady use.
 */
const VALIDATION_FRESH_MS = 30_000;
const VALIDATION_STALE_MAX_MS = 10 * 60_000;
const VALIDATION_CACHE_MAX = 1_000;
const validationCache = new Map<
  string,
  { result: KeyValidationResult; fetchedAt: number; refreshing?: Promise<void> }
>();

/** Exactly the editable group fields; Convex rejects unknown fields (e.g. id, createdAt). */
function pickSettings(s: GroupSettings): GroupSettings {
  return {
    name: s.name,
    slug: s.slug,
    description: s.description,
    botName: s.botName,
    welcomeMessage: s.welcomeMessage,
    systemPrompt: s.systemPrompt,
    tone: s.tone,
    rules: s.rules,
    bannedKeywords: s.bannedKeywords,
    verificationThreshold: s.verificationThreshold,
    fallbackMessage: s.fallbackMessage,
    deepSearch: s.deepSearch ?? false,
    accentColor: s.accentColor,
    position: s.position,
    quickPrompts: s.quickPrompts,
    allowedOrigins: s.allowedOrigins,
  };
}

/**
 * Knowledge store backed by Convex. All data (documents, chunks, groups, keys,
 * credits, query logs, accounts) lives in the deployment; this class is a thin
 * typed client that adds the server secret to every call.
 *
 * The only in-memory state is the demo login (demo@docket.ai), whose workspace
 * is seeded into Convex on first use.
 */
export class ConvexKnowledgeStoreAdapter implements IKnowledgeStoreAdapter {
  private demoSeed: Promise<void> | null = null;

  private get db() {
    return getConvexClient();
  }

  private get secret() {
    return serverSecret();
  }

  /** Seeds the demo workspace once per process; retries on the next call if it fails. */
  private ensureDemoData(): Promise<void> {
    if (!this.demoSeed) {
      this.demoSeed = (async () => {
        await this.db.mutation(api.seed.ensureDemo, {
          secret: this.secret,
          publishableKey: {
            hashedSecret: await hashSecretKey(DEMO_PUBLISHABLE_KEY),
            displayKey: maskKey(DEMO_PUBLISHABLE_KEY),
          },
          secretKey: {
            hashedSecret: await hashSecretKey(DEMO_SECRET_KEY),
            displayKey: maskKey(DEMO_SECRET_KEY),
          },
        });
      })().catch((err) => {
        this.demoSeed = null;
        throw err;
      });
    }
    return this.demoSeed;
  }

  // ---------------------------------------------------------------------------
  // Documents
  // ---------------------------------------------------------------------------

  async createDocument(doc: {
    userId: string;
    name: string;
    content: string;
    fileType: string;
    groupId?: string;
  }): Promise<DocumentRecord> {
    return call(() => this.db.mutation(api.documents.create, { secret: this.secret, ...doc }));
  }

  async getDocument(userId: string, documentId: string): Promise<DocumentRecord | null> {
    return call(() => this.db.query(api.documents.get, { secret: this.secret, userId, documentId }));
  }

  async updateDocument(
    userId: string,
    documentId: string,
    patch: { name?: string; tags?: string[] }
  ): Promise<void> {
    await call(() =>
      this.db.mutation(api.documents.update, { secret: this.secret, userId, documentId, ...patch })
    );
  }

  async deleteDocument(userId: string, documentId: string): Promise<void> {
    await call(() => this.db.mutation(api.documents.remove, { secret: this.secret, userId, documentId }));
  }

  async reindexDocument(userId: string, documentId: string): Promise<boolean> {
    const { ok } = await call(() =>
      this.db.action(api.embeddings.reindex, { secret: this.secret, userId, documentId })
    );
    return ok;
  }

  async listDocuments(userId: string): Promise<DocumentRecord[]> {
    if (userId === DEMO_USER.id) await this.ensureDemoData();
    return call(() => this.db.query(api.documents.list, { secret: this.secret, userId }));
  }

  // ---------------------------------------------------------------------------
  // Groups
  // ---------------------------------------------------------------------------

  async createGroup(userId: string, settings: GroupSettings): Promise<GroupRecord> {
    return call(() =>
      this.db.mutation(api.groups.create, { secret: this.secret, userId, ...pickSettings(settings) })
    );
  }

  async updateGroup(userId: string, groupId: string, settings: GroupSettings): Promise<GroupRecord> {
    return call(() =>
      this.db.mutation(api.groups.update, { secret: this.secret, userId, groupId, ...pickSettings(settings) })
    );
  }

  async deleteGroup(userId: string, groupId: string): Promise<void> {
    await call(() => this.db.mutation(api.groups.remove, { secret: this.secret, userId, groupId }));
  }

  async getGroup(groupId: string, userId?: string): Promise<GroupRecord | null> {
    return call(() => this.db.query(api.groups.get, { secret: this.secret, groupId, userId }));
  }

  async getGroupBySlug(slugOrId: string): Promise<GroupRecord | null> {
    await this.ensureDemoData();
    return call(() => this.db.query(api.groups.getBySlugOrId, { secret: this.secret, slugOrId }));
  }

  /** A user with no groups gets a starter group, so the workspace is never empty. */
  async listGroups(userId: string): Promise<GroupRecord[]> {
    if (userId === DEMO_USER.id) await this.ensureDemoData();
    const groups = await call(() => this.db.query(api.groups.list, { secret: this.secret, userId }));
    if (groups.length > 0) return groups;
    return call(() => this.db.mutation(api.groups.ensureDefault, { secret: this.secret, userId }));
  }

  async getGroupDocuments(groupId: string, userId?: string) {
    return call(() => this.db.query(api.groups.listDocuments, { secret: this.secret, groupId, userId }));
  }

  async getGroupDocumentMeta(groupId: string) {
    return call(() => this.db.query(api.groups.listDocumentMeta, { secret: this.secret, groupId }));
  }

  async getDocumentContents(groupId: string, documentIds: string[]) {
    if (documentIds.length === 0) return [];
    return call(() => this.db.query(api.groups.getDocumentContents, { secret: this.secret, groupId, documentIds }));
  }

  async linkDocumentToGroup(userId: string, groupId: string, documentId: string): Promise<void> {
    await call(() =>
      this.db.mutation(api.groups.linkDocument, { secret: this.secret, userId, groupId, documentId })
    );
  }

  async linkDocumentsToGroup(userId: string, groupId: string, documentIds: string[]): Promise<number> {
    const { attached } = await call(() =>
      this.db.mutation(api.groups.linkDocuments, { secret: this.secret, userId, groupId, documentIds })
    );
    return attached;
  }

  async unlinkDocumentFromGroup(userId: string, groupId: string, documentId: string): Promise<void> {
    await call(() =>
      this.db.mutation(api.groups.unlinkDocument, { secret: this.secret, userId, groupId, documentId })
    );
  }

  // ---------------------------------------------------------------------------
  // Retrieval (embedding + vector search run in Convex)
  // ---------------------------------------------------------------------------

  async searchChunksByGroup(params: { groupId: string; query: string; topK: number }): Promise<ChunkRecord[]> {
    return call(() => this.db.action(api.embeddings.searchGroup, { secret: this.secret, ...params }));
  }

  async generateAnswer(prompt: string): Promise<string | null> {
    return call(() => this.db.action(api.embeddings.generateAnswer, { secret: this.secret, prompt }));
  }

  async answerQuery(params: {
    groupId: string;
    userId: string;
    query: string;
    topK: number;
    promptTemplate: string;
    lexicalExcerpts?: Array<{ fileName: string; startLine: number; endLine: number; text: string }>;
    deepSearch?: boolean;
    cachedDocKeys?: string[];
    client?: { keyType: 'publishable' | 'secret'; keyId?: string; ipHash?: string; sessionHash?: string; userHash?: string };
  }) {
    return call(() => this.db.action(api.embeddings.answerQuery, { secret: this.secret, ...params }));
  }

  // ---------------------------------------------------------------------------
  // API keys
  // ---------------------------------------------------------------------------

  async validateApiKey(token: string, origin?: string): Promise<KeyValidationResult> {
    const cacheKey = `${token.trim()}\n${origin ?? ''}`;
    const cached = validationCache.get(cacheKey);
    const age = cached ? Date.now() - cached.fetchedAt : Infinity;
    if (cached && age < VALIDATION_FRESH_MS) return cached.result;
    if (cached && age < VALIDATION_STALE_MAX_MS) {
      // Answer now from the cache and re-check in the background, so a key that was idle
      // for a while doesn't make its next visitor wait for validation.
      if (!cached.refreshing) cached.refreshing = this.refreshValidation(cacheKey, token, origin);
      return cached.result;
    }
    const result = await this.validateApiKeyUncached(token, origin);
    this.cacheValidation(cacheKey, result);
    return result;
  }

  private cacheValidation(cacheKey: string, result: KeyValidationResult) {
    // Only successes are cached, so a fixed key or origin works on the next try.
    if (!result.valid) {
      validationCache.delete(cacheKey);
      return;
    }
    if (validationCache.size >= VALIDATION_CACHE_MAX) validationCache.clear();
    validationCache.set(cacheKey, { result, fetchedAt: Date.now() });
  }

  private async refreshValidation(cacheKey: string, token: string, origin?: string): Promise<void> {
    try {
      this.cacheValidation(cacheKey, await this.validateApiKeyUncached(token, origin));
    } catch {
      // Convex unreachable: keep serving the last good result until it is too old.
      const entry = validationCache.get(cacheKey);
      if (entry) entry.refreshing = undefined;
    }
  }

  private async validateApiKeyUncached(token: string, origin?: string): Promise<KeyValidationResult> {
    const cleanToken = token.trim();
    if (!cleanToken) return { valid: false, error: 'Invalid API key or workspace token' };
    await this.ensureDemoData();

    const match = await call(async () =>
      this.db.query(api.apiKeys.resolve, {
        secret: this.secret,
        hashedSecret: await hashSecretKey(cleanToken),
        slugOrId: cleanToken,
      })
    );

    if (!match) return { valid: false, error: 'Invalid API key or workspace token' };
    if (!match.key) {
      // Workspace slug or group ID: lets the embed widget and the in-app test
      // console query a group without a key (pre-existing behaviour).
      const group = match.group;
      return { valid: true, groupId: group.id, userId: group.userId, keyType: 'publishable', group };
    }

    const { key, group } = match;
    if (!key.isActive) return { valid: false, error: 'API key is deactivated' };
    if (!group) return { valid: false, error: 'Knowledge group not found' };

    const allowedOrigins = key.allowedOrigins ?? group.allowedOrigins;
    if (key.keyType === 'publishable' && !isOriginAllowed(allowedOrigins, origin)) {
      return {
        valid: false,
        error: `Origin "${origin || 'unknown'}" is not authorized for this widget key.`,
      };
    }

    // Usage stats are best-effort; never fail a query because of them.
    this.db.mutation(api.apiKeys.markUsed, { secret: this.secret, keyId: key.id }).catch(() => {});

    return {
      valid: true,
      keyId: key.id,
      groupId: group.id,
      userId: key.userId,
      keyType: key.keyType,
      overrideSystemPrompt: key.overrideSystemPrompt ?? undefined,
      additionalRules: key.additionalRules ?? undefined,
      allowedOrigins,
      group,
    };
  }

  async getIdentityKeys(groupId: string): Promise<string[]> {
    return call(() => this.db.query(api.apiKeys.identityKeys, { secret: this.secret, groupId }));
  }

  async listApiKeys(userId: string, groupId?: string): Promise<ApiKeyRecord[]> {
    return call(() => this.db.query(api.apiKeys.list, { secret: this.secret, userId, groupId }));
  }

  async createApiKey(
    userId: string,
    params: { groupId: string; name: string; keyType: 'publishable' | 'secret'; allowedOrigins?: string[] }
  ): Promise<{ key: ApiKeyRecord; rawKey: string }> {
    const generated = await generateApiKey(params.keyType);
    const key = await call(() =>
      this.db.mutation(api.apiKeys.create, {
        secret: this.secret,
        userId,
        groupId: params.groupId,
        name: params.name,
        keyType: params.keyType,
        keyPrefix: generated.keyPrefix,
        hashedSecret: generated.hashedSecret,
        displayKey: maskKey(generated.rawKey),
        allowedOrigins: params.allowedOrigins,
      })
    );
    return { key, rawKey: generated.rawKey };
  }

  async deleteApiKey(userId: string, keyId: string): Promise<boolean> {
    return call(() => this.db.mutation(api.apiKeys.remove, { secret: this.secret, userId, keyId }));
  }

  // ---------------------------------------------------------------------------
  // Credits
  // ---------------------------------------------------------------------------

  async getUserBalanceUSD(userId: string): Promise<number> {
    return call(() => this.db.query(api.credits.getBalance, { secret: this.secret, userId }));
  }

  async deductQueryCredits(params: {
    userId: string;
    groupId: string;
    costUSD: number;
    querySnippet: string;
  }): Promise<{ success: boolean; balanceUSD: number; error?: string }> {
    return call(() =>
      this.db.mutation(api.credits.deduct, {
        secret: this.secret,
        userId: params.userId,
        groupId: params.groupId,
        costUSD: params.costUSD,
        description: `Query: ${params.querySnippet}`,
      })
    );
  }

  async topUpCredits(
    userId: string,
    amountUSD: number,
    options?: { referenceId?: string; description?: string }
  ): Promise<number> {
    const { balanceUSD } = await call(() =>
      this.db.mutation(api.credits.topUp, {
        secret: this.secret,
        userId,
        amountUSD,
        referenceId: options?.referenceId,
        description: options?.description,
      })
    );
    return balanceUSD;
  }

  async listCreditTransactions(userId: string, limit = 100): Promise<CreditTransactionRecord[]> {
    return call(() => this.db.query(api.credits.listTransactions, { secret: this.secret, userId, limit }));
  }

  // ---------------------------------------------------------------------------
  // Telemetry
  // ---------------------------------------------------------------------------

  async recordQueryLog(log: Parameters<IKnowledgeStoreAdapter['recordQueryLog']>[0]): Promise<void> {
    await call(() => this.db.mutation(api.queryLogs.log, { secret: this.secret, ...log }));
  }

  async listQueryLogs(userId: string, options: { groupId?: string; limit?: number } = {}): Promise<QueryLogRecord[]> {
    return call(() => this.db.query(api.queryLogs.list, { secret: this.secret, userId, ...options }));
  }

  async deleteQueryLog(userId: string, logId: string): Promise<boolean> {
    return call(() => this.db.mutation(api.queryLogs.remove, { secret: this.secret, userId, logId }));
  }

  // ---------------------------------------------------------------------------
  // Users & sessions (convex/auth.ts). The demo account is the one exception.
  // ---------------------------------------------------------------------------

  async createUser(params: { name: string; email: string; password: string }): Promise<{ user: any; token: string }> {
    const cleanEmail = params.email.trim().toLowerCase();
    if (cleanEmail === DEMO_EMAIL) {
      throw new Error('An account with this email address already exists.');
    }
    try {
      const result = await this.db.action(api.auth.signUp, {
        name: params.name,
        email: cleanEmail,
        password: params.password,
      });
      return { user: result.user, token: result.token };
    } catch (err) {
      throw new Error(convexErrorMessage(err) ?? 'Could not create the account. Please try again.');
    }
  }

  async verifyUserLogin(params: { email: string; password: string }): Promise<{ user: any; token: string } | null> {
    const cleanEmail = params.email.trim().toLowerCase();
    if (cleanEmail === DEMO_EMAIL) {
      return params.password === DEMO_PASSWORD ? { user: DEMO_USER, token: DEMO_SESSION_TOKEN } : null;
    }
    try {
      const result = await this.db.action(api.auth.signIn, { email: cleanEmail, password: params.password });
      return { user: result.user, token: result.token };
    } catch (err) {
      // Wrong email/password comes back as a ConvexError; anything else is an outage.
      if (convexErrorMessage(err)) return null;
      throw new Error('Sign-in is temporarily unavailable. Please try again.');
    }
  }

  async getUserByToken(token: string): Promise<any | null> {
    if (token === DEMO_SESSION_TOKEN) return DEMO_USER;
    // Throws on network/Convex errors so callers can tell "invalid" from "unavailable".
    return await this.db.action(api.auth.validateSession, { token });
  }

  async logout(token: string): Promise<boolean> {
    // The demo session is shared and fixed; signing out only clears the client.
    if (token === DEMO_SESSION_TOKEN) return true;
    await this.db.action(api.auth.signOut, { token });
    return true;
  }
}

export const knowledgeStore = new ConvexKnowledgeStoreAdapter();

