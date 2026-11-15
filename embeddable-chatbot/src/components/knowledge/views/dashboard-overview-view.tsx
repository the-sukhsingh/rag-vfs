import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { TextMorph } from 'torph/react';
import {
  Filter,
  Calendar,
  Maximize2,
  Minimize2,
  X,
  Search,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ExternalLink,
  Sparkles,
  Layers,
  Cpu,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DocumentItem, GroupItem, ChatHistoryItem } from '../knowledge-data';
import { GlobeView } from '../globe-view';
import { ElegantFolderIcon } from '../knowledge-icons';
import { GroupTab } from './group-detail-view';
import { useAuth } from '@/lib/auth/auth-context';
import { authFetch } from '@/lib/auth/auth-fetch';
import {
  EMPTY_OVERVIEW_STATS,
  formatBucketLabel,
  formatCompact,
  formatCount,
  formatUSD,
  type OverviewStats,
} from '@/lib/telemetry/overview-stats';

export interface DashboardOverviewViewProps {
  documents: DocumentItem[];
  groups: GroupItem[];
  chats: ChatHistoryItem[];
  onSelectGroup: (groupId: string, tab?: GroupTab) => void;
}

export function DashboardOverviewView({
  documents,
  groups,
  chats,
  onSelectGroup,
}: DashboardOverviewViewProps) {
  // Global Filters
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterTimespan, setFilterTimespan] = useState<string>('30d');

  // Interactive Top Cards State (Zero-Flicker Continuous Hitbox Tracking + torph Morphing)
  const [hoveredQueryIdx, setHoveredQueryIdx] = useState<number | null>(null);
  const [hoveredSpendIdx, setHoveredSpendIdx] = useState<number | null>(null);
  const [hoveredTokenSegment, setHoveredTokenSegment] = useState<'prompt' | 'completion' | null>(null);
  const [hoveredDocsCluster, setHoveredDocsCluster] = useState<'docs' | 'pdf' | 'data' | 'query' | null>(null);

  // Real telemetry for the cards and the traffic globe
  const { user } = useAuth();
  const userId = user?.id || '';
  const [stats, setStats] = useState<OverviewStats>(EMPTY_OVERVIEW_STATS);
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const params = new URLSearchParams({ groupId: filterGroup, range: filterTimespan });
    authFetch(`/api/stats?${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.success) setStats(data.stats);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId, filterGroup, filterTimespan]);

  const totalTokens = stats.inputTokens + stats.outputTokens;
  const promptPct = totalTokens > 0 ? Math.round((stats.inputTokens / totalTokens) * 100) : 0;
  const completionPct = totalTokens > 0 ? 100 - promptPct : 0;
  const { clusters } = stats.vectors;

  // Bot Groups Table State
  const [groupSearch, setGroupSearch] = useState('');
  const [groupSortCol, setGroupSortCol] = useState<'name' | 'createdAt' | 'documentCount' | 'apiKeyCount' | 'tokens' | 'spend'>('tokens');
  const [groupSortDir, setGroupSortDir] = useState<'asc' | 'desc'>('desc');
  const [isGroupsModalOpen, setIsGroupsModalOpen] = useState(false);

  // Recent Conversations Table State
  const [chatSearch, setChatSearch] = useState('');
  const [chatTypeFilter, setChatTypeFilter] = useState<string>('all');
  const [chatSortCol, setChatSortCol] = useState<'name' | 'date' | 'type' | 'duration' | 'tokens' | 'spend' | 'status'>('date');
  const [chatSortDir, setChatSortDir] = useState<'asc' | 'desc'>('desc');
  const [isChatsModalOpen, setIsChatsModalOpen] = useState(false);

  // Accessibility & Focus Management Refs
  const groupsTriggerRef = useRef<HTMLButtonElement>(null);
  const chatsTriggerRef = useRef<HTMLButtonElement>(null);
  const groupsModalSearchRef = useRef<HTMLInputElement>(null);
  const chatsModalSearchRef = useRef<HTMLInputElement>(null);

  // Client mount tracking for portals
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock background scroll when any modal is open
  useEffect(() => {
    if (isGroupsModalOpen || isChatsModalOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isGroupsModalOpen, isChatsModalOpen]);

  // Focus search inputs when modals open
  useEffect(() => {
    if (isGroupsModalOpen) {
      const timer = setTimeout(() => {
        groupsModalSearchRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isGroupsModalOpen]);

  useEffect(() => {
    if (isChatsModalOpen) {
      const timer = setTimeout(() => {
        chatsModalSearchRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isChatsModalOpen]);

  // Global Escape key listener to dismiss modals and restore trigger focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isGroupsModalOpen) {
          setIsGroupsModalOpen(false);
          groupsTriggerRef.current?.focus();
        } else if (isChatsModalOpen) {
          setIsChatsModalOpen(false);
          chatsTriggerRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGroupsModalOpen, isChatsModalOpen]);

  // Trap focus inside modal dialogs
  const handleModalKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    onClose: () => void,
    triggerRef: React.RefObject<HTMLButtonElement | null>
  ) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      triggerRef.current?.focus();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = e.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  // Filtered & Sorted Groups
  const processedGroups = useMemo(() => {
    let result = filterGroup === 'all' ? [...groups] : groups.filter((g) => g.id === filterGroup);

    if (groupSearch.trim()) {
      const q = groupSearch.toLowerCase();
      result = result.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.slug.toLowerCase().includes(q) ||
          g.description?.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (groupSortCol) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'createdAt':
          cmp = a.createdAt.localeCompare(b.createdAt);
          break;
        case 'documentCount':
          cmp = a.documentCount - b.documentCount;
          break;
        case 'apiKeyCount':
          cmp = a.apiKeyCount - b.apiKeyCount;
          break;
        case 'tokens':
          cmp = a.tokensUsed - b.tokensUsed;
          break;
        case 'spend':
          cmp = a.totalSpend - b.totalSpend;
          break;
      }
      return groupSortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [groups, filterGroup, groupSearch, groupSortCol, groupSortDir]);

  // Filtered & Sorted Chats
  const processedChats = useMemo(() => {
    let result = [...chats];

    if (chatTypeFilter !== 'all') {
      result = result.filter((c) => c.type === chatTypeFilter);
    }

    if (chatSearch.trim()) {
      const q = chatSearch.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.userQuery.toLowerCase().includes(q) ||
          c.botReply?.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (chatSortCol) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'date':
          cmp = a.date.localeCompare(b.date);
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
        case 'duration':
          cmp = parseInt(a.duration) - parseInt(b.duration);
          break;
        case 'tokens':
          cmp = a.tokens - b.tokens;
          break;
        case 'spend':
          cmp = parseFloat(a.spend.replace('$', '')) - parseFloat(b.spend.replace('$', ''));
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
      }
      return chatSortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [chats, chatTypeFilter, chatSearch, chatSortCol, chatSortDir]);

  // Handlers for Column Sort
  const toggleGroupSort = (col: typeof groupSortCol) => {
    if (groupSortCol === col) {
      setGroupSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setGroupSortCol(col);
      setGroupSortDir('desc');
    }
  };

  const toggleChatSort = (col: typeof chatSortCol) => {
    if (chatSortCol === col) {
      setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setChatSortCol(col);
      setChatSortDir('desc');
    }
  };

  // Preview subsets (show top 3 on dashboard card)
  const previewGroups = processedGroups.slice(0, 3);
  const previewChats = processedChats.slice(0, 4);

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-10">
      {/* Top Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Platform Overview
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Real-time telemetry, document indexes, bot groups, and spend.
          </p>
        </div>

        {/* Filters on top right: Bot Group & Timespan using Shadcn Select */}
        <div className="flex items-center gap-2">
          {/* Bot Group Filter */}
          <Select value={filterGroup} onValueChange={setFilterGroup}>
            <SelectTrigger
              aria-label="Filter telemetry by Bot Group"
              className="h-8 rounded-full bg-neutral-100 hover:bg-neutral-200/60 border-none px-3 text-xs text-neutral-700 font-medium shadow-none focus:ring-2 focus:ring-neutral-900 gap-1.5 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:opacity-50 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Filter className="h-3 w-3 text-neutral-400 shrink-0" strokeWidth={1.5} />
                <SelectValue placeholder="All Groups" />
              </div>
            </SelectTrigger>
            <SelectContent align="end" className="rounded-2xl border border-neutral-200/70 shadow-lg text-xs bg-white">
              <SelectItem value="all" className="rounded-xl text-xs py-1.5 cursor-pointer">
                All Groups
              </SelectItem>
              {groups.map((g) => (
                <SelectItem key={g.id} value={g.id} className="rounded-xl text-xs py-1.5 cursor-pointer">
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Timespan Filter */}
          <Select value={filterTimespan} onValueChange={setFilterTimespan}>
            <SelectTrigger
              aria-label="Filter telemetry by Timespan"
              className="h-8 rounded-full bg-neutral-100 hover:bg-neutral-200/60 border-none px-3 text-xs text-neutral-700 font-medium shadow-none focus:ring-2 focus:ring-neutral-900 gap-1.5 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:opacity-50 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Calendar className="h-3 w-3 text-neutral-400 shrink-0" strokeWidth={1.5} />
                <SelectValue placeholder="Timespan" />
              </div>
            </SelectTrigger>
            <SelectContent align="end" className="rounded-2xl border border-neutral-200/70 shadow-lg text-xs bg-white">
              <SelectItem value="24h" className="rounded-xl text-xs py-1.5 cursor-pointer">Last 24 Hours</SelectItem>
              <SelectItem value="7d" className="rounded-xl text-xs py-1.5 cursor-pointer">Last 7 Days</SelectItem>
              <SelectItem value="30d" className="rounded-xl text-xs py-1.5 cursor-pointer">Last 30 Days</SelectItem>
              <SelectItem value="all" className="rounded-xl text-xs py-1.5 cursor-pointer">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 4 TOP CARDS: GLASSY VIBES, COLOR ACCENTS & FLICKER-FREE HOVER */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: Total Queries (Glassy Sky Blue Sparkline - Flicker Free) */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-sky-50/20 p-5 flex flex-col justify-between border border-sky-100/40 transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-sky-800/70 whitespace-nowrap shrink-0">
                Total Queries
              </span>
              {/* Fixed-height inspection indicator prevents header jumping/flickering */}
              <div className="h-5 flex items-center shrink-0">
                {hoveredQueryIdx !== null && stats.queryTrend[hoveredQueryIdx] ? (
                  <span className="text-[10px] font-mono font-medium text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {formatBucketLabel(stats.queryTrend[hoveredQueryIdx].start, stats.hourly)}: {formatCount(stats.queryTrend[hoveredQueryIdx].value)}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">{stats.periodLabel}</span>
                )}
              </div>
            </div>
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredQueryIdx !== null && stats.queryTrend[hoveredQueryIdx]
                  ? formatCount(stats.queryTrend[hoveredQueryIdx].value)
                  : formatCount(stats.totalQueries)}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {filterGroup === 'all' ? 'Across all bot groups' : 'In the selected bot group'}
            </p>
          </div>

          {/* Continuous Hitbox Sparkline: parent catches mouseleave, zero-gap child hitboxes eliminate flicker, keyboard navigable */}
          <div
            onMouseLeave={() => setHoveredQueryIdx(null)}
            className="mt-4 relative flex items-end h-10 w-full pt-2 cursor-pointer"
          >
            {stats.queryTrend.map((item, idx) => {
              const isHovered = hoveredQueryIdx === idx;
              const label = formatBucketLabel(item.start, stats.hourly);
              return (
                <div
                  key={item.start}
                  role="button"
                  tabIndex={0}
                  aria-label={`${label}: ${formatCount(item.value)} queries`}
                  onMouseEnter={() => setHoveredQueryIdx(idx)}
                  onFocus={() => setHoveredQueryIdx(idx)}
                  onBlur={() => setHoveredQueryIdx(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setHoveredQueryIdx(Math.min(stats.queryTrend.length - 1, idx + 1));
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setHoveredQueryIdx(Math.max(0, idx - 1));
                    }
                  }}
                  className="relative flex-1 h-full flex items-end px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-sm"
                >
                  {/* Floating Glass Tooltip */}
                  {isHovered && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 rounded-md bg-neutral-900/95 backdrop-blur-sm px-1.5 py-0.5 text-[9px] font-mono text-sky-200 whitespace-nowrap pointer-events-none shadow-sm">
                      {formatCount(item.value)}
                    </div>
                  )}
                  {/* Bar with Sky-Blue Gradient - Clean, no glow shadow */}
                  <div
                    style={{ height: `${Math.max(item.pct, 4)}%` }}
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
        <div className="rounded-2xl bg-gradient-to-b from-white to-violet-50/20 p-5 flex flex-col justify-between border border-violet-100/40 transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-violet-800/70 whitespace-nowrap shrink-0">
                Tokens Consumed
              </span>
              <div className="h-5 flex items-center shrink-0">
                {hoveredTokenSegment === 'prompt' ? (
                  <span className="text-[10px] font-mono font-medium text-violet-700 bg-violet-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Prompt · {promptPct}%
                  </span>
                ) : hoveredTokenSegment === 'completion' ? (
                  <span className="text-[10px] font-mono font-medium text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Output · {completionPct}%
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">{stats.periodLabel}</span>
                )}
              </div>
            </div>
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredTokenSegment === 'prompt'
                  ? formatCompact(stats.inputTokens)
                  : hoveredTokenSegment === 'completion'
                  ? formatCompact(stats.outputTokens)
                  : formatCompact(totalTokens)}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {hoveredTokenSegment === 'prompt'
                ? `Prompt context pool · ${promptPct}%`
                : hoveredTokenSegment === 'completion'
                ? `Generation output pool · ${completionPct}%`
                : totalTokens === 0
                ? 'No token usage in this period'
                : 'Input context & generation tokens'}
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {/* Continuous Horizontal Bar Chart with Glassy Accents */}
            <div
              onMouseLeave={() => setHoveredTokenSegment(null)}
              className="relative flex h-3.5 w-full rounded-full bg-neutral-100 p-0.5 overflow-hidden cursor-pointer"
            >
              {/* Prompt Segment: Soft Violet (82.4%) - Clean, no glow shadow */}
              <div
                role="button"
                tabIndex={0}
                aria-label={`Prompt Context: ${formatCompact(stats.inputTokens)} tokens (${promptPct}%)`}
                style={{ width: `${promptPct}%` }}
                onMouseEnter={() => setHoveredTokenSegment('prompt')}
                onFocus={() => setHoveredTokenSegment('prompt')}
                onBlur={() => setHoveredTokenSegment(null)}
                className={`h-full rounded-l-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  hoveredTokenSegment === 'prompt'
                    ? 'bg-violet-600'
                    : hoveredTokenSegment === 'completion'
                    ? 'bg-violet-300/60'
                    : 'bg-violet-500/90'
                }`}
                title={`Prompt Context: ${formatCompact(stats.inputTokens)} tokens`}
              />
              {/* Completion Segment: Soft Emerald (17.6%) - Clean, no glow shadow */}
              <div
                role="button"
                tabIndex={0}
                aria-label={`Completion Output: ${formatCompact(stats.outputTokens)} tokens (${completionPct}%)`}
                style={{ width: `${completionPct}%` }}
                onMouseEnter={() => setHoveredTokenSegment('completion')}
                onFocus={() => setHoveredTokenSegment('completion')}
                onBlur={() => setHoveredTokenSegment(null)}
                className={`h-full rounded-r-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  hoveredTokenSegment === 'completion'
                    ? 'bg-emerald-600'
                    : hoveredTokenSegment === 'prompt'
                    ? 'bg-emerald-300/60'
                    : 'bg-emerald-500/90'
                }`}
                title={`Completions: ${formatCompact(stats.outputTokens)} tokens`}
              />
            </div>

            {/* Metrics Legend with Glassy Indicator Dots & Interactive Focus/Click */}
            <div className="flex items-center justify-between text-[10px] font-mono pt-0.5">
              <button
                type="button"
                onClick={() => setHoveredTokenSegment(hoveredTokenSegment === 'prompt' ? null : 'prompt')}
                onMouseEnter={() => setHoveredTokenSegment('prompt')}
                onMouseLeave={() => setHoveredTokenSegment(null)}
                onFocus={() => setHoveredTokenSegment('prompt')}
                onBlur={() => setHoveredTokenSegment(null)}
                className="flex items-center gap-1.5 text-violet-700 hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded px-1 py-0.5 transition-colors cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                Prompt: {formatCompact(stats.inputTokens)}
              </button>
              <button
                type="button"
                onClick={() => setHoveredTokenSegment(hoveredTokenSegment === 'completion' ? null : 'completion')}
                onMouseEnter={() => setHoveredTokenSegment('completion')}
                onMouseLeave={() => setHoveredTokenSegment(null)}
                onFocus={() => setHoveredTokenSegment('completion')}
                onBlur={() => setHoveredTokenSegment(null)}
                className="flex items-center gap-1.5 text-emerald-700 hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-1 py-0.5 transition-colors cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Output: {formatCompact(stats.outputTokens)}
              </button>
            </div>
          </div>
        </div>

        {/* CARD 3: Total Spend (Glassy Warm Amber Sparkline - Flicker Free) */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-amber-50/20 p-5 flex flex-col justify-between border border-amber-100/40 transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-amber-800/70 whitespace-nowrap shrink-0">
                Total Spend
              </span>
              <div className="h-5 flex items-center shrink-0">
                {hoveredSpendIdx !== null && stats.spendTrend[hoveredSpendIdx] ? (
                  <span className="text-[10px] font-mono font-medium text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {formatBucketLabel(stats.spendTrend[hoveredSpendIdx].start, stats.hourly)}: {formatUSD(stats.spendTrend[hoveredSpendIdx].value)}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">{stats.periodLabel}</span>
                )}
              </div>
            </div>
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredSpendIdx !== null && stats.spendTrend[hoveredSpendIdx]
                  ? formatUSD(stats.spendTrend[hoveredSpendIdx].value)
                  : formatUSD(stats.totalSpendUSD)}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              Billed to workspace credits
            </p>
          </div>

          {/* Continuous Hitbox Sparkline: Parent catches mouseleave, zero gap eliminate flicker, keyboard navigable */}
          <div
            onMouseLeave={() => setHoveredSpendIdx(null)}
            className="mt-4 relative flex items-end h-10 w-full pt-2 cursor-pointer"
          >
            {stats.spendTrend.map((item, idx) => {
              const isHovered = hoveredSpendIdx === idx;
              const label = formatBucketLabel(item.start, stats.hourly);
              return (
                <div
                  key={item.start}
                  role="button"
                  tabIndex={0}
                  aria-label={`${label}: ${formatUSD(item.value)} spend`}
                  onMouseEnter={() => setHoveredSpendIdx(idx)}
                  onFocus={() => setHoveredSpendIdx(idx)}
                  onBlur={() => setHoveredSpendIdx(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setHoveredSpendIdx(Math.min(stats.spendTrend.length - 1, idx + 1));
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setHoveredSpendIdx(Math.max(0, idx - 1));
                    }
                  }}
                  className="relative flex-1 h-full flex items-end px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
                >
                  {/* Floating Glass Tooltip */}
                  {isHovered && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 rounded-md bg-neutral-900/95 backdrop-blur-sm px-1.5 py-0.5 text-[9px] font-mono text-amber-200 whitespace-nowrap pointer-events-none shadow-sm">
                      {formatUSD(item.value)}
                    </div>
                  )}
                  {/* Bar with Amber Gradient - Clean, no glow shadow */}
                  <div
                    style={{ height: `${Math.max(item.pct, 4)}%` }}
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

        {/* CARD 4: Vector Documents (Rethought Latent Vector Space Topology) */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-emerald-50/20 p-5 flex flex-col justify-between border border-emerald-100/40 transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-800/70 whitespace-nowrap shrink-0">
                Vector Documents
              </span>
              <div className="h-5 flex items-center gap-1.5 shrink-0">
                {hoveredDocsCluster === 'docs' ? (
                  <span className="text-[10px] font-mono font-medium text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Text · {formatCount(clusters.docs)}c
                  </span>
                ) : hoveredDocsCluster === 'pdf' ? (
                  <span className="text-[10px] font-mono font-medium text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    PDF · {formatCount(clusters.pdf)}c
                  </span>
                ) : hoveredDocsCluster === 'data' ? (
                  <span className="text-[10px] font-mono font-medium text-violet-700 bg-violet-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Data · {formatCount(clusters.data)}c
                  </span>
                ) : hoveredDocsCluster === 'query' ? (
                  <span className="text-[10px] font-mono font-medium text-neutral-800 bg-neutral-200/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    Query · {stats.vectors.dimensions}D
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                        stats.vectors.files > 0 && stats.vectors.indexedFiles === stats.vectors.files
                          ? 'bg-emerald-500'
                          : 'bg-neutral-300'
                      }`}
                    />
                    <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">
                      {stats.vectors.files === 0
                        ? 'No files yet'
                        : `${stats.vectors.indexedFiles}/${stats.vectors.files} indexed`}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredDocsCluster === 'docs'
                  ? `${formatCount(clusters.docs)} Chunks`
                  : hoveredDocsCluster === 'pdf'
                  ? `${formatCount(clusters.pdf)} Chunks`
                  : hoveredDocsCluster === 'data'
                  ? `${formatCount(clusters.data)} Chunks`
                  : hoveredDocsCluster === 'query'
                  ? stats.avgVerificationScore !== null
                    ? `${stats.avgVerificationScore}% Verified`
                    : 'No queries'
                  : `${stats.vectors.files} Files`}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {hoveredDocsCluster === 'docs'
                ? 'Markdown & plain-text partitions'
                : hoveredDocsCluster === 'pdf'
                ? 'Text extracted from PDF uploads'
                : hoveredDocsCluster === 'data'
                ? 'JSON & CSV slices'
                : hoveredDocsCluster === 'query'
                ? 'Average verification score of answers'
                : `${formatCount(stats.vectors.chunks)} Chunks • ${stats.vectors.dimensions}-D Vector Space`}
            </p>
          </div>

          {/* Interactive Latent Vector Space Topology (Clean Technical Linework, Semantic Clusters & Retrieval Vector) */}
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
              {/* Subtle Coordinate System Grid Lines */}
              <line x1="4" y1="20" x2="236" y2="20" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="3 3" />
              <line x1="120" y1="4" x2="120" y2="36" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="3 3" />
              {/* Coordinate Origin Crosshair */}
              <path d="M117 20h6M120 17v6" stroke="#cbd5e1" strokeWidth="1" />

              {/* CLUSTER 1: Docs Cluster (Sky Blue) */}
              <g
                role="button"
                tabIndex={0}
                aria-label={`Text documents cluster: ${clusters.docs} chunks`}
                onMouseEnter={() => setHoveredDocsCluster('docs')}
                onFocus={() => setHoveredDocsCluster('docs')}
                onBlur={() => setHoveredDocsCluster(null)}
                className="cursor-pointer focus-visible:outline-none"
              >
                <path
                  d="M26 15 L44 9 L58 22 L40 28 Z M44 9 L40 28"
                  stroke={hoveredDocsCluster === 'docs' ? '#0284c7' : '#7dd3fc'}
                  strokeWidth={hoveredDocsCluster === 'docs' ? 1.4 : 0.8}
                  strokeOpacity={hoveredDocsCluster === 'docs' ? 1 : 0.6}
                  fill={hoveredDocsCluster === 'docs' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(56, 189, 248, 0.04)'}
                  className="transition-all duration-150"
                />
                <circle cx="26" cy="15" r={hoveredDocsCluster === 'docs' ? 2.5 : 1.8} fill="#0284c7" className="transition-all duration-150" />
                <circle cx="44" cy="9" r={hoveredDocsCluster === 'docs' ? 3 : 2.2} fill="#0284c7" className="transition-all duration-150" />
                <circle cx="58" cy="22" r={hoveredDocsCluster === 'docs' ? 2.5 : 1.8} fill="#0284c7" className="transition-all duration-150" />
                <circle cx="40" cy="28" r={hoveredDocsCluster === 'docs' ? 2.5 : 1.8} fill="#0284c7" className="transition-all duration-150" />
              </g>

              {/* CLUSTER 2: Core VFS (Emerald) - Center Centroid */}
              <g
                role="button"
                tabIndex={0}
                aria-label={`PDF cluster: ${clusters.pdf} chunks`}
                onMouseEnter={() => setHoveredDocsCluster('pdf')}
                onFocus={() => setHoveredDocsCluster('pdf')}
                onBlur={() => setHoveredDocsCluster(null)}
                className="cursor-pointer focus-visible:outline-none"
              >
                <path
                  d="M94 12 L114 7 L126 19 L114 30 L98 24 Z M114 7 L114 30 M94 12 L126 19"
                  stroke={hoveredDocsCluster === 'pdf' ? '#16a34a' : '#86efac'}
                  strokeWidth={hoveredDocsCluster === 'pdf' ? 1.4 : 0.8}
                  strokeOpacity={hoveredDocsCluster === 'pdf' ? 1 : 0.6}
                  fill={hoveredDocsCluster === 'pdf' ? 'rgba(74, 222, 128, 0.15)' : 'rgba(74, 222, 128, 0.04)'}
                  className="transition-all duration-150"
                />
                <circle cx="94" cy="12" r={hoveredDocsCluster === 'pdf' ? 2.5 : 1.8} fill="#16a34a" className="transition-all duration-150" />
                <circle cx="114" cy="7" r={hoveredDocsCluster === 'pdf' ? 3.2 : 2.4} fill="#16a34a" className="transition-all duration-150" />
                <circle cx="126" cy="19" r={hoveredDocsCluster === 'pdf' ? 2.5 : 1.8} fill="#16a34a" className="transition-all duration-150" />
                <circle cx="114" cy="30" r={hoveredDocsCluster === 'pdf' ? 2.5 : 1.8} fill="#16a34a" className="transition-all duration-150" />
                <circle cx="98" cy="24" r={hoveredDocsCluster === 'pdf' ? 2.5 : 1.8} fill="#16a34a" className="transition-all duration-150" />
              </g>

              {/* CLUSTER 3: API Specs (Violet) - Right */}
              <g
                role="button"
                tabIndex={0}
                aria-label={`Data files cluster: ${clusters.data} chunks`}
                onMouseEnter={() => setHoveredDocsCluster('data')}
                onFocus={() => setHoveredDocsCluster('data')}
                onBlur={() => setHoveredDocsCluster(null)}
                className="cursor-pointer focus-visible:outline-none"
              >
                <path
                  d="M164 16 L182 10 L196 22 L176 29 Z M182 10 L176 29"
                  stroke={hoveredDocsCluster === 'data' ? '#7c3aed' : '#c4b5fd'}
                  strokeWidth={hoveredDocsCluster === 'data' ? 1.4 : 0.8}
                  strokeOpacity={hoveredDocsCluster === 'data' ? 1 : 0.6}
                  fill={hoveredDocsCluster === 'data' ? 'rgba(167, 139, 250, 0.15)' : 'rgba(167, 139, 250, 0.04)'}
                  className="transition-all duration-150"
                />
                <circle cx="164" cy="16" r={hoveredDocsCluster === 'data' ? 2.5 : 1.8} fill="#7c3aed" className="transition-all duration-150" />
                <circle cx="182" cy="10" r={hoveredDocsCluster === 'data' ? 3 : 2.2} fill="#7c3aed" className="transition-all duration-150" />
                <circle cx="196" cy="22" r={hoveredDocsCluster === 'data' ? 2.5 : 1.8} fill="#7c3aed" className="transition-all duration-150" />
                <circle cx="176" cy="29" r={hoveredDocsCluster === 'data' ? 2.5 : 1.8} fill="#7c3aed" className="transition-all duration-150" />
              </g>

              {/* Cosine Retrieval Query Vector (Dashed Ray with Arrowhead) */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Retrieval query vector"
                onMouseEnter={() => setHoveredDocsCluster('query')}
                onFocus={() => setHoveredDocsCluster('query')}
                onBlur={() => setHoveredDocsCluster(null)}
                className="cursor-pointer focus-visible:outline-none"
              >
                <line
                  x1="148"
                  y1="34"
                  x2="128"
                  y2="21"
                  stroke={hoveredDocsCluster === 'query' ? '#0f172a' : '#94a3b8'}
                  strokeWidth={hoveredDocsCluster === 'query' ? 1.5 : 1}
                  strokeDasharray="2.5 2"
                  className="transition-all duration-150"
                />
                <circle cx="148" cy="34" r={hoveredDocsCluster === 'query' ? 2.8 : 2} fill={hoveredDocsCluster === 'query' ? '#0f172a' : '#64748b'} />
                <path
                  d="M127 20 L133 21.5 L129.5 25 Z"
                  fill={hoveredDocsCluster === 'query' ? '#0f172a' : '#94a3b8'}
                />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* GLOBAL TRAFFIC VIEW: MINIMAL AREA-WISE TABLE WITH GLASSY BARS */}
      {/* ==================================================================== */}
      <GlobeView traffic={stats.traffic} />

      {/* ==================================================================== */}
      {/* BOT GROUPS TABLE (SLEEK, ELEGANT, SORTABLE, MAXIMIZABLE MODAL) */}
      {/* ==================================================================== */}
      <div className="rounded-3xl bg-neutral-50/80 p-6 space-y-4">
        {/* Table Header Row with Title, Search, and Maximize Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-semibold tracking-tight text-neutral-900">
              Bot Groups Directory
            </h3>
            <span className="rounded-full bg-neutral-200/80 px-2 py-0.5 text-[10px] font-mono text-neutral-700">
              {processedGroups.length} configured
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Search */}
            <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-neutral-600 border border-neutral-200/60 shadow-xs focus-within:ring-2 focus-within:ring-neutral-900">
              <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
              <input
                type="text"
                aria-label="Filter groups"
                placeholder="Filter groups..."
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                className="bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none w-28 sm:w-36"
              />
              {groupSearch && (
                <button
                  onClick={() => setGroupSearch('')}
                  aria-label="Clear group filter"
                  className="text-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Maximize Icon Button */}
            <button
              ref={groupsTriggerRef}
              onClick={() => setIsGroupsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-white p-2 text-neutral-600 hover:bg-neutral-900 hover:text-white transition-colors duration-150 border border-neutral-200/60 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 cursor-pointer"
              title="Maximize Bot Groups table"
              aria-label="Maximize Bot Groups table"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Sleek, Clean Table Container */}
        <div className="rounded-2xl bg-white overflow-hidden shadow-xs border border-neutral-100">
          <table className="w-full text-left text-xs" aria-label="Bot Groups Table">
            <thead className="bg-neutral-50/80 text-neutral-500 border-b border-neutral-100">
              <tr>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={groupSortCol === 'name' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleGroupSort('name')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGroupSort('name');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center gap-1">
                    <span>Group Name</span>
                    {groupSortCol === 'name' ? (
                      groupSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={groupSortCol === 'createdAt' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleGroupSort('createdAt')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGroupSort('createdAt');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center gap-1">
                    <span>Date Created</span>
                    {groupSortCol === 'createdAt' ? (
                      groupSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={groupSortCol === 'documentCount' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleGroupSort('documentCount')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGroupSort('documentCount');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Docs</span>
                    {groupSortCol === 'documentCount' ? (
                      groupSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={groupSortCol === 'apiKeyCount' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleGroupSort('apiKeyCount')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGroupSort('apiKeyCount');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Keys</span>
                    {groupSortCol === 'apiKeyCount' ? (
                      groupSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={groupSortCol === 'tokens' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleGroupSort('tokens')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGroupSort('tokens');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Tokens</span>
                    {groupSortCol === 'tokens' ? (
                      groupSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={groupSortCol === 'spend' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleGroupSort('spend')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGroupSort('spend');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Spend</span>
                    {groupSortCol === 'spend' ? (
                      groupSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-4 text-right font-medium">Quick Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {previewGroups.map((group, idx) => {
                const folderColors: Array<'blue' | 'green' | 'pink' | 'orange'> = [
                  'blue',
                  'green',
                  'pink',
                  'orange',
                ];
                const folderColor = folderColors[idx % folderColors.length];

                return (
                  <tr
                    key={group.id}
                    tabIndex={0}
                    role="link"
                    aria-label={`Open bot group ${group.name}`}
                    onClick={() => onSelectGroup(group.id, 'docs')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectGroup(group.id, 'docs');
                      }
                    }}
                    className="cursor-pointer hover:bg-neutral-50/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                  >
                    <td className="py-3.5 px-4 font-medium">
                      <div className="flex items-center gap-2.5">
                        <ElegantFolderIcon color={folderColor} />
                        <div className="flex flex-col">
                          <span className="text-neutral-900 font-medium">{group.name}</span>
                          <span className="text-[10px] font-mono text-neutral-400">
                            /{group.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-500 font-mono text-[11px]">
                      {group.createdAt}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right text-neutral-600">
                      {group.documentCount}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right text-neutral-600">
                      {group.apiKeyCount}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right text-neutral-900">
                      {group.tokensFormatted}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-right text-neutral-900">
                      {group.spendFormatted}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 hover:bg-neutral-900 hover:text-white px-3 py-1 text-[11px] font-medium text-neutral-800 transition-colors duration-150">
                        <span>Open</span>
                        <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer info: preview count and button to maximize */}
        <div className="flex items-center justify-between text-xs text-neutral-400 pt-1 px-1">
          <span>
            Showing {previewGroups.length} of {processedGroups.length} groups
          </span>
          <button
            onClick={() => setIsGroupsModalOpen(true)}
            className="text-neutral-600 hover:text-neutral-900 font-medium hover:underline flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded px-1"
          >
            <span>View all in full screen</span>
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* RECENT CONVERSATIONS TABLE (SLEEK, FILTERABLE, SORTABLE, MAXIMIZABLE) */}
      {/* ==================================================================== */}
      <div className="rounded-3xl bg-neutral-50/80 p-6 space-y-4">
        {/* Table Header Row with Title, Search, Type Filter, and Maximize */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-semibold tracking-tight text-neutral-900">
              Recent Conversations
            </h3>
            <span className="rounded-full bg-neutral-200/80 px-2 py-0.5 text-[10px] font-mono text-neutral-700">
              {processedChats.length} sessions
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Type Filter with Shadcn Select */}
            <Select value={chatTypeFilter} onValueChange={setChatTypeFilter}>
              <SelectTrigger
                aria-label="Filter conversations by channel"
                className="h-8 rounded-full bg-white hover:bg-neutral-50 border border-neutral-200/60 px-3 text-xs text-neutral-700 font-medium shadow-xs focus:ring-2 focus:ring-neutral-900 gap-1.5 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:opacity-50 cursor-pointer"
              >
                <SelectValue placeholder="All Channels" />
              </SelectTrigger>
              <SelectContent align="end" className="rounded-2xl border border-neutral-200/70 shadow-lg text-xs bg-white">
                <SelectItem value="all" className="rounded-xl text-xs py-1.5 cursor-pointer">All Channels</SelectItem>
                <SelectItem value="web-embed" className="rounded-xl text-xs py-1.5 cursor-pointer">Web Embed</SelectItem>
                <SelectItem value="api-request" className="rounded-xl text-xs py-1.5 cursor-pointer">API Request</SelectItem>
                <SelectItem value="sdk-widget" className="rounded-xl text-xs py-1.5 cursor-pointer">SDK Widget</SelectItem>
              </SelectContent>
            </Select>

            {/* Live Search */}
            <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-neutral-600 border border-neutral-200/60 shadow-xs focus-within:ring-2 focus-within:ring-neutral-900">
              <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
              <input
                type="text"
                aria-label="Filter conversations"
                placeholder="Filter chats..."
                value={chatSearch}
                onChange={(e) => setChatSearch(e.target.value)}
                className="bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none w-28 sm:w-36"
              />
              {chatSearch && (
                <button
                  onClick={() => setChatSearch('')}
                  aria-label="Clear chat filter"
                  className="text-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Maximize Icon Button */}
            <button
              ref={chatsTriggerRef}
              onClick={() => setIsChatsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-white p-2 text-neutral-600 hover:bg-neutral-900 hover:text-white transition-colors duration-150 border border-neutral-200/60 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 cursor-pointer"
              title="Maximize Conversations table"
              aria-label="Maximize Conversations table"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Sleek, Clean Table Container */}
        <div className="rounded-2xl bg-white overflow-hidden shadow-xs border border-neutral-100">
          <table className="w-full text-left text-xs" aria-label="Recent Conversations Table">
            <thead className="bg-neutral-50/80 text-neutral-500 border-b border-neutral-100">
              <tr>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={chatSortCol === 'name' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleChatSort('name')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleChatSort('name');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center gap-1">
                    <span>Session</span>
                    {chatSortCol === 'name' ? (
                      chatSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={chatSortCol === 'date' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleChatSort('date')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleChatSort('date');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center gap-1">
                    <span>Date & Time</span>
                    {chatSortCol === 'date' ? (
                      chatSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={chatSortCol === 'type' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleChatSort('type')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleChatSort('type');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center gap-1">
                    <span>Channel</span>
                    {chatSortCol === 'type' ? (
                      chatSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={chatSortCol === 'duration' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleChatSort('duration')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleChatSort('duration');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Duration</span>
                    {chatSortCol === 'duration' ? (
                      chatSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={chatSortCol === 'tokens' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleChatSort('tokens')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleChatSort('tokens');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Tokens</span>
                    {chatSortCol === 'tokens' ? (
                      chatSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th
                  tabIndex={0}
                  role="columnheader"
                  aria-sort={chatSortCol === 'spend' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  onClick={() => toggleChatSort('spend')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleChatSort('spend');
                    }
                  }}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Spend</span>
                    {chatSortCol === 'spend' ? (
                      chatSortDir === 'asc' ? (
                        <ChevronUp className="h-3 w-3 text-neutral-900" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-neutral-900" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-4 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {previewChats.map((chat) => (
                <tr
                  key={chat.id}
                  tabIndex={0}
                  role="row"
                  className="hover:bg-neutral-50/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-neutral-900">{chat.name}</span>
                      <span className="text-[11px] text-neutral-500 font-mono truncate max-w-xs">
                        {chat.userQuery}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-neutral-500 font-mono text-[11px]">
                    {chat.date}
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border ${
                        chat.type === 'web-embed'
                          ? 'bg-sky-50 text-sky-700 border-sky-200/60'
                          : chat.type === 'api-request'
                          ? 'bg-violet-50 text-violet-700 border-violet-200/60'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                      }`}
                    >
                      {chat.type}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-right text-neutral-600">
                    {chat.duration}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-right text-neutral-900">
                    {chat.tokens.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-medium text-right text-neutral-900">
                    {chat.spend}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-2.5 py-0.5 text-[10px] font-mono">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {chat.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer info: preview count and button to maximize */}
        <div className="flex items-center justify-between text-xs text-neutral-400 pt-1 px-1">
          <span>
            Showing {previewChats.length} of {processedChats.length} sessions
          </span>
          <button
            onClick={() => setIsChatsModalOpen(true)}
            className="text-neutral-600 hover:text-neutral-900 font-medium hover:underline flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded px-1"
          >
            <span>View all in full screen</span>
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODAL 1: FULL-SCREEN MAXIMIZED BOT GROUPS DIRECTORY */}
      {/* ==================================================================== */}
      {mounted && isGroupsModalOpen && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsGroupsModalOpen(false);
              groupsTriggerRef.current?.focus();
            }
          }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 lg:p-8"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bot-groups-modal-title"
            tabIndex={-1}
            onKeyDown={(e) => handleModalKeyDown(e, () => setIsGroupsModalOpen(false), groupsTriggerRef)}
            className="relative w-full h-full max-w-7xl max-h-[90vh] bg-white rounded-3xl p-6 sm:p-8 flex flex-col overflow-hidden shadow-2xl border border-neutral-100 outline-none"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-6 border-b border-neutral-100">
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="bot-groups-modal-title" className="text-xl font-semibold tracking-tight text-neutral-900">
                    Bot Groups Directory
                  </h2>
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-mono text-neutral-700">
                    {processedGroups.length} configured
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  Full multi-cluster bot directories with scoping, API keys, and model usage.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-2 text-xs text-neutral-600 focus-within:ring-2 focus-within:ring-neutral-900">
                  <Search className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
                  <input
                    ref={groupsModalSearchRef}
                    type="text"
                    aria-label="Search all groups"
                    placeholder="Search all groups..."
                    value={groupSearch}
                    onChange={(e) => setGroupSearch(e.target.value)}
                    className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-48 sm:w-64"
                  />
                  {groupSearch && (
                    <button
                      onClick={() => setGroupSearch('')}
                      aria-label="Clear group filter"
                      className="text-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Close Button with ESC badge */}
                <div className="flex items-center gap-2">
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-neutral-400 bg-neutral-100 rounded border border-neutral-200">
                    ESC
                  </kbd>
                  <button
                    onClick={() => {
                      setIsGroupsModalOpen(false);
                      groupsTriggerRef.current?.focus();
                    }}
                    className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 transition-colors cursor-pointer"
                    title="Close (Esc)"
                    aria-label="Close Bot Groups full-screen view"
                  >
                    <X className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Table Area (Scrollable with all rows) */}
            <div className="flex-1 overflow-y-auto mt-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full text-left text-xs" aria-label="Maximized Bot Groups Table">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0 z-10 border-b border-neutral-200/60">
                  <tr>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={groupSortCol === 'name' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleGroupSort('name')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleGroupSort('name');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center gap-1">
                        <span>Group Name</span>
                        {groupSortCol === 'name' ? (
                          groupSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={groupSortCol === 'createdAt' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleGroupSort('createdAt')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleGroupSort('createdAt');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center gap-1">
                        <span>Date Created</span>
                        {groupSortCol === 'createdAt' ? (
                          groupSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={groupSortCol === 'documentCount' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleGroupSort('documentCount')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleGroupSort('documentCount');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Documents</span>
                        {groupSortCol === 'documentCount' ? (
                          groupSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={groupSortCol === 'apiKeyCount' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleGroupSort('apiKeyCount')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleGroupSort('apiKeyCount');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>API Keys</span>
                        {groupSortCol === 'apiKeyCount' ? (
                          groupSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={groupSortCol === 'tokens' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleGroupSort('tokens')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleGroupSort('tokens');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Tokens Used</span>
                        {groupSortCol === 'tokens' ? (
                          groupSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={groupSortCol === 'spend' ? (groupSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleGroupSort('spend')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleGroupSort('spend');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Total Spend</span>
                        {groupSortCol === 'spend' ? (
                          groupSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th className="py-3 px-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedGroups.map((group, idx) => {
                    const folderColors: Array<'blue' | 'green' | 'pink' | 'orange'> = [
                      'blue',
                      'green',
                      'pink',
                      'orange',
                    ];
                    const folderColor = folderColors[idx % folderColors.length];

                    return (
                      <tr
                        key={group.id}
                        tabIndex={0}
                        role="link"
                        aria-label={`Open bot group ${group.name}`}
                        onClick={() => {
                          setIsGroupsModalOpen(false);
                          groupsTriggerRef.current?.focus();
                          onSelectGroup(group.id, 'docs');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setIsGroupsModalOpen(false);
                            groupsTriggerRef.current?.focus();
                            onSelectGroup(group.id, 'docs');
                          }
                        }}
                        className="cursor-pointer hover:bg-neutral-50/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                      >
                        <td className="py-4 px-4 font-medium">
                          <div className="flex items-center gap-3">
                            <ElegantFolderIcon color={folderColor} />
                            <div className="flex flex-col">
                              <span className="text-neutral-900 font-medium text-sm">
                                {group.name}
                              </span>
                              <span className="text-xs text-neutral-500 max-w-md truncate">
                                {group.description}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-neutral-500 font-mono">
                          {group.createdAt}
                        </td>
                        <td className="py-4 px-4 font-mono text-right text-neutral-700">
                          {group.documentCount}
                        </td>
                        <td className="py-4 px-4 font-mono text-right text-neutral-700">
                          {group.apiKeyCount}
                        </td>
                        <td className="py-4 px-4 font-mono text-right text-neutral-900 font-medium">
                          {group.tokensFormatted}
                        </td>
                        <td className="py-4 px-4 font-mono font-semibold text-right text-neutral-900">
                          {group.spendFormatted}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors">
                            <span>Open</span>
                            <ExternalLink className="h-3 w-3" />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: FULL-SCREEN MAXIMIZED RECENT CONVERSATIONS HISTORY */}
      {/* ==================================================================== */}
      {mounted && isChatsModalOpen && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsChatsModalOpen(false);
              chatsTriggerRef.current?.focus();
            }
          }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 lg:p-8"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="chats-modal-title"
            tabIndex={-1}
            onKeyDown={(e) => handleModalKeyDown(e, () => setIsChatsModalOpen(false), chatsTriggerRef)}
            className="relative w-full h-full max-w-7xl max-h-[90vh] bg-white rounded-3xl p-6 sm:p-8 flex flex-col overflow-hidden shadow-2xl border border-neutral-100 outline-none"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-6 border-b border-neutral-100">
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="chats-modal-title" className="text-xl font-semibold tracking-tight text-neutral-900">
                    Conversations History & Telemetry
                  </h2>
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-mono text-neutral-700">
                    {processedChats.length} recorded
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  Full conversation traces, user queries, token consumption, and response durations.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Channel Filter in Modal with Shadcn Select */}
                <Select value={chatTypeFilter} onValueChange={setChatTypeFilter}>
                  <SelectTrigger
                    aria-label="Filter conversations by channel"
                    className="h-8 rounded-full bg-neutral-100 hover:bg-neutral-200/60 border-none px-3 text-xs text-neutral-700 font-medium shadow-none focus:ring-2 focus:ring-neutral-900 gap-1.5 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:opacity-50 cursor-pointer"
                  >
                    <SelectValue placeholder="All Channels" />
                  </SelectTrigger>
                  <SelectContent align="end" className="rounded-2xl border border-neutral-200/70 shadow-lg text-xs bg-white">
                    <SelectItem value="all" className="rounded-xl text-xs py-1.5 cursor-pointer">All Channels</SelectItem>
                    <SelectItem value="web-embed" className="rounded-xl text-xs py-1.5 cursor-pointer">Web Embed</SelectItem>
                    <SelectItem value="api-request" className="rounded-xl text-xs py-1.5 cursor-pointer">API Request</SelectItem>
                    <SelectItem value="sdk-widget" className="rounded-xl text-xs py-1.5 cursor-pointer">SDK Widget</SelectItem>
                  </SelectContent>
                </Select>

                {/* Search */}
                <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-2 text-xs text-neutral-600 focus-within:ring-2 focus-within:ring-neutral-900">
                  <Search className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
                  <input
                    ref={chatsModalSearchRef}
                    type="text"
                    aria-label="Search all conversation traces"
                    placeholder="Search queries and traces..."
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-48 sm:w-64"
                  />
                  {chatSearch && (
                    <button
                      onClick={() => setChatSearch('')}
                      aria-label="Clear chat filter"
                      className="text-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Close Button with ESC badge */}
                <div className="flex items-center gap-2">
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-neutral-400 bg-neutral-100 rounded border border-neutral-200">
                    ESC
                  </kbd>
                  <button
                    onClick={() => {
                      setIsChatsModalOpen(false);
                      chatsTriggerRef.current?.focus();
                    }}
                    className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 transition-colors cursor-pointer"
                    title="Close (Esc)"
                    aria-label="Close Conversations full-screen view"
                  >
                    <X className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Table Area (Scrollable with all rows) */}
            <div className="flex-1 overflow-y-auto mt-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full text-left text-xs" aria-label="Maximized Conversations History Table">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0 z-10 border-b border-neutral-200/60">
                  <tr>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={chatSortCol === 'name' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleChatSort('name')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChatSort('name');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center gap-1">
                        <span>Session & Query</span>
                        {chatSortCol === 'name' ? (
                          chatSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={chatSortCol === 'date' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleChatSort('date')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChatSort('date');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center gap-1">
                        <span>Date & Time</span>
                        {chatSortCol === 'date' ? (
                          chatSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={chatSortCol === 'type' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleChatSort('type')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChatSort('type');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center gap-1">
                        <span>Channel</span>
                        {chatSortCol === 'type' ? (
                          chatSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={chatSortCol === 'duration' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleChatSort('duration')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChatSort('duration');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Duration</span>
                        {chatSortCol === 'duration' ? (
                          chatSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={chatSortCol === 'tokens' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleChatSort('tokens')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChatSort('tokens');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Tokens</span>
                        {chatSortCol === 'tokens' ? (
                          chatSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th
                      tabIndex={0}
                      role="columnheader"
                      aria-sort={chatSortCol === 'spend' ? (chatSortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      onClick={() => toggleChatSort('spend')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChatSort('spend');
                        }
                      }}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>Spend</span>
                        {chatSortCol === 'spend' ? (
                          chatSortDir === 'asc' ? (
                            <ChevronUp className="h-3 w-3 text-neutral-900" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-neutral-900" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-neutral-300" />
                        )}
                      </div>
                    </th>
                    <th className="py-3 px-4 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedChats.map((chat) => (
                    <tr
                      key={chat.id}
                      tabIndex={0}
                      role="row"
                      className="hover:bg-neutral-50/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                    >
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-neutral-900 text-sm">
                            {chat.name}
                          </span>
                          <span className="text-xs text-neutral-500 font-mono mt-0.5 max-w-xl">
                            {chat.userQuery}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-neutral-500 font-mono">
                        {chat.date}
                      </td>
                      <td className="py-4 px-4 font-mono">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                            chat.type === 'web-embed'
                              ? 'bg-sky-50 text-sky-700 border-sky-200/60'
                              : chat.type === 'api-request'
                              ? 'bg-violet-50 text-violet-700 border-violet-200/60'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                          }`}
                        >
                          {chat.type}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-right text-neutral-700">
                        {chat.duration}
                      </td>
                      <td className="py-4 px-4 font-mono text-right text-neutral-900 font-medium">
                        {chat.tokens.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 font-mono font-semibold text-right text-neutral-900">
                        {chat.spend}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-3 py-1 text-xs font-mono">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {chat.status}
                        </span>
                      </td>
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
