export interface DocumentChunk {
  id: string;
  title: string;
  content: string;
  byteRange: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  format: 'md' | 'txt' | 'json' | 'pdf';
  sizeBytes: number;
  sizeFormatted: string;
  lineCount: number;
  uploadedAt: string;
  queryCount: number;
  accuracy: string;
  groups: string[];
  tags: string[];
  content: string;
  chunks?: DocumentChunk[];
  /**
   * Upload lifecycle. Missing means ready (seeded / legacy items).
   * extracting: text not available yet. indexing: text shown, vectors pending.
   */
  status?: 'extracting' | 'indexing' | 'ready' | 'error';
  error?: string;
  chunkCount?: number;
  /** IDs of the groups this document is mounted in (source of truth for `groups`). */
  groupIds?: string[];
}

export interface GroupItem {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  documentCount: number;
  apiKeyCount: number;
  tokensUsed: number;
  tokensFormatted: string;
  totalSpend: number;
  spendFormatted: string;
  description: string;
  botName?: string;
  welcomeMessage?: string;
  systemPrompt?: string;
  tone?: 'professional' | 'friendly' | 'concise' | 'technical';
  rules?: string[];
  bannedKeywords?: string[];
  verificationThreshold?: number;
  fallbackMessage?: string;
  deepSearch?: boolean;
  accentColor?: string;
  position?: 'bottom-right' | 'bottom-left';
  quickPrompts?: string[];
  allowedOrigins?: string[];
}

export interface ApiKeyItem {
  id: string;
  groupId: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsed: string;
  requests: number;
  status: 'active' | 'revoked';
}

export interface ChatHistoryItem {
  id: string;
  groupId: string;
  name: string;
  userQuery: string;
  botReply: string;
  date: string;
  duration: string;
  tokens: number;
  spend: string;
  type: 'web-embed' | 'api-request' | 'sdk-widget';
  status: 'completed' | 'verified';
  /** Set when deep search answered: the commands it ran, in order. */
  toolCalls?: Array<{ tool: string; input: string; summary: string; ms: number }>;
}

export interface UsageItem {
  id: string;
  groupId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  spend: string;
  date: string;
}

export interface GroupAnalyticsMetric {
  id: string;
  groupId: string;
  intent: string;
  endpoint: string;
  requests: number;
  avgLatencyMs: number;
  hitRate: string;
  confidence: string;
}

export interface GlobalTrafficItem {
  region: string;
  code: string;
  coordinates: [number, number]; // [lat, lng]
  percentage: number;
  requests: string;
  latency: string;
}

