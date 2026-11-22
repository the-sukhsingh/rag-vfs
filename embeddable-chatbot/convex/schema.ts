import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // 0. Registered Users & Accounts
  users: defineTable({
    name: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    salt: v.string(),
    role: v.union(v.literal('admin'), v.literal('member')),
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_email', ['email']),

  // 0.1 User Active Authentication Sessions
  sessions: defineTable({
    userId: v.id('users'),
    token: v.string(),
    expiresAt: v.number(),
    createdAt: v.number(),
  })
    .index('by_token', ['token'])
    .index('by_user', ['userId']),

  // 1. User Credit Account ($USD Base)
  userCredits: defineTable({
    userId: v.string(),
    balanceUSD: v.float64(),
    totalSpentUSD: v.float64(),
    totalQueriesAllTime: v.number(),
    autoRechargeEnabled: v.boolean(),
    autoRechargeThresholdUSD: v.optional(v.float64()),
    autoRechargeAmountUSD: v.optional(v.float64()),
    updatedAt: v.number(),
  }).index('by_user', ['userId']),

  // 2. Credit Transactions Ledger
  creditTransactions: defineTable({
    userId: v.string(),
    amountUSD: v.float64(),
    resultingBalanceUSD: v.float64(),
    type: v.union(
      v.literal('deposit'),
      v.literal('usage'),
      v.literal('refund'),
      v.literal('bonus')
    ),
    description: v.string(),
    referenceId: v.optional(v.string()),
    groupId: v.optional(v.id('groups')),
    timestamp: v.number(),
  })
    .index('by_user_timestamp', ['userId', 'timestamp'])
    .index('by_group', ['groupId']),

  // 3. Raw Uploaded Documents
  documents: defineTable({
    userId: v.string(),
    name: v.string(),
    fileType: v.string(),
    content: v.string(),
    sizeBytes: v.number(),
    lineCount: v.number(),
    status: v.union(v.literal('pending'), v.literal('indexed'), v.literal('error')),
    tags: v.optional(v.array(v.string())),
    // Set when indexing finishes; avoids counting chunk rows at read time.
    chunkCount: v.optional(v.number()),
    /** Identifies the current indexing run; a run that finds a different value stops (re-index, delete). */
    indexRun: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_user', ['userId']),

  // 4. Vector Indexed Chunks for Macro Retrieval
  documentChunks: defineTable({
    documentId: v.id('documents'),
    chunkIndex: v.number(),
    text: v.string(),
    startLine: v.number(),
    endLine: v.number(),
    embedding: v.array(v.float64()),
  })
    .index('by_document', ['documentId'])
    // Line-range reads for deep search's cat: the chunks that start in or just before a range.
    .index('by_document_and_start', ['documentId', 'startLine'])
    // Deep search's grep: candidate chunks for the pattern's words, then exact line matching.
    .searchIndex('search_text', { searchField: 'text', filterFields: ['documentId'] })
    .vectorIndex('by_embedding', {
      vectorField: 'embedding',
      dimensions: 768,
      filterFields: ['documentId'],
    }),

  // Query embeddings, reused when the same question is asked again (FAQ and quick-prompt
  // traffic repeats a lot). Keyed on a hash of the model and the normalized query; entries
  // older than a week are removed daily (convex/crons.ts).
  queryEmbeddings: defineTable({
    key: v.string(),
    embedding: v.array(v.float64()),
  }).index('by_key', ['key']),

  // 5. Knowledge Groups (Custom Bot Workspaces)
  groups: defineTable({
    userId: v.string(),
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),

    // Persona & Tone
    botName: v.string(),
    welcomeMessage: v.string(),
    systemPrompt: v.string(),
    tone: v.union(
      v.literal('professional'),
      v.literal('friendly'),
      v.literal('concise'),
      v.literal('technical')
    ),

    // Rules & Guardrails
    rules: v.array(v.string()),
    bannedKeywords: v.array(v.string()),
    verificationThreshold: v.number(),
    fallbackMessage: v.string(),
    /** Deep search: the model may explore the documents with ls, cat, grep and search before answering. */
    deepSearch: v.optional(v.boolean()),

    // Widget UI & Branding
    accentColor: v.string(),
    position: v.union(v.literal('bottom-right'), v.literal('bottom-left')),
    quickPrompts: v.array(v.string()),
    allowedOrigins: v.array(v.string()),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_slug', ['slug']),

  // 6. Group <-> Document Join Table (Many-to-Many)
  groupDocuments: defineTable({
    groupId: v.id('groups'),
    documentId: v.id('documents'),
    addedAt: v.number(),
  })
    .index('by_group', ['groupId'])
    .index('by_document', ['documentId'])
    .index('by_group_and_document', ['groupId', 'documentId']),

  // 7. API Keys (Publishable & Secret)
  apiKeys: defineTable({
    groupId: v.id('groups'),
    userId: v.string(),
    name: v.string(),
    keyType: v.union(v.literal('publishable'), v.literal('secret')),
    keyPrefix: v.string(),
    hashedSecret: v.string(),
    displayKey: v.string(),
    isActive: v.boolean(),

    // Key-Specific Overrides
    overrideSystemPrompt: v.optional(v.string()),
    additionalRules: v.optional(v.array(v.string())),
    allowedOrigins: v.optional(v.array(v.string())),

    lastUsedAt: v.optional(v.number()),
    requestCount: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index('by_group', ['groupId'])
    .index('by_user', ['userId'])
    .index('by_hashed_secret', ['hashedSecret']),

  // 8. Query Telemetry, Citation Proofs, & Cost Logs
  queryLogs: defineTable({
    groupId: v.id('groups'),
    userId: v.string(),
    apiKeyId: v.optional(v.id('apiKeys')),
    query: v.string(),
    replySnippet: v.string(),
    verified: v.boolean(),
    verificationScore: v.number(),
    latencyMs: v.number(),
    inputTokens: v.number(),
    outputTokens: v.number(),
    costUSD: v.float64(),
    citationsCount: v.number(),
    citations: v.array(
      v.object({
        file: v.string(),
        startLine: v.number(),
        endLine: v.number(),
        verified: v.boolean(),
      })
    ),
    region: v.optional(
      v.union(v.literal('NA'), v.literal('EU'), v.literal('APAC'), v.literal('OTH'))
    ),
    /** ISO 3166-1 alpha-2 country of the caller. Absent on older logs and requests without a CDN header. */
    country: v.optional(v.string()),
    channel: v.optional(
      v.union(v.literal('web-embed'), v.literal('api-request'), v.literal('sdk-widget'))
    ),
    /** Set when the answer came from deep search. */
    deepSearch: v.optional(v.boolean()),
    /** The commands deep search ran, in order. */
    toolCalls: v.optional(
      v.array(v.object({ tool: v.string(), input: v.string(), summary: v.string(), ms: v.number() }))
    ),
    timestamp: v.number(),
  })
    .index('by_group_timestamp', ['groupId', 'timestamp'])
    .index('by_user_timestamp', ['userId', 'timestamp']),
});

