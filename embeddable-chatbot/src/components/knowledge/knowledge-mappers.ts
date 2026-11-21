import type {
  ApiKeyItem,
  ChatHistoryItem,
  DocumentItem,
  GroupAnalyticsMetric,
  GroupItem,
  UsageItem,
} from './knowledge-data';

/**
 * Maps database records (from /api/*) to the UI shapes the knowledge views use.
 * Every derived number (group spend, chat history, usage, hit rates) is
 * computed from stored query logs, not from mock data.
 */

// Wire shapes returned by the API routes (see src/lib/storage/adapter.ts).
export interface DocumentWire {
  id: string;
  name: string;
  fileType: string;
  content: string;
  sizeBytes: number;
  lineCount: number;
  status: 'pending' | 'indexed' | 'error';
  tags: string[];
  chunkCount: number;
  errorMessage: string | null;
  groupIds: string[];
  createdAt: number;
}

export interface GroupWire {
  id: string;
  name: string;
  slug: string;
  description: string;
  botName: string;
  welcomeMessage: string;
  systemPrompt: string;
  tone: GroupItem['tone'];
  rules: string[];
  bannedKeywords: string[];
  verificationThreshold: number;
  fallbackMessage: string;
  deepSearch?: boolean;
  accentColor: string;
  position: GroupItem['position'];
  quickPrompts: string[];
  allowedOrigins: string[];
  createdAt: number;
}

export interface ApiKeyWire {
  id: string;
  groupId: string;
  name: string;
  displayKey: string;
  isActive: boolean;
  lastUsedAt: number | null;
  requestCount: number;
  createdAt: number;
}

export interface QueryLogWire {
  id: string;
  groupId: string;
  query: string;
  reply: string;
  verified: boolean;
  verificationScore: number;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  costUSD: number;
  citations: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
  channel: ChatHistoryItem['type'] | null;
  deepSearch?: boolean;
  toolCalls?: Array<{ tool: string; input: string; summary: string; ms: number }>;
  timestamp: number;
}