export const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    name: 'pricing-plans-v2.md',
    format: 'md',
    sizeBytes: 14200,
    sizeFormatted: '14.2 KB',
    lineCount: 142,
    uploadedAt: 'Nov 8, 2026',
    queryCount: 3412,
    accuracy: '99.4%',
    groups: ['Production Bot', 'Support Copilot'],
    tags: ['pricing', 'tier-limits', 'billing', 'refunds'],
    content: `# Enterprise Pricing & Subscription Tiers (v2.4)

## Overview
This document specifies the billing models, plan entitlements, compute unit allocations, and refund policies for the RAG-VFS Chatbot Platform.

### 1. Starter Tier ($29/month)
- Up to 10,000 monthly verified queries
- 5 custom Bot Groups
- 25 Knowledge Base documents (up to 20MB per document)
- Standard token indexing latency (< 450ms)
- Community Discord & email support within 24h

### 2. Growth Tier ($149/month)
- Up to 100,000 monthly verified queries
- 25 custom Bot Groups
- 150 Knowledge Base documents
- VFS Deterministic Citation verification engine enabled
- Real-time Webhooks & Slack alerts

### 3. Enterprise Custom
- Dedicated single-tenant vector partition
- Unlimited knowledge documents and automated scraper sync
- Custom SLA (99.99% uptime guarantee)
- Bring-your-own model credentials & hardware encryption

## Refund Policy
Subscriptions cancelled within 14 calendar days of initial billing qualify for a full credit refund minus verified compute token usage.`,
    chunks: [
      {
        id: 'chk-1-1',
        title: 'Plan Tiers & Entitlements',
        content: 'Starter ($29/mo, 10k queries), Growth ($149/mo, 100k queries), Enterprise Custom with single-tenant partition.',
        byteRange: 'bytes 0-480'
      },
      {
        id: 'chk-1-2',
        title: 'Refund Policy & SLA Window',
        content: 'Cancellations within 14 calendar days qualify for full credit refund minus compute token consumption.',
        byteRange: 'bytes 481-890'
      }
    ]
  },
  {
    id: 'doc-2',
    name: 'security-whitepaper.md',
    format: 'md',
    sizeBytes: 28400,
    sizeFormatted: '28.4 KB',
    lineCount: 310,
    uploadedAt: 'Nov 6, 2026',
    queryCount: 1890,
    accuracy: '98.9%',
    groups: ['Production Bot', 'Internal Knowledge'],
    tags: ['security', 'compliance', 'soc2', 'vfs'],
    content: `# RAG-VFS Security & Zero-Hallucination Verification

## Virtual File System Sandboxing
The RAG-VFS engine enforces strict memory isolation for all retrieval tasks. Each customer tenant operates within a dedicated POSIX virtual file system.

### Cryptographic Guarantees
1. SHA-256 chunk hash fingerprinting prior to vector embedding.
2. Kernel-enforced byte-offset slice verification before generation.
3. Strict zero-out of prompt cache buffers on session completion.

### Compliance Standards
- SOC 2 Type II Certified
- GDPR & CCPA compliant zero-data-retention pipeline
- HIPAA-ready BAA agreements for Enterprise clusters.`,
    chunks: [
      {
        id: 'chk-2-1',
        title: 'POSIX Sandbox Isolation',
        content: 'Dedicated in-memory virtual filesystem for customer tenant retrieval tasks with strict byte slicing.',
        byteRange: 'bytes 0-620'
      },
      {
        id: 'chk-2-2',
        title: 'SOC2 & HIPAA Compliance',
        content: 'Cryptographic SHA-256 chunk fingerprinting and zero data retention compliance policies.',
        byteRange: 'bytes 621-1240'
      }
    ]
  },
  {
    id: 'doc-3',
    name: 'api-reference-2026.md',
    format: 'md',
    sizeBytes: 19800,
    sizeFormatted: '19.8 KB',
    lineCount: 224,
    uploadedAt: 'Nov 4, 2026',
    queryCount: 4120,
    accuracy: '99.8%',
    groups: ['Developer Docs', 'Production Bot'],
    tags: ['rest-api', 'endpoints', 'authentication', 'rate-limits'],
    content: `# Chat & Knowledge REST API Reference

## Authentication
Bearer tokens must be passed in the HTTP Authorization header:
\`\`\`bash
Authorization: Bearer sk_live_892b1a0e9f...
\`\`\`

## Endpoints
### POST /api/chat
Send user prompt and retrieve streaming markdown tokens with verified citations.

### GET /api/documents
Retrieve indexed document catalog and chunk telemetry.

### POST /api/documents/reindex
Trigger background semantic re-indexing with differential hashing.`,
    chunks: [
      {
        id: 'chk-3-1',
        title: 'Authorization Header Format',
        content: 'Bearer authentication with sk_live prefixed scoped API tokens.',
        byteRange: 'bytes 0-380'
      },
      {
        id: 'chk-3-2',
        title: 'Streaming Chat & Re-indexing Endpoints',
        content: 'POST /api/chat streams verifiable citations with POSIX checksums.',
        byteRange: 'bytes 381-810'
      }
    ]
  },
  {
    id: 'doc-4',
    name: 'return-and-refund-faq.txt',
    format: 'txt',
    sizeBytes: 8100,
    sizeFormatted: '8.1 KB',
    lineCount: 88,
    uploadedAt: 'Oct 29, 2026',
    queryCount: 2940,
    accuracy: '97.8%',
    groups: ['Support Copilot'],
    tags: ['faq', 'customer-service', 'returns'],
    content: `Customer Return and Refund Guidelines (2026 Edition)

Q: What is the standard return window?
A: Items in original packaging with serial tags intact can be returned within 30 days of shipment receipt.

Q: How long does processing take?
A: Refund credits are issued to original payment methods within 3 to 5 business days following warehouse inspection.

Q: Are digital software licenses refundable?
A: Digital keys that have not been activated may be cancelled within 72 hours of purchase.`
  },
  {
    id: 'doc-5',
    name: 'onboarding-guide.md',
    format: 'md',
    sizeBytes: 12500,
    sizeFormatted: '12.5 KB',
    lineCount: 115,
    uploadedAt: 'Oct 24, 2026',
    queryCount: 920,
    accuracy: '99.0%',
    groups: ['Internal Knowledge'],
    tags: ['onboarding', 'team', 'workflow'],
    content: `# Engineering Onboarding & Deployment Protocol

Welcome to the team! This document outlines local environment initialization, cluster keys, and code review standards.

## Checklist
1. Install Antigravity CLI and configure private registry tokens.
2. Run local Docker compose stack: \`docker compose up -d vfs-indexer\`.
3. Verify test suite passes with 100% zero-mock compliance.`
  },
  {
    id: 'doc-6',
    name: 'service-level-agreement.pdf',
    format: 'pdf',
    sizeBytes: 42100,
    sizeFormatted: '42.1 KB',
    lineCount: 380,
    uploadedAt: 'Oct 18, 2026',
    queryCount: 640,
    accuracy: '99.5%',
    groups: ['Production Bot'],
    tags: ['legal', 'sla', 'uptime'],
    content: `# Service Level Agreement (SLA) Matrix

This Agreement defines the availability targets and service commitment for the Cloud Hosting Platform.
- Monthly Uptime Percentage: 99.95%
- Scheduled Maintenance Window: Sundays 02:00-04:00 UTC
- Incident response priority level 1: under 15 minutes.`
  },
  {
    id: 'doc-7',
    name: 'system-architecture.md',
    format: 'md',
    sizeBytes: 31200,
    sizeFormatted: '31.2 KB',
    lineCount: 290,
    uploadedAt: 'Oct 12, 2026',
    queryCount: 1210,
    accuracy: '99.2%',
    groups: ['Developer Docs', 'Internal Knowledge'],
    tags: ['architecture', 'microservices', 'caching'],
    content: `# Platform System Architecture

## Architecture Overview
The architecture consists of a hybrid ingest pipeline with zero-copy stream processing.
- Ingestion Worker: Go service with concurrent PDF/Markdown parsers.
- Embeddings: Local ONNX runtime with BGE-M3 model weights.
- Vector Index: HNSW graph partitions with POSIX memory mapping.`
  },
  {
    id: 'doc-8',
    name: 'token-cost-matrix-2026.json',
    format: 'json',
    sizeBytes: 6400,
    sizeFormatted: '6.4 KB',
    lineCount: 54,
    uploadedAt: 'Oct 04, 2026',
    queryCount: 880,
    accuracy: '100%',
    groups: ['Support Copilot', 'Production Bot'],
    tags: ['pricing', 'tokens', 'models'],
    content: `{
  "currency": "USD",
  "rates": {
    "claude-3-7-sonnet": { "input": 0.003, "output": 0.015 },
    "gemini-2-flash": { "input": 0.0001, "output": 0.0004 },
    "gpt-4o-mini": { "input": 0.00015, "output": 0.0006 }
  }
}`
  }
];

