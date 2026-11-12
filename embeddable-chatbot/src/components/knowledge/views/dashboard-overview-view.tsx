import React, { useState, useMemo, useEffect, useRef } from 'react';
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

export interface DashboardOverviewViewProps {
  documents: DocumentItem[];
  groups: GroupItem[];
  chats: ChatHistoryItem[];
  onSelectGroup: (groupId: string, tab?: GroupTab) => void;
}

// ----------------------------------------------------------------------------
// FLICKER-FREE TIME-SERIES DATA FOR TOP CARDS
// ----------------------------------------------------------------------------

const QUERY_TREND = [
  { day: 'Nov 5', formatted: '14,200', pct: 44 },
  { day: 'Nov 6', formatted: '17,850', pct: 56 },
  { day: 'Nov 7', formatted: '16,100', pct: 50 },
  { day: 'Nov 8', formatted: '21,900', pct: 69 },
  { day: 'Nov 9', formatted: '19,400', pct: 61 },
  { day: 'Nov 10', formatted: '25,800', pct: 82 },
  { day: 'Nov 11', formatted: '23,600', pct: 74 },
  { day: 'Nov 12', formatted: '31,470', pct: 100 },
];

const SPEND_TREND = [
  { day: 'Nov 5', amount: '$11.80', pct: 41 },
  { day: 'Nov 6', amount: '$14.90', pct: 52 },
  { day: 'Nov 7', amount: '$13.20', pct: 46 },
  { day: 'Nov 8', amount: '$18.40', pct: 64 },
  { day: 'Nov 9', amount: '$16.10', pct: 56 },
  { day: 'Nov 10', amount: '$21.70', pct: 76 },
  { day: 'Nov 11', amount: '$19.20', pct: 67 },
  { day: 'Nov 12', amount: '$28.30', pct: 100 },
];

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
  const [hoveredDocsMetric, setHoveredDocsMetric] = useState<'files' | 'chunks' | null>(null);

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
    <div className="p-8 max-w-6xl mx-auto space-y-10">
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
                {hoveredQueryIdx !== null ? (
                  <span className="text-[10px] font-mono font-medium text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {QUERY_TREND[hoveredQueryIdx].day}: {QUERY_TREND[hoveredQueryIdx].formatted}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">Past 8 days</span>
                )}
              </div>
            </div>
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredQueryIdx !== null ? QUERY_TREND[hoveredQueryIdx].formatted : '165,420'}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              Across all active clusters
            </p>
          </div>

          {/* Continuous Hitbox Sparkline: parent catches mouseleave, zero-gap child hitboxes eliminate flicker, keyboard navigable */}
          <div
            onMouseLeave={() => setHoveredQueryIdx(null)}
            className="mt-4 relative flex items-end h-10 w-full pt-2 cursor-pointer"
          >
            {QUERY_TREND.map((item, idx) => {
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
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setHoveredQueryIdx(Math.min(QUERY_TREND.length - 1, idx + 1));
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
                      {item.formatted}
                    </div>
                  )}
                  {/* Bar with Glassy Sky-Blue Gradient */}
                  <div
                    style={{ height: `${item.pct}%` }}
                    className={`w-full rounded-sm transition-all duration-150 ${
                      isHovered
                        ? 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.4)]'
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
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredTokenSegment === 'prompt'
                  ? '16.8M'
                  : hoveredTokenSegment === 'completion'
                  ? '3.6M'
                  : '20.4M'}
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
            {/* Continuous Horizontal Bar Chart with Glassy Accents */}
            <div
              onMouseLeave={() => setHoveredTokenSegment(null)}
              className="relative flex h-3.5 w-full rounded-full bg-neutral-100 p-0.5 overflow-hidden cursor-pointer"
            >
              {/* Prompt Segment: Soft Violet Glass (82.4%) */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Prompt Context: 16.8M tokens (82%)"
                style={{ width: '82.4%' }}
                onMouseEnter={() => setHoveredTokenSegment('prompt')}
                onFocus={() => setHoveredTokenSegment('prompt')}
                onBlur={() => setHoveredTokenSegment(null)}
                className={`h-full rounded-l-full transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  hoveredTokenSegment === 'prompt'
                    ? 'bg-violet-600 shadow-[0_0_8px_rgba(124,58,237,0.4)]'
                    : hoveredTokenSegment === 'completion'
                    ? 'bg-violet-300'
                    : 'bg-violet-500/90'
                }`}
                title="Prompt Context: 16.8M tokens"
              />
              {/* Completion Segment: Soft Emerald Glass (17.6%) */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Completion Output: 3.6M tokens (18%)"
                style={{ width: '17.6%' }}
                onMouseEnter={() => setHoveredTokenSegment('completion')}
                onFocus={() => setHoveredTokenSegment('completion')}
                onBlur={() => setHoveredTokenSegment(null)}
                className={`h-full rounded-r-full transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  hoveredTokenSegment === 'completion'
                    ? 'bg-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                    : hoveredTokenSegment === 'prompt'
                    ? 'bg-emerald-300'
                    : 'bg-emerald-500/90'
                }`}
                title="Completions: 3.6M tokens"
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
                Prompt: 16.8M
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
                Output: 3.6M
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
                {hoveredSpendIdx !== null ? (
                  <span className="text-[10px] font-mono font-medium text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    {SPEND_TREND[hoveredSpendIdx].day}: {SPEND_TREND[hoveredSpendIdx].amount}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">Past 8 days</span>
                )}
              </div>
            </div>
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredSpendIdx !== null ? SPEND_TREND[hoveredSpendIdx].amount : '$142.60'}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              Billed to workspace pool
            </p>
          </div>

          {/* Continuous Hitbox Sparkline: Parent catches mouseleave, zero gap eliminate flicker, keyboard navigable */}
          <div
            onMouseLeave={() => setHoveredSpendIdx(null)}
            className="mt-4 relative flex items-end h-10 w-full pt-2 cursor-pointer"
          >
            {SPEND_TREND.map((item, idx) => {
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
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setHoveredSpendIdx(Math.min(SPEND_TREND.length - 1, idx + 1));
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
                      {item.amount}
                    </div>
                  )}
                  {/* Bar with Glassy Amber Gradient */}
                  <div
                    style={{ height: `${item.pct}%` }}
                    className={`w-full rounded-sm transition-all duration-150 ${
                      isHovered
                        ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]'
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

        {/* CARD 4: Vector Documents (Redesigned Glassy Isometric Vector Illustration) */}
        <div className="rounded-2xl bg-gradient-to-b from-white to-emerald-50/20 p-5 flex flex-col justify-between border border-emerald-100/40 transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-800/70 whitespace-nowrap shrink-0">
                Vector Documents
              </span>
              <div className="h-5 flex items-center gap-1.5 shrink-0">
                {hoveredDocsMetric === 'chunks' ? (
                  <span className="text-[10px] font-mono font-medium text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                    1.8k chunks
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="VFS Index synchronized" />
                    <span className="text-[10px] font-mono text-neutral-400 whitespace-nowrap">Synced</span>
                  </div>
                )}
              </div>
            </div>
            {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 tabular-nums h-8 flex items-center">
              <TextMorph numbers className="inline-block">
                {hoveredDocsMetric === 'chunks' ? '1,840 Chunks' : `${documents.length} Files`}
              </TextMorph>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
              {hoveredDocsMetric === 'chunks'
                ? 'Indexed vector embedding slices'
                : '1,840 Chunks • 100% Ingested'}
            </p>
          </div>

          {/* Redesigned Glassy Isometric Vector Embeddings Illustration (Interactive & Keyboard Accessible) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Inspect vector partitions: toggle between file count and chunk count"
            onMouseEnter={() => setHoveredDocsMetric('chunks')}
            onMouseLeave={() => setHoveredDocsMetric(null)}
            onFocus={() => setHoveredDocsMetric('chunks')}
            onBlur={() => setHoveredDocsMetric(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setHoveredDocsMetric((prev) => (prev === 'chunks' ? null : 'chunks'));
              }
            }}
            className="mt-3 flex items-center justify-between bg-white/80 backdrop-blur-md rounded-xl p-2.5 border border-emerald-100/60 shadow-sm cursor-pointer hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
          >
            <svg
              className="w-20 h-10 select-none"
              viewBox="0 0 76 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Glass Layer 1 (Bottom): Sky Blue Translucent Partition */}
              <polygon
                points="14,28 38,33 62,28 38,23"
                fill="rgba(56, 189, 248, 0.16)"
                stroke="#0284c7"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              {/* Glass Layer 2 (Middle): Violet Translucent Embeddings Plane */}
              <polygon
                points="14,20 38,25 62,20 38,15"
                fill="rgba(167, 139, 250, 0.20)"
                stroke="#7c3aed"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              {/* Glass Layer 3 (Top): Emerald Translucent Verified Vector Index */}
              <polygon
                points="14,12 38,17 62,12 38,7"
                fill="rgba(74, 222, 128, 0.24)"
                stroke="#16a34a"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />

              {/* Glowing Vector Nodes & Connectors */}
              <line x1="38" y1="12" x2="38" y2="28" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="1.5 1.5" />
              <line x1="26" y1="14" x2="26" y2="22" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="1.5 1.5" />
              <line x1="50" y1="14" x2="50" y2="22" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="1.5 1.5" />

              {/* Nodes with Color Sheen */}
              <circle cx="38" cy="12" r="2" fill="#10b981" />
              <circle cx="26" cy="14" r="1.5" fill="#8b5cf6" />
              <circle cx="50" cy="14" r="1.5" fill="#06b6d4" />
              <circle cx="38" cy="20" r="1.5" fill="#f59e0b" />

              {/* Sparkle star ✦ floating at top right */}
              <path d="M58 4L59 6.5L61.5 7.5L59 8.5L58 11L57 8.5L54.5 7.5L57 6.5L58 4Z" fill="#f59e0b" />
            </svg>

            <div className="flex flex-col text-right font-mono text-[10px]">
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                Verified
              </span>
              <span className="text-neutral-400 mt-0.5 text-[9px]">SHA-256</span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* GLOBAL TRAFFIC VIEW: MINIMAL AREA-WISE TABLE WITH GLASSY BARS */}
      {/* ==================================================================== */}
      <GlobeView />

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
                    onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectGroup(group.id, 'knowledge-base');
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
      {isGroupsModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsGroupsModalOpen(false);
              groupsTriggerRef.current?.focus();
            }
          }}
          className="fixed inset-0 z-50 bg-neutral-900/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bot-groups-modal-title"
            tabIndex={-1}
            onKeyDown={(e) => handleModalKeyDown(e, () => setIsGroupsModalOpen(false), groupsTriggerRef)}
            className="relative w-full h-full max-w-7xl max-h-[92vh] bg-white rounded-3xl p-6 sm:p-8 flex flex-col overflow-hidden shadow-2xl border border-neutral-100 outline-none"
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

                {/* Close / Minimize Button */}
                <button
                  onClick={() => {
                    setIsGroupsModalOpen(false);
                    groupsTriggerRef.current?.focus();
                  }}
                  className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 transition-colors cursor-pointer"
                  title="Close full-screen view"
                  aria-label="Close Bot Groups full-screen view"
                >
                  <Minimize2 className="h-5 w-5" strokeWidth={1.5} />
                </button>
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
                          onSelectGroup(group.id, 'knowledge-base');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setIsGroupsModalOpen(false);
                            groupsTriggerRef.current?.focus();
                            onSelectGroup(group.id, 'knowledge-base');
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
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: FULL-SCREEN MAXIMIZED RECENT CONVERSATIONS HISTORY */}
      {/* ==================================================================== */}
      {isChatsModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsChatsModalOpen(false);
              chatsTriggerRef.current?.focus();
            }
          }}
          className="fixed inset-0 z-50 bg-neutral-900/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="chats-modal-title"
            tabIndex={-1}
            onKeyDown={(e) => handleModalKeyDown(e, () => setIsChatsModalOpen(false), chatsTriggerRef)}
            className="relative w-full h-full max-w-7xl max-h-[92vh] bg-white rounded-3xl p-6 sm:p-8 flex flex-col overflow-hidden shadow-2xl border border-neutral-100 outline-none"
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

                {/* Close / Minimize Button */}
                <button
                  onClick={() => {
                    setIsChatsModalOpen(false);
                    chatsTriggerRef.current?.focus();
                  }}
                  className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 transition-colors cursor-pointer"
                  title="Close full-screen view"
                  aria-label="Close Conversations full-screen view"
                >
                  <Minimize2 className="h-5 w-5" strokeWidth={1.5} />
                </button>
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
        </div>
      )}
    </div>
  );
}