export function formatOf(name: string, fileType?: string): DocumentItem['format'] {
  const n = name.toLowerCase();
  if (fileType === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (fileType?.includes('json') || n.endsWith('.json')) return 'json';
  if (fileType === 'text/markdown' || n.endsWith('.md')) return 'md';
  return 'txt';
}

export function formatSize(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${(bytes / 1024).toFixed(1)} KB`;
}

const formatDate = (ms: number) =>
  new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const formatDateTime = (ms: number) =>
  new Date(ms).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

const usd = (n: number) => (n >= 1 ? `$${n.toFixed(2)}` : `$${n.toFixed(4)}`);

const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(1)}K` : String(n);

export function documentFromWire(d: DocumentWire): DocumentItem {
  const status: DocumentItem['status'] =
    d.status === 'pending' ? 'indexing' : d.status === 'error' ? 'error' : 'ready';
  return {
    id: d.id,
    name: d.name,
    format: formatOf(d.name, d.fileType),
    sizeBytes: d.sizeBytes,
    sizeFormatted: formatSize(d.sizeBytes),
    lineCount: d.lineCount,
    uploadedAt: formatDate(d.createdAt),
    queryCount: 0,
    accuracy: '—',
    groups: [],
    groupIds: d.groupIds,
    tags: d.tags,
    content: d.content,
    status,
    error: status === 'error' ? d.errorMessage || 'Indexing failed. Try re-indexing the file.' : undefined,
    chunkCount: d.status === 'indexed' ? d.chunkCount : undefined,
  };
}

export function apiKeyFromWire(k: ApiKeyWire): ApiKeyItem {
  return {
    id: k.id,
    groupId: k.groupId,
    name: k.name,
    // Masked only. The raw key is shown once by the create modal and never stored client-side.
    prefix: k.displayKey,
    createdAt: formatDate(k.createdAt),
    lastUsed: k.lastUsedAt ? formatDateTime(k.lastUsedAt) : 'Never',
    requests: k.requestCount,
    status: k.isActive ? 'active' : 'revoked',
  };
}

export function chatFromLog(l: QueryLogWire): ChatHistoryItem {
  return {
    id: l.id,
    groupId: l.groupId,
    name: l.query.length > 40 ? `${l.query.slice(0, 40)}…` : l.query || 'Query',
    userQuery: l.query,
    botReply: l.reply,
    date: formatDateTime(l.timestamp),
    duration: `${l.latencyMs}ms`,
    tokens: l.inputTokens + l.outputTokens,
    spend: `$${l.costUSD.toFixed(5)}`,
    type: l.channel ?? 'api-request',
    status: l.verified ? 'verified' : 'completed',
    toolCalls: l.deepSearch && l.toolCalls?.length ? l.toolCalls : undefined,
  };
}

export function groupFromWire(
  g: GroupWire,
  stats: { documentCount: number; apiKeyCount: number; tokensUsed: number; totalSpend: number }
): GroupItem {
  return {
    id: g.id,
    name: g.name,
    slug: g.slug,
    description: g.description,
    createdAt: formatDate(g.createdAt),
    documentCount: stats.documentCount,
    apiKeyCount: stats.apiKeyCount,
    tokensUsed: stats.tokensUsed,
    tokensFormatted: compact(stats.tokensUsed),
    totalSpend: stats.totalSpend,
    spendFormatted: usd(stats.totalSpend),
    botName: g.botName,
    welcomeMessage: g.welcomeMessage,
    systemPrompt: g.systemPrompt,
    tone: g.tone,
    rules: g.rules,
    bannedKeywords: g.bannedKeywords,
    verificationThreshold: g.verificationThreshold,
    fallbackMessage: g.fallbackMessage,
    deepSearch: g.deepSearch ?? false,
    accentColor: g.accentColor,
    position: g.position,
    quickPrompts: g.quickPrompts,
    allowedOrigins: g.allowedOrigins,
  };
}

/** One usage row per group per day. */
export function usageFromLogs(logs: QueryLogWire[]): UsageItem[] {
  const rows = new Map<string, UsageItem & { costUSD: number }>();
  for (const l of logs) {
    const day = new Date(l.timestamp);
    day.setHours(0, 0, 0, 0);
    const key = `${l.groupId}:${day.getTime()}`;
    const row =
      rows.get(key) ??
      { id: key, groupId: l.groupId, model: 'Docket RAG-VFS', inputTokens: 0, outputTokens: 0, totalTokens: 0, spend: '', date: formatDate(day.getTime()), costUSD: 0 };
    row.inputTokens += l.inputTokens;
    row.outputTokens += l.outputTokens;
    row.totalTokens += l.inputTokens + l.outputTokens;
    row.costUSD += l.costUSD;
    rows.set(key, row);
  }
  return Array.from(rows.values()).map(({ costUSD, ...row }) => ({ ...row, spend: usd(costUSD) }));
}

/** Per group, per cited source file: how often it answered, how fast, how often verified. */
export function analyticsFromLogs(logs: QueryLogWire[]): GroupAnalyticsMetric[] {
  const rows = new Map<string, { groupId: string; file: string; channel: string; n: number; latency: number; verified: number; score: number }>();
  for (const l of logs) {
    const files = new Set(l.citations.map((c) => c.file));
    if (files.size === 0) files.add('(no citation)');
    for (const file of files) {
      const key = `${l.groupId}:${file}`;
      const row = rows.get(key) ?? { groupId: l.groupId, file, channel: l.channel ?? 'api-request', n: 0, latency: 0, verified: 0, score: 0 };
      row.n += 1;
      row.latency += l.latencyMs;
      row.verified += l.verified ? 1 : 0;
      row.score += l.verificationScore;
      rows.set(key, row);
    }
  }
  return Array.from(rows.entries()).map(([id, r]) => ({
    id,
    groupId: r.groupId,
    intent: r.file,
    endpoint: r.channel === 'web-embed' ? '/api/chat' : '/api/v1/query',
    requests: r.n,
    avgLatencyMs: Math.round(r.latency / r.n),
    hitRate: `${Math.round((r.verified / r.n) * 100)}%`,
    confidence: `${Math.round(r.score / r.n)}%`,
  }));
}

/** How many answers cited each document (by file name), and how many of those were verified. */
export function citationStatsByFile(logs: QueryLogWire[]): Map<string, { queries: number; verified: number }> {
  const stats = new Map<string, { queries: number; verified: number }>();
  for (const l of logs) {
    for (const file of new Set(l.citations.map((c) => c.file))) {
      const s = stats.get(file) ?? { queries: 0, verified: 0 };
      s.queries += 1;
      s.verified += l.verified ? 1 : 0;
      stats.set(file, s);
    }
  }
  return stats;
}