export const INITIAL_GROUPS: GroupItem[] = [
  {
    id: 'grp-1',
    name: 'Production Bot',
    slug: 'production-bot',
    createdAt: 'Oct 01, 2026',
    documentCount: 5,
    apiKeyCount: 3,
    tokensUsed: 12840500,
    tokensFormatted: '12.8M',
    totalSpend: 84.20,
    spendFormatted: '$84.20',
    description: 'Main production chatbot powering landing page and customer portal.',
    botName: 'Production Assistant',
    welcomeMessage: 'Hello! I am your verified support bot. Every answer I provide is deterministically cross-checked against our official documentation.',
    systemPrompt: 'You are the official Production Assistant. Cite exact file names and audited line numbers for all terms and pricing.',
    tone: 'friendly',
    rules: [
      'Always cite exact file names and line numbers for pricing and refund terms.',
      'Never offer discounts beyond official tier pricing.',
      'Refer enterprise custom inquiries to enterprise@docket.ai.'
    ],
    bannedKeywords: ['discount code', 'bypass', 'unlimited free', 'jailbreak'],
    verificationThreshold: 85,
    fallbackMessage: 'I searched our verified knowledge base, but no official policy covers that specific inquiry. Please contact support@docket.ai.',
    accentColor: '#171717',
    position: 'bottom-right',
    quickPrompts: ['What is the refund policy?', 'Show pricing tiers', 'Data encryption standards?'],
    allowedOrigins: ['*']
  },
  {
    id: 'grp-2',
    name: 'Support Copilot',
    slug: 'support-copilot',
    createdAt: 'Oct 14, 2026',
    documentCount: 3,
    apiKeyCount: 2,
    tokensUsed: 4920100,
    tokensFormatted: '4.9M',
    totalSpend: 36.15,
    spendFormatted: '$36.15',
    description: 'Zendesk & Intercom automated tier-1 ticket resolution bot.',
    botName: 'Support Copilot',
    welcomeMessage: 'Welcome to customer support! How can I assist you with your subscription or orders today?',
    systemPrompt: 'You are Support Copilot. Provide accurate, friendly customer support grounded in verified FAQ and return documents.',
    tone: 'friendly',
    rules: [
      'Guide users through the 30-day return process with exact line references.',
      'Be polite, empathetic, and concise.'
    ],
    bannedKeywords: ['free trial extension', 'competitor discounts'],
    verificationThreshold: 80,
    fallbackMessage: 'No verified customer policy was found for this specific query. A human agent has been alerted.',
    accentColor: '#171717',
    position: 'bottom-right',
    quickPrompts: ['Return window?', 'How long do refunds take?', 'Cancel subscription?'],
    allowedOrigins: ['https://zendesk.com', 'https://intercom.com', '*']
  },
  {
    id: 'grp-3',
    name: 'Developer Docs',
    slug: 'developer-docs',
    createdAt: 'Oct 22, 2026',
    documentCount: 2,
    apiKeyCount: 4,
    tokensUsed: 1940200,
    tokensFormatted: '1.9M',
    totalSpend: 16.40,
    spendFormatted: '$16.40',
    description: 'Interactive API assistant embedded on developer documentation.',
    botName: 'Docs API Assistant',
    welcomeMessage: 'Need code snippets or endpoint syntax? Ask me anything about the Docket REST API or SDK.',
    systemPrompt: 'You are the Developer Documentation assistant. Provide accurate code examples in curl, Python, and TypeScript with verified line citations.',
    tone: 'technical',
    rules: [
      'Always format code blocks with proper syntax highlighting.',
      'Cite exact API spec lines for all endpoint parameters.'
    ],
    bannedKeywords: ['internal tokens', 'private keys', 'ssh keys'],
    verificationThreshold: 90,
    fallbackMessage: 'The requested API endpoint or parameter is not present in the audited OpenAPI specification.',
    accentColor: '#171717',
    position: 'bottom-right',
    quickPrompts: ['How to authenticate?', 'POST /api/v1/query example', 'Rate limit headers'],
    allowedOrigins: ['*']
  },
  {
    id: 'grp-4',
    name: 'Internal Knowledge',
    slug: 'internal-knowledge',
    createdAt: 'Nov 02, 2026',
    documentCount: 3,
    apiKeyCount: 1,
    tokensUsed: 780400,
    tokensFormatted: '780K',
    totalSpend: 5.85,
    spendFormatted: '$5.85',
    description: 'Internal Slack bot for team SOPs, HR guidelines, and engineering setup.',
    botName: 'Internal Knowledge Base',
    welcomeMessage: 'Internal team portal assistant ready. Search policies, onboarding guides, and engineering standards.',
    systemPrompt: 'You are the Internal Knowledge assistant. Only cite verified employee handbook lines.',
    tone: 'concise',
    rules: ['Never disclose internal policies to public web endpoints.'],
    bannedKeywords: ['salary details', 'confidential credentials'],
    verificationThreshold: 95,
    fallbackMessage: 'This policy is not found in the verified internal handbook. Please consult HR or IT.',
    accentColor: '#171717',
    position: 'bottom-left',
    quickPrompts: ['Onboarding checklist', 'SLA uptime targets', 'Engineering setup'],
    allowedOrigins: ['http://localhost:3000', 'https://internal.company.com']
  }
];

