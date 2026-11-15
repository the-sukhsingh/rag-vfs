import type { TrafficRegion } from './request-meta';

export type StatsRange = '24h' | '7d' | '30d' | 'all';

export interface LogLike {
  timestamp: number;
  costUSD?: number;
  inputTokens?: number;
  outputTokens?: number;
  latencyMs?: number;
  verificationScore?: number;
  verified?: boolean;
  region?: TrafficRegion;
}

export interface TrendPoint {
  /** Bucket start (epoch ms). Clients format this in the viewer's timezone. */
  start: number;
  value: number;
  /** Bar height, 0-100, relative to the largest bucket. */
  pct: number;
}

/** Share of verified answers in one bucket; rate is null when the bucket had no queries. */
export interface RatePoint {
  start: number;
  verified: number;
  total: number;
  rate: number | null;
}

export interface TrafficRow {
  code: TrafficRegion;
  region: string;
  requests: number;
  percentage: number;
  avgLatencyMs: number | null;
}

export interface OverviewStats {
  range: StatsRange;
  periodLabel: string;
  hourly: boolean;
  totalQueries: number;
  queryTrend: TrendPoint[];
  inputTokens: number;
  outputTokens: number;
  totalSpendUSD: number;
  spendTrend: TrendPoint[];
  avgVerificationScore: number | null;
  /** % of answers that passed verification in the window (null: no queries). */
  verifiedRate: number | null;
  verifiedTrend: RatePoint[];
  avgLatencyMs: number | null;
  /** Same-length window just before this one; null for "all time". */
  previous: { totalQueries: number; totalSpendUSD: number } | null;
  traffic: TrafficRow[];
  vectors: {
    files: number;
    indexedFiles: number;
    chunks: number;
    dimensions: number;
    /** Chunk counts by file category. */
    clusters: { docs: number; pdf: number; data: number };
  };
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const REGION_NAMES: Record<TrafficRegion, string> = {
  NA: 'North America',
  EU: 'Europe',
  APAC: 'Asia Pacific',
  OTH: 'Rest of World / Unknown',
};

const REGION_ORDER: TrafficRegion[] = ['NA', 'EU', 'APAC', 'OTH'];

function plan(range: StatsRange, now: number, earliest: number | null) {
  switch (range) {
    case '24h':
      return { count: 8, size: 3 * HOUR, start: now - 24 * HOUR, label: 'Past 24 hours', hourly: true };
    case '7d':
      return { count: 7, size: DAY, start: now - 7 * DAY, label: 'Past 7 days', hourly: false };
    case '30d':
      return { count: 10, size: 3 * DAY, start: now - 30 * DAY, label: 'Past 30 days', hourly: false };
    default: {
      const start = earliest ?? now - DAY;
      const span = Math.max(now - start, DAY);
      return { count: 8, size: span / 8, start: now - span, label: 'All time', hourly: span <= 2 * DAY };
    }
  }
}

function trend(values: number[], start: number, size: number): TrendPoint[] {
  const max = Math.max(...values, 0);
  return values.map((value, i) => ({
    start: start + i * size,
    value,
    pct: max > 0 ? Math.round((value / max) * 100) : 0,
  }));
}

export function computeOverviewStats(
  logs: LogLike[],
  range: StatsRange,
  now: number = Date.now()
): Omit<OverviewStats, 'vectors'> {
  const earliest = logs.length ? Math.min(...logs.map((l) => l.timestamp)) : null;
  const p = plan(range, now, earliest);
  const inWindow = logs.filter((l) => l.timestamp >= p.start && l.timestamp <= now);

  const queries = new Array<number>(p.count).fill(0);
  const spend = new Array<number>(p.count).fill(0);
  const verifiedPerBucket = new Array<number>(p.count).fill(0);
  let inputTokens = 0;
  let outputTokens = 0;
  let totalSpend = 0;
  let scoreSum = 0;
  let scoreCount = 0;
  let verifiedTotal = 0;
  let latencySum = 0;

  const byRegion = new Map<TrafficRegion, { n: number; latency: number }>();

  for (const l of inWindow) {
    const idx = Math.min(p.count - 1, Math.floor((l.timestamp - p.start) / p.size));
    queries[idx] += 1;
    spend[idx] += l.costUSD ?? 0;
    totalSpend += l.costUSD ?? 0;
    inputTokens += l.inputTokens ?? 0;
    outputTokens += l.outputTokens ?? 0;
    latencySum += l.latencyMs ?? 0;
    if (l.verified) {
      verifiedPerBucket[idx] += 1;
      verifiedTotal += 1;
    }
    if (typeof l.verificationScore === 'number') {
      scoreSum += l.verificationScore;
      scoreCount += 1;
    }
    const code = l.region ?? 'OTH';
    const agg = byRegion.get(code) ?? { n: 0, latency: 0 };
    agg.n += 1;
    agg.latency += l.latencyMs ?? 0;
    byRegion.set(code, agg);
  }

  const total = inWindow.length;
  const traffic: TrafficRow[] = REGION_ORDER.map((code) => {
    const agg = byRegion.get(code);
    return {
      code,
      region: REGION_NAMES[code],
      requests: agg?.n ?? 0,
      percentage: total > 0 && agg ? Math.round((agg.n / total) * 1000) / 10 : 0,
      avgLatencyMs: agg && agg.n > 0 ? Math.round(agg.latency / agg.n) : null,
    };
  });

  // The equal-length window just before this one, for "vs previous period".
  let previous: OverviewStats['previous'] = null;
  if (range !== 'all') {
    const span = p.count * p.size;
    const prior = logs.filter((l) => l.timestamp >= p.start - span && l.timestamp < p.start);
    previous = {
      totalQueries: prior.length,
      totalSpendUSD: prior.reduce((sum, l) => sum + (l.costUSD ?? 0), 0),
    };
  }

  return {
    range,
    periodLabel: p.label,
    hourly: p.hourly,
    totalQueries: total,
    queryTrend: trend(queries, p.start, p.size),
    inputTokens,
    outputTokens,
    totalSpendUSD: totalSpend,
    spendTrend: trend(spend, p.start, p.size),
    avgVerificationScore: scoreCount > 0 ? Math.round(scoreSum / scoreCount) : null,
    verifiedRate: total > 0 ? Math.round((verifiedTotal / total) * 100) : null,
    verifiedTrend: queries.map((n, i) => ({
      start: p.start + i * p.size,
      verified: verifiedPerBucket[i],
      total: n,
      rate: n > 0 ? Math.round((verifiedPerBucket[i] / n) * 100) : null,
    })),
    avgLatencyMs: total > 0 ? Math.round(latencySum / total) : null,
    previous,
    traffic,
  };
}

/** Placeholder shown before the first response arrives. Contains no fabricated numbers. */
export const EMPTY_OVERVIEW_STATS: OverviewStats = {
  range: '30d',
  periodLabel: 'Loading…',
  hourly: false,
  totalQueries: 0,
  queryTrend: Array.from({ length: 8 }, (_, i) => ({ start: i, value: 0, pct: 0 })),
  inputTokens: 0,
  outputTokens: 0,
  totalSpendUSD: 0,
  spendTrend: Array.from({ length: 8 }, (_, i) => ({ start: i, value: 0, pct: 0 })),
  avgVerificationScore: null,
  verifiedRate: null,
  verifiedTrend: Array.from({ length: 8 }, (_, i) => ({ start: i, verified: 0, total: 0, rate: null })),
  avgLatencyMs: null,
  previous: null,
  traffic: REGION_ORDER.map((code) => ({
    code,
    region: REGION_NAMES[code],
    requests: 0,
    percentage: 0,
    avgLatencyMs: null,
  })),
  vectors: {
    files: 0,
    indexedFiles: 0,
    chunks: 0,
    dimensions: 768,
    clusters: { docs: 0, pdf: 0, data: 0 },
  },
};

// ---------------------------------------------------------------------------
// Formatting helpers shared by the dashboard
// ---------------------------------------------------------------------------

export function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}

export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function formatUSD(n: number): string {
  if (n === 0) return '$0.00';
  return n >= 1 ? `$${n.toFixed(2)}` : `$${n.toFixed(4)}`;
}

export function formatBucketLabel(start: number, hourly: boolean): string {
  const d = new Date(start);
  return hourly
    ? d.toLocaleTimeString('en-US', { hour: 'numeric' })
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
