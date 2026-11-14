import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Maximize2,
  ArrowUpDown,
  X,
} from 'lucide-react';
import { TextMorph } from 'torph/react';
import {
  DocumentItem,
  GroupItem,
  UsageItem,
  GroupAnalyticsMetric,
} from '../../knowledge-data';
import { toast } from 'sonner';

export interface GroupAnalyticsTabProps {
  activeGroup: GroupItem;
  groupDocs: DocumentItem[];
  activeGroupAnalytics: GroupAnalyticsMetric[];
  groupUsage: UsageItem[];
  mounted: boolean;
}

export function GroupAnalyticsTab({
  activeGroup,
  groupDocs,
  activeGroupAnalytics,
  groupUsage,
  mounted,
}: GroupAnalyticsTabProps) {
  // Top cards hover states
  const [hoveredQueryIdx, setHoveredQueryIdx] = useState<number | null>(null);
  const [hoveredTokenSegment, setHoveredTokenSegment] = useState<'prompt' | 'completion' | null>(null);
  const [hoveredSpendIdx, setHoveredSpendIdx] = useState<number | null>(null);
  const [hoveredDocsCluster, setHoveredDocsCluster] = useState<'docs' | 'vfs' | 'api' | 'query' | null>(null);

  // Analytics Query Table
  const [analyticsSearch, setAnalyticsSearch] = useState('');
  const [analyticsSortCol, setAnalyticsSortCol] = useState<'intent' | 'endpoint' | 'requests' | 'latency' | 'hitRate' | 'confidence'>('requests');
  const [analyticsSortDir, setAnalyticsSortDir] = useState<'asc' | 'desc'>('desc');
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

  // Analytics Usage Table
  const [usageSearch, setUsageSearch] = useState('');
  const [usageSortCol, setUsageSortCol] = useState<'model' | 'input' | 'output' | 'total' | 'spend' | 'date'>('total');
  const [usageSortDir, setUsageSortDir] = useState<'asc' | 'desc'>('desc');
  const [isUsageModalOpen, setIsUsageModalOpen] = useState(false);
  const [confirmResetUsage, setConfirmResetUsage] = useState(false);
  const resetUsageBtnRef = useRef<HTMLDivElement>(null);

  // Click outside and escape key listener
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (confirmResetUsage && resetUsageBtnRef.current && !resetUsageBtnRef.current.contains(target)) {
        setConfirmResetUsage(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmResetUsage(false);
        setIsAnalyticsModalOpen(false);
        setIsUsageModalOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmResetUsage]);

  // Lock scroll when modals are open
  useEffect(() => {
    if (isAnalyticsModalOpen || isUsageModalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isAnalyticsModalOpen, isUsageModalOpen]);

  // Top cards trend data
  const isGrp1 = activeGroup.id === 'grp-1';
  const groupQueryBase = isGrp1 ? 104210 : activeGroup.id === 'grp-2' ? 48190 : activeGroup.id === 'grp-3' ? 18400 : 8410;
  const groupQueryTrend = useMemo(() => {
    const scale = groupQueryBase / 104210;
    return [
      { day: 'Nov 5', formatted: `${Math.round(11.2 * scale * 10) / 10}K`, pct: 58 },
      { day: 'Nov 6', formatted: `${Math.round(12.4 * scale * 10) / 10}K`, pct: 64 },
      { day: 'Nov 7', formatted: `${Math.round(13.8 * scale * 10) / 10}K`, pct: 72 },
      { day: 'Nov 8', formatted: `${Math.round(13.1 * scale * 10) / 10}K`, pct: 69 },
      { day: 'Nov 9', formatted: `${Math.round(14.5 * scale * 10) / 10}K`, pct: 77 },
      { day: 'Nov 10', formatted: `${Math.round(15.2 * scale * 10) / 10}K`, pct: 82 },
      { day: 'Nov 11', formatted: `${Math.round(16.4 * scale * 10) / 10}K`, pct: 89 },
      { day: 'Today', formatted: `${Math.round(18.6 * scale * 10) / 10}K`, pct: 100 },
    ];
  }, [groupQueryBase]);

  const groupSpendTrend = useMemo(() => {
    const total = activeGroup.totalSpend || 84.2;
    const scale = total / 84.2;
    return [
      { day: 'Nov 5', amount: `$${(8.4 * scale).toFixed(2)}`, pct: 55 },
      { day: 'Nov 6', amount: `$${(9.1 * scale).toFixed(2)}`, pct: 62 },
      { day: 'Nov 7', amount: `$${(10.5 * scale).toFixed(2)}`, pct: 72 },
      { day: 'Nov 8', amount: `$${(10.2 * scale).toFixed(2)}`, pct: 70 },
      { day: 'Nov 9', amount: `$${(11.8 * scale).toFixed(2)}`, pct: 80 },
      { day: 'Nov 10', amount: `$${(12.3 * scale).toFixed(2)}`, pct: 84 },
      { day: 'Nov 11', amount: `$${(13.4 * scale).toFixed(2)}`, pct: 91 },
      { day: 'Today', amount: `$${(14.8 * scale).toFixed(2)}`, pct: 100 },
    ];
  }, [activeGroup.totalSpend]);

  // Analytics Queries Filter & Sort
  const processedAnalytics = useMemo(() => {
    let result = [...activeGroupAnalytics];
    if (analyticsSearch.trim()) {
      const q = analyticsSearch.toLowerCase();
      result = result.filter(
        (item) =>
          item.intent.toLowerCase().includes(q) ||
          item.endpoint.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      switch (analyticsSortCol) {
        case 'intent':
          cmp = a.intent.localeCompare(b.intent);
          break;
        case 'endpoint':
          cmp = a.endpoint.localeCompare(b.endpoint);
          break;
        case 'requests':
          cmp = a.requests - b.requests;
          break;
        case 'latency':
          cmp = a.avgLatencyMs - b.avgLatencyMs;
          break;
        case 'hitRate':
          cmp = parseFloat(a.hitRate) - parseFloat(b.hitRate);
          break;
        case 'confidence':
          cmp = parseFloat(a.confidence) - parseFloat(b.confidence);
          break;
      }
      return analyticsSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [activeGroupAnalytics, analyticsSearch, analyticsSortCol, analyticsSortDir]);

  // Usage Filter & Sort
  const processedUsage = useMemo(() => {
    let result = [...groupUsage];
    if (usageSearch.trim()) {
      const q = usageSearch.toLowerCase();
      result = result.filter(
        (u) =>
          u.model.toLowerCase().includes(q) ||
          u.date.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      switch (usageSortCol) {
        case 'model':
          cmp = a.model.localeCompare(b.model);
          break;
        case 'input':
          cmp = a.inputTokens - b.inputTokens;
          break;
        case 'output':
          cmp = a.outputTokens - b.outputTokens;
          break;
        case 'total':
          cmp = a.totalTokens - b.totalTokens;
          break;
        case 'spend':
          cmp = parseFloat(a.spend.replace('$', '')) - parseFloat(b.spend.replace('$', ''));
          break;
        case 'date':
          cmp = a.date.localeCompare(b.date);
          break;
      }
      return usageSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupUsage, usageSearch, usageSortCol, usageSortDir]);

  return (
    <div className="space-y-8">
      {/* ----------------------------------------------------------------- */}
      {/* THE 4 TOP CARDS (SCOPED TO ACTIVE GROUP, GLASSY ACCENTS) */}
      {/* ----------------------------------------------------------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: Group Queries (Glassy Sky Blue Sparkline) */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-sky-50/20 p-5 flex flex-col justify-between border border-sky-100/40 transition-colors duration-150 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-sky-800/70 whitespace-nowrap shrink-0">
                Group Queries
              </span>
              <div className="h-5 flex items-center shrink-0">
                {hoveredQueryIdx !== null ? (
                  <span className="text-[10px] font-mono font-medium text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {groupQueryTrend[hoveredQueryIdx].day}: {groupQueryTrend[hoveredQueryIdx].formatted}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">Past 8 days</span>
                )}
              </div>
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredQueryIdx !== null
                  ? groupQueryTrend[hoveredQueryIdx].formatted
                  : groupQueryBase.toLocaleString()}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              Scoped to {activeGroup.name}
            </p>
          </div>

          {/* Sparkline */}
          <div
            onMouseLeave={() => setHoveredQueryIdx(null)}
            className="mt-4 relative flex items-end h-10 w-full pt-2 cursor-pointer"
          >
            {groupQueryTrend.map((item, idx) => {
              const isHovered = hoveredQueryIdx === idx;
              return (
                <div
                  key={item.day}
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.day}: ${item.formatted} queries`}
                  onMouseEnter={() => setHoveredQueryIdx(idx)}
                  onFocus={() => setHoveredQueryIdx(idx)}
                  onBlur={() => setHoveredQueryIdx(null)}
                  className="relative flex-1 h-full flex items-end px-0.5 focus-visible:outline-none rounded-sm"
                >
                  {isHovered && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 rounded-md bg-neutral-900/95 backdrop-blur-sm px-1.5 py-0.5 text-[9px] font-mono text-sky-200 whitespace-nowrap pointer-events-none shadow-sm">
                      {item.formatted}
                    </div>
                  )}
                  <div
                    style={{ height: `${item.pct}%` }}
                    className={`w-full rounded-sm transition-colors duration-150 ${
                      isHovered
                        ? 'bg-sky-500'
                        : hoveredQueryIdx !== null
                        ? 'bg-sky-200/50'
                        : 'bg-sky-300/80 hover:bg-sky-400'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* CARD 2: Tokens Consumed (Glassy Violet & Emerald Dual Horizontal Bar) */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-violet-50/20 p-5 flex flex-col justify-between border border-violet-100/40 transition-colors duration-150 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-violet-800/70 whitespace-nowrap shrink-0">
                Tokens Consumed
              </span>
              <div className="h-5 flex items-center shrink-0">
                {hoveredTokenSegment === 'prompt' ? (
                  <span className="text-[10px] font-mono font-medium text-violet-700 bg-violet-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Prompt · 82%
                  </span>
                ) : hoveredTokenSegment === 'completion' ? (
                  <span className="text-[10px] font-mono font-medium text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Output · 18%
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">Total Pool</span>
                )}
              </div>
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredTokenSegment === 'prompt'
                  ? '10.5M'
                  : hoveredTokenSegment === 'completion'
                  ? '2.3M'
                  : activeGroup.tokensFormatted || '12.8M'}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {hoveredTokenSegment === 'prompt'
                ? 'Prompt context pool · 82%'
                : hoveredTokenSegment === 'completion'
                ? 'Generation output pool · 18%'
                : 'Input context & generation tokens'}
            </p>
          </div>

          <div className="mt-4 space-y-2">
            <div
              onMouseLeave={() => setHoveredTokenSegment(null)}
              className="relative flex h-3.5 w-full rounded-full bg-neutral-100 p-0.5 overflow-hidden cursor-pointer"
            >
              <div
                role="button"
                tabIndex={0}
                style={{ width: '82%' }}
                onMouseEnter={() => setHoveredTokenSegment('prompt')}
                onFocus={() => setHoveredTokenSegment('prompt')}
                onBlur={() => setHoveredTokenSegment(null)}
                className={`h-full rounded-l-full transition-colors duration-150 ${
                  hoveredTokenSegment === 'prompt'
                    ? 'bg-violet-600'
                    : hoveredTokenSegment === 'completion'
                    ? 'bg-violet-300/60'
                    : 'bg-violet-500/90'
                }`}
              />
              <div
                role="button"
                tabIndex={0}
                style={{ width: '18%' }}
                onMouseEnter={() => setHoveredTokenSegment('completion')}
                onFocus={() => setHoveredTokenSegment('completion')}
                onBlur={() => setHoveredTokenSegment(null)}
                className={`h-full rounded-r-full transition-colors duration-150 ${
                  hoveredTokenSegment === 'completion'
                    ? 'bg-emerald-600'
                    : hoveredTokenSegment === 'prompt'
                    ? 'bg-emerald-300/60'
                    : 'bg-emerald-500/90'
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono pt-0.5">
              <button
                type="button"
                onClick={() => setHoveredTokenSegment(hoveredTokenSegment === 'prompt' ? null : 'prompt')}
                onMouseEnter={() => setHoveredTokenSegment('prompt')}
                onMouseLeave={() => setHoveredTokenSegment(null)}
                className="flex items-center gap-1.5 text-violet-700 hover:text-violet-900 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                Prompt: 82%
              </button>
              <button
                type="button"
                onClick={() => setHoveredTokenSegment(hoveredTokenSegment === 'completion' ? null : 'completion')}
                onMouseEnter={() => setHoveredTokenSegment('completion')}
                onMouseLeave={() => setHoveredTokenSegment(null)}
                className="flex items-center gap-1.5 text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Output: 18%
              </button>
            </div>
          </div>
        </div>

        {/* CARD 3: Total Spend (Glassy Warm Amber Sparkline) */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-amber-50/20 p-5 flex flex-col justify-between border border-amber-100/40 transition-colors duration-150 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-amber-800/70 whitespace-nowrap shrink-0">
                Total Spend
              </span>
              <div className="h-5 flex items-center shrink-0">
                {hoveredSpendIdx !== null ? (
                  <span className="text-[10px] font-mono font-medium text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {groupSpendTrend[hoveredSpendIdx].day}: {groupSpendTrend[hoveredSpendIdx].amount}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">Past 8 days</span>
                )}
              </div>
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredSpendIdx !== null
                  ? groupSpendTrend[hoveredSpendIdx].amount
                  : activeGroup.spendFormatted || '$84.20'}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              Billed to workspace pool
            </p>
          </div>

          {/* Sparkline */}
          <div
            onMouseLeave={() => setHoveredSpendIdx(null)}
            className="mt-4 relative flex items-end h-10 w-full pt-2 cursor-pointer"
          >
            {groupSpendTrend.map((item, idx) => {
              const isHovered = hoveredSpendIdx === idx;
              return (
                <div
                  key={item.day}
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.day}: ${item.amount} spend`}
                  onMouseEnter={() => setHoveredSpendIdx(idx)}
                  onFocus={() => setHoveredSpendIdx(idx)}
                  onBlur={() => setHoveredSpendIdx(null)}
                  className="relative flex-1 h-full flex items-end px-0.5 focus-visible:outline-none rounded-sm"
                >
                  {isHovered && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 rounded-md bg-neutral-900/95 backdrop-blur-sm px-1.5 py-0.5 text-[9px] font-mono text-amber-200 whitespace-nowrap pointer-events-none shadow-sm">
                      {item.amount}
                    </div>
                  )}
                  <div
                    style={{ height: `${item.pct}%` }}
                    className={`w-full rounded-sm transition-colors duration-150 ${
                      isHovered
                        ? 'bg-amber-500'
                        : hoveredSpendIdx !== null
                        ? 'bg-amber-200/50'
                        : 'bg-amber-300/80 hover:bg-amber-400'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* CARD 4: Latent Vector Space Topology */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-emerald-50/20 p-5 flex flex-col justify-between border border-emerald-100/40 transition-colors duration-150 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-800/70 whitespace-nowrap shrink-0">
                Vector Topology
              </span>
              <div className="h-5 flex items-center gap-1.5 shrink-0">
                {hoveredDocsCluster === 'docs' ? (
                  <span className="text-[10px] font-mono font-medium text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Docs · {groupDocs.length * 140}c
                  </span>
                ) : hoveredDocsCluster === 'vfs' ? (
                  <span className="text-[10px] font-mono font-medium text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    VFS · 99.4%
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">Synced</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredDocsCluster === 'docs'
                  ? `${groupDocs.length * 140} Chunks`
                  : hoveredDocsCluster === 'vfs'
                  ? '99.4% Hit'
                  : `${groupDocs.length} Docs Linked`}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {hoveredDocsCluster === 'docs'
                ? 'Partitions across active group'
                : hoveredDocsCluster === 'vfs'
                ? 'Deterministic citations verified'
                : `${groupDocs.length * 140} Chunks • 1536-D Vector Space`}
            </p>
          </div>

          {/* Topology SVG */}
          <div
            onMouseLeave={() => setHoveredDocsCluster(null)}
            className="mt-4 relative flex items-center h-10 w-full px-1 cursor-pointer"
          >
            <svg
              viewBox="0 0 240 40"
              className="w-full h-10 select-none overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <line x1="4" y1="20" x2="236" y2="20" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="3 3" />
              <line x1="120" y1="4" x2="120" y2="36" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="3 3" />
              <path d="M117 20h6M120 17v6" stroke="#cbd5e1" strokeWidth="1" />

              {/* Docs Cluster */}
              <g
                role="button"
                tabIndex={0}
                onMouseEnter={() => setHoveredDocsCluster('docs')}
                onFocus={() => setHoveredDocsCluster('docs')}
                onBlur={() => setHoveredDocsCluster(null)}
                className="cursor-pointer focus-visible:outline-none"
              >
                <path
                  d="M26 15 L44 9 L58 22 L40 28 Z M44 9 L40 28"
                  stroke={hoveredDocsCluster === 'docs' ? '#0284c7' : '#7dd3fc'}
                  strokeWidth={hoveredDocsCluster === 'docs' ? 1.4 : 0.8}
                  fill={hoveredDocsCluster === 'docs' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(56, 189, 248, 0.04)'}
                  className="transition-all duration-150"
                />
                <circle cx="26" cy="15" r={hoveredDocsCluster === 'docs' ? 2.5 : 1.8} fill="#0284c7" />
                <circle cx="44" cy="9" r={hoveredDocsCluster === 'docs' ? 3 : 2.2} fill="#0284c7" />
                <circle cx="58" cy="22" r={hoveredDocsCluster === 'docs' ? 2.5 : 1.8} fill="#0284c7" />
                <circle cx="40" cy="28" r={hoveredDocsCluster === 'docs' ? 2.5 : 1.8} fill="#0284c7" />
              </g>

              {/* VFS Cluster */}
              <g
                role="button"
                tabIndex={0}
                onMouseEnter={() => setHoveredDocsCluster('vfs')}
                onFocus={() => setHoveredDocsCluster('vfs')}
                onBlur={() => setHoveredDocsCluster(null)}
                className="cursor-pointer focus-visible:outline-none"
              >
                <path
                  d="M94 12 L114 7 L126 19 L114 30 L98 24 Z M114 7 L114 30 M94 12 L126 19"
                  stroke={hoveredDocsCluster === 'vfs' ? '#16a34a' : '#86efac'}
                  strokeWidth={hoveredDocsCluster === 'vfs' ? 1.4 : 0.8}
                  fill={hoveredDocsCluster === 'vfs' ? 'rgba(74, 222, 128, 0.15)' : 'rgba(74, 222, 128, 0.04)'}
                  className="transition-all duration-150"
                />
                <circle cx="94" cy="12" r={hoveredDocsCluster === 'vfs' ? 2.5 : 1.8} fill="#16a34a" />
                <circle cx="114" cy="7" r={hoveredDocsCluster === 'vfs' ? 3.2 : 2.4} fill="#16a34a" />
                <circle cx="126" cy="19" r={hoveredDocsCluster === 'vfs' ? 2.5 : 1.8} fill="#16a34a" />
              </g>

              {/* Dynamic Trajectory Vector */}
              <path
                d="M44 9 C 80 4, 150 12, 190 22"
                stroke="#0284c7"
                strokeWidth="1.2"
                strokeDasharray="2 2"
                className="transition-all duration-150"
              />
              <circle cx="190" cy="22" r="2.5" fill="#0284c7" />
            </svg>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* TABLE A: QUERY RETRIEVAL TELEMETRY */}
      {/* ----------------------------------------------------------------- */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-neutral-900">
                Query Retrieval Telemetry
              </h3>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                {processedAnalytics.length} intent patterns
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Performance breakdown by intent pattern and retrieval endpoint.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <div className="relative shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search intent or endpoint..."
                value={analyticsSearch}
                onChange={(e) => setAnalyticsSearch(e.target.value)}
                className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
              />
            </div>

            <button
              onClick={() => toast.success('Exported query retrieval telemetry report')}
              className="h-8 inline-flex items-center rounded-full bg-neutral-100 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Export Report
            </button>

            <button
              onClick={() => setIsAnalyticsModalOpen(true)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
              title="Maximize Query Telemetry Table"
            >
              <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Telemetry Table */}
        <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
          <table className="w-full min-w-[650px] text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
              <tr>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'intent') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('intent'); setAnalyticsSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Query Intent</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'endpoint') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('endpoint'); setAnalyticsSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Endpoint</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'requests') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('requests'); setAnalyticsSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Requests</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'latency') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('latency'); setAnalyticsSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Avg Latency</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (analyticsSortCol === 'hitRate') setAnalyticsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setAnalyticsSortCol('hitRate'); setAnalyticsSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Hit Rate</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right font-medium text-neutral-500">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {processedAnalytics.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                  <td className="py-3 px-4 font-medium text-neutral-900">{item.intent}</td>
                  <td className="py-3 px-4 font-mono text-neutral-500">{item.endpoint}</td>
                  <td className="py-3 px-4 font-mono font-medium">{item.requests.toLocaleString()}</td>
                  <td className="py-3 px-4 font-mono text-neutral-600">{item.avgLatencyMs}ms</td>
                  <td className="py-3 px-4 font-mono">
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                      {item.hitRate}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-700 font-medium">
                    {item.confidence}
                  </td>
                </tr>
              ))}
              {processedAnalytics.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-400 text-xs italic">
                    No telemetry matches your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* TABLE B: MODEL USAGE & TOKEN ALLOCATION LOGS */}
      {/* ----------------------------------------------------------------- */}
      <div className="space-y-4 pt-4 border-t border-neutral-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-neutral-900">
                Model Usage & Token Allocation Logs
              </h3>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                {processedUsage.length} periods
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Detailed token consumption and billing breakdown across LLM models for {activeGroup.name}.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <div className="relative shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search model..."
                value={usageSearch}
                onChange={(e) => setUsageSearch(e.target.value)}
                className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
              />
            </div>

            <button
              onClick={() => toast.success('Downloaded invoice data (CSV)')}
              className="h-8 inline-flex items-center rounded-full bg-neutral-100 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Download CSV
            </button>

            <div ref={confirmResetUsage ? resetUsageBtnRef : undefined} className="shrink-0">
              {confirmResetUsage ? (
                <button
                  onClick={() => {
                    setConfirmResetUsage(false);
                    toast.success('Reset group usage counters');
                  }}
                  className="h-8 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Confirm Reset
                </button>
              ) : (
                <button
                  onClick={() => setConfirmResetUsage(true)}
                  className="h-8 inline-flex items-center rounded-full bg-neutral-200/80 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Reset Counters
                </button>
              )}
            </div>

            <button
              onClick={() => setIsUsageModalOpen(true)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
              title="Maximize Usage Table"
            >
              <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Usage Table */}
        <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
          <table className="w-full min-w-[650px] text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
              <tr>
                <th
                  onClick={() => {
                    if (usageSortCol === 'model') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('model'); setUsageSortDir('asc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Model</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'input') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('input'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Input Tokens</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'output') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('output'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Output Tokens</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'total') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('total'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Total Tokens</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (usageSortCol === 'spend') setUsageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    else { setUsageSortCol('spend'); setUsageSortDir('desc'); }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Total Spend</span>
                    <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right font-medium text-neutral-500">Billing Period</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {processedUsage.map((u) => (
                <tr key={u.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                  <td className="py-3 px-4 font-medium text-neutral-900">{u.model}</td>
                  <td className="py-3 px-4 font-mono text-neutral-600">
                    {u.inputTokens.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-600">
                    {u.outputTokens.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">
                    {u.totalTokens.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-900 font-semibold">
                    {u.spend}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-500">{u.date}</td>
                </tr>
              ))}
              {processedUsage.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-400 text-xs italic">
                    No usage logs match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULLSCREEN MAXIMIZE MODAL: TELEMETRY */}
      {mounted && isAnalyticsModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Query Retrieval Telemetry Full View
                </h3>
                <p className="text-xs text-neutral-500">
                  Complete intent pattern confidence, latency, and hit rate logs.
                </p>
              </div>
              <button
                onClick={() => setIsAnalyticsModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Query Intent</th>
                    <th className="py-3 px-4 font-medium">Endpoint</th>
                    <th className="py-3 px-4 font-medium">Requests</th>
                    <th className="py-3 px-4 font-medium">Avg Latency</th>
                    <th className="py-3 px-4 font-medium">Hit Rate</th>
                    <th className="py-3 px-4 text-right font-medium">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedAnalytics.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium text-neutral-900">{item.intent}</td>
                      <td className="py-3 px-4 font-mono text-neutral-500">{item.endpoint}</td>
                      <td className="py-3 px-4 font-mono font-medium">{item.requests.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{item.avgLatencyMs}ms</td>
                      <td className="py-3 px-4 font-mono text-emerald-700 font-semibold">{item.hitRate}</td>
                      <td className="py-3 px-4 text-right font-mono text-neutral-700">{item.confidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* FULLSCREEN MAXIMIZE MODAL: USAGE */}
      {mounted && isUsageModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Model Usage & Token Allocation Full Logs
                </h3>
                <p className="text-xs text-neutral-500">
                  Complete billing period token consumption metrics and spend attribution.
                </p>
              </div>
              <button
                onClick={() => setIsUsageModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Model</th>
                    <th className="py-3 px-4 font-medium">Input Tokens</th>
                    <th className="py-3 px-4 font-medium">Output Tokens</th>
                    <th className="py-3 px-4 font-medium">Total Tokens</th>
                    <th className="py-3 px-4 font-medium">Total Spend</th>
                    <th className="py-3 px-4 text-right font-medium">Billing Period</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedUsage.map((u) => (
                    <tr key={u.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium text-neutral-900">{u.model}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{u.inputTokens.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{u.outputTokens.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono font-medium text-neutral-900">{u.totalTokens.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-neutral-900">{u.spend}</td>
                      <td className="py-3 px-4 text-right font-mono text-neutral-500">{u.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