export const INITIAL_API_KEYS: ApiKeyItem[] = [
  {
    id: 'key-1',
    groupId: 'grp-1',
    name: 'Prod Web Client',
    prefix: 'sk_live_948a...e72',
    createdAt: 'Oct 02, 2026',
    lastUsed: 'Just now',
    requests: 84120,
    status: 'active'
  },
  {
    id: 'key-2',
    groupId: 'grp-1',
    name: 'Mobile App Bridge',
    prefix: 'sk_live_109c...4f1',
    createdAt: 'Oct 10, 2026',
    lastUsed: '4 mins ago',
    requests: 21900,
    status: 'active'
  },
  {
    id: 'key-3',
    groupId: 'grp-1',
    name: 'Staging Integration',
    prefix: 'sk_test_661a...b90',
    createdAt: 'Oct 15, 2026',
    lastUsed: '3 days ago',
    requests: 1420,
    status: 'active'
  },
  {
    id: 'key-4',
    groupId: 'grp-2',
    name: 'Zendesk Webhook',
    prefix: 'sk_live_772e...21a',
    createdAt: 'Oct 15, 2026',
    lastUsed: '12 mins ago',
    requests: 38400,
    status: 'active'
  },
  {
    id: 'key-5',
    groupId: 'grp-2',
    name: 'Intercom Ingest',
    prefix: 'sk_live_384f...a09',
    createdAt: 'Oct 20, 2026',
    lastUsed: '1 hour ago',
    requests: 12900,
    status: 'active'
  },
  {
    id: 'key-6',
    groupId: 'grp-3',
    name: 'Docs Mintlify Embed',
    prefix: 'sk_live_551c...89d',
    createdAt: 'Oct 23, 2026',
    lastUsed: '2 mins ago',
    requests: 18400,
    status: 'active'
  },
  {
    id: 'key-7',
    groupId: 'grp-4',
    name: 'Slack Internal Bot',
    prefix: 'sk_live_449x...011',
    createdAt: 'Nov 03, 2026',
    lastUsed: '3 hours ago',
    requests: 4890,
    status: 'active'
  }
];

export const INITIAL_GROUP_ANALYTICS: GroupAnalyticsMetric[] = [
  {
    id: 'ga-1',
    groupId: 'grp-1',
    intent: 'Tier limits & Pricing questions',
    endpoint: 'POST /api/chat/stream',
    requests: 42100,
    avgLatencyMs: 480,
    hitRate: '99.6%',
    confidence: '0.98'
  },
  {
    id: 'ga-2',
    groupId: 'grp-1',
    intent: 'Security & compliance verification',
    endpoint: 'POST /api/chat/stream',
    requests: 26800,
    avgLatencyMs: 510,
    hitRate: '99.1%',
    confidence: '0.96'
  },
  {
    id: 'ga-3',
    groupId: 'grp-1',
    intent: 'SLA uptime & support guarantees',
    endpoint: 'POST /api/chat/stream',
    requests: 15220,
    avgLatencyMs: 440,
    hitRate: '99.8%',
    confidence: '0.99'
  },
  {
    id: 'ga-4',
    groupId: 'grp-2',
    intent: 'Product return window inquiries',
    endpoint: 'POST /api/support/ticket',
    requests: 28400,
    avgLatencyMs: 380,
    hitRate: '98.5%',
    confidence: '0.94'
  },
  {
    id: 'ga-5',
    groupId: 'grp-2',
    intent: 'Refund calculation & timeline',
    endpoint: 'POST /api/support/ticket',
    requests: 22900,
    avgLatencyMs: 410,
    hitRate: '98.2%',
    confidence: '0.93'
  },
  {
    id: 'ga-6',
    groupId: 'grp-3',
    intent: 'REST API Authentication tokens',
    endpoint: 'POST /api/chat/docs',
    requests: 12400,
    avgLatencyMs: 350,
    hitRate: '100%',
    confidence: '0.99'
  },
  {
    id: 'ga-7',
    groupId: 'grp-3',
    intent: 'Re-indexing webhook payload specs',
    endpoint: 'POST /api/chat/docs',
    requests: 6000,
    avgLatencyMs: 390,
    hitRate: '99.3%',
    confidence: '0.97'
  },
  {
    id: 'ga-8',
    groupId: 'grp-4',
    intent: 'Local Docker environment initialization',
    endpoint: 'POST /api/slack/bot',
    requests: 4890,
    avgLatencyMs: 290,
    hitRate: '99.0%',
    confidence: '0.95'
  }
];

export const INITIAL_CHATS: ChatHistoryItem[] = [
  {
    id: 'chat-101',
    groupId: 'grp-1',
    name: 'Session #8942',
    userQuery: 'What is the refund turnaround time for starter plans?',
    botReply: 'Refund credits are processed within 3 to 5 business days after inspection...',
    date: 'Nov 11, 2026 • 19:42',
    duration: '1.2s',
    tokens: 412,
    spend: '$0.0028',
    type: 'web-embed',
    status: 'verified'
  },
  {
    id: 'chat-102',
    groupId: 'grp-1',
    name: 'Session #8941',
    userQuery: 'Does the Growth tier include custom bot group isolation?',
    botReply: 'Yes, Growth tier provides up to 25 isolated custom Bot Groups with VFS...',
    date: 'Nov 11, 2026 • 19:38',
    duration: '0.8s',
    tokens: 350,
    spend: '$0.0024',
    type: 'web-embed',
    status: 'verified'
  },
  {
    id: 'chat-103',
    groupId: 'grp-2',
    name: 'Session #8940',
    userQuery: 'Can I return software licenses after 4 days?',
    botReply: 'Unactivated digital keys are eligible for cancellation within 72 hours...',
    date: 'Nov 11, 2026 • 19:15',
    duration: '1.4s',
    tokens: 580,
    spend: '$0.0039',
    type: 'api-request',
    status: 'completed'
  },
  {
    id: 'chat-104',
    groupId: 'grp-3',
    name: 'Session #8939',
    userQuery: 'How do I authenticate with the POST /api/chat endpoint?',
    botReply: 'Pass the authorization header with your Bearer token: Authorization: Bearer sk_live...',
    date: 'Nov 11, 2026 • 18:50',
    duration: '0.9s',
    tokens: 390,
    spend: '$0.0026',
    type: 'sdk-widget',
    status: 'verified'
  },
  {
    id: 'chat-105',
    groupId: 'grp-1',
    name: 'Session #8938',
    userQuery: 'What is your monthly uptime guarantee for SLA agreements?',
    botReply: 'Our monthly uptime commitment is 99.95% with maintenance scheduled on Sundays...',
    date: 'Nov 11, 2026 • 18:22',
    duration: '1.1s',
    tokens: 440,
    spend: '$0.0030',
    type: 'web-embed',
    status: 'verified'
  },
  {
    id: 'chat-106',
    groupId: 'grp-4',
    name: 'Session #8937',
    userQuery: 'How to run local docker test compose for vfs-indexer?',
    botReply: 'Run `docker compose up -d vfs-indexer` and confirm zero-mock pass status...',
    date: 'Nov 11, 2026 • 17:40',
    duration: '0.7s',
    tokens: 310,
    spend: '$0.0021',
    type: 'api-request',
    status: 'completed'
  }
];

export const INITIAL_USAGE: UsageItem[] = [
  {
    id: 'usg-1',
    groupId: 'grp-1',
    model: 'Claude 3.7 Sonnet',
    inputTokens: 6840000,
    outputTokens: 1420000,
    totalTokens: 8260000,
    spend: '$54.80',
    date: 'Nov 2026'
  },
  {
    id: 'usg-2',
    groupId: 'grp-1',
    model: 'Gemini 2.0 Flash',
    inputTokens: 3800000,
    outputTokens: 780500,
    totalTokens: 4580500,
    spend: '$29.40',
    date: 'Nov 2026'
  },
  {
    id: 'usg-3',
    groupId: 'grp-2',
    model: 'GPT-4o Mini',
    inputTokens: 3900000,
    outputTokens: 1020100,
    totalTokens: 4920100,
    spend: '$36.15',
    date: 'Nov 2026'
  },
  {
    id: 'usg-4',
    groupId: 'grp-3',
    model: 'Gemini 2.0 Flash',
    inputTokens: 1540000,
    outputTokens: 400200,
    totalTokens: 1940200,
    spend: '$16.40',
    date: 'Nov 2026'
  },
  {
    id: 'usg-5',
    groupId: 'grp-4',
    model: 'Gemini 2.0 Flash',
    inputTokens: 620000,
    outputTokens: 160400,
    totalTokens: 780400,
    spend: '$5.85',
    date: 'Nov 2026'
  }
];

export const GLOBAL_TRAFFIC: GlobalTrafficItem[] = [
  {
    region: 'North America (US-East/West)',
    code: 'NA',
    coordinates: [37.77, -122.41],
    percentage: 46,
    requests: '76,210',
    latency: '14ms'
  },
  {
    region: 'Europe (Frankfurt & London)',
    code: 'EU',
    coordinates: [50.11, 8.68],
    percentage: 28,
    requests: '46,390',
    latency: '22ms'
  },
  {
    region: 'Asia Pacific (Tokyo & Singapore)',
    code: 'AP',
    coordinates: [35.67, 139.65],
    percentage: 18,
    requests: '29,820',
    latency: '36ms'
  },
  {
    region: 'Latin America & Oceania',
    code: 'OTH',
    coordinates: [-23.55, -46.63],
    percentage: 8,
    requests: '13,240',
    latency: '45ms'
  }
];
