import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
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
// INTERACTIVE TREND DATA FOR TOP CARDS
// ----------------------------------------------------------------------------

const QUERY_TREND = [
  { day: 'Nov 5', count: 14200, formatted: '14,200', pct: 44 },
  { day: 'Nov 6', count: 17850, formatted: '17,850', pct: 56 },
  { day: 'Nov 7', count: 16100, formatted: '16,100', pct: 50 },
  { day: 'Nov 8', count: 21900, formatted: '21,900', pct: 69 },
  { day: 'Nov 9', count: 19400, formatted: '19,400', pct: 61 },
  { day: 'Nov 10', count: 25800, formatted: '25,800', pct: 82 },
  { day: 'Nov 11', count: 23600, formatted: '23,600', pct: 74 },
  { day: 'Nov 12', count: 31470, formatted: '31,470', pct: 100 },
];

const SPEND_TREND = [
  { day: 'Nov 5', amount: '$11.80', value: 11.8, pct: 41 },
  { day: 'Nov 6', amount: '$14.90', value: 14.9, pct: 52 },
  { day: 'Nov 7', amount: '$13.20', value: 13.2, pct: 46 },
  { day: 'Nov 8', amount: '$18.40', value: 18.4, pct: 64 },
  { day: 'Nov 9', amount: '$16.10', value: 16.1, pct: 56 },
  { day: 'Nov 10', amount: '$21.70', value: 21.7, pct: 76 },
  { day: 'Nov 11', amount: '$19.20', value: 19.2, pct: 67 },
  { day: 'Nov 12', amount: '$28.30', value: 28.3, pct: 100 },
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

  // Interactive Top Cards State
  const [hoveredQueryIdx, setHoveredQueryIdx] = useState<number | null>(null);
  const [hoveredSpendIdx, setHoveredSpendIdx] = useState<number | null>(null);
  const [hoveredTokenSegment, setHoveredTokenSegment] = useState<'prompt' | 'completion' | null>(null);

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

        {/* Filters on top right: Group & Timespan */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600">
            <Filter className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="bg-transparent text-neutral-800 focus:outline-none cursor-pointer"
            >
              <option value="all">All Groups</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600">
            <Calendar className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
            <select
              value={filterTimespan}
              onChange={(e) => setFilterTimespan(e.target.value)}
              className="bg-transparent text-neutral-800 focus:outline-none cursor-pointer"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 4 TOP CARDS: INTERACTIVE HOVER WITH EXACT DATA & ILLUSTRATIONS */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: Total Queries (Interactive Sparkline Hover) */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Total Queries
              </span>
              {hoveredQueryIdx !== null && (
                <span className="text-[10px] font-mono font-medium text-neutral-600">
                  {QUERY_TREND[hoveredQueryIdx].day}
                </span>
              )}
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {hoveredQueryIdx !== null
                ? QUERY_TREND[hoveredQueryIdx].formatted
                : '165,420'}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {hoveredQueryIdx !== null
                ? 'Daily query volume'
                : 'Across all active clusters'}
            </p>
          </div>

          {/* Interactive sparkline bars with tooltips on hover */}
          <div className="mt-4 flex items-end gap-1.5 h-10 pt-2">
            {QUERY_TREND.map((item, idx) => {
              const isHovered = hoveredQueryIdx === idx;
              return (
                <div
                  key={item.day}
                  onMouseEnter={() => setHoveredQueryIdx(idx)}
                  onMouseLeave={() => setHoveredQueryIdx(null)}
                  className="relative flex-1 h-full flex items-end cursor-pointer group"
                >
                  {/* Floating tooltip */}
                  {isHovered && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 rounded-md bg-neutral-900 px-1.5 py-0.5 text-[9px] font-mono text-white whitespace-nowrap pointer-events-none shadow-sm">
                      {item.formatted}
                    </div>
                  )}
                  {/* Bar */}
                  <div
                    style={{ height: `${item.pct}%` }}
                    className={`w-full rounded-sm transition-colors duration-150 ${
                      isHovered
                        ? 'bg-neutral-900'
                        : hoveredQueryIdx !== null
                        ? 'bg-neutral-200'
                        : 'bg-neutral-300 group-hover:bg-neutral-800'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* CARD 2: Tokens Consumed (Horizontal Bar Chart & Token Flow Illustration) */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Tokens Consumed
              </span>
              <span className="text-[10px] font-mono text-neutral-400">
                {hoveredTokenSegment === 'prompt'
                  ? '82.4% Prompt'
                  : hoveredTokenSegment === 'completion'
                  ? '17.6% Completion'
                  : 'Total Volume'}
              </span>
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {hoveredTokenSegment === 'prompt'
                ? '16.8M'
                : hoveredTokenSegment === 'completion'
                ? '3.6M'
                : '20.4M'}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {hoveredTokenSegment === 'prompt'
                ? 'Context & knowledge embeddings'
                : hoveredTokenSegment === 'completion'
                ? 'Streaming LLM completions'
                : 'Hover bar to view breakdown'}
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {/* Horizontal Bar Chart */}
            <div className="relative flex h-3 w-full rounded-full bg-neutral-200/80 overflow-hidden cursor-pointer">
              {/* Prompt Segment (82.4%) */}
              <div
                style={{ width: '82.4%' }}
                onMouseEnter={() => setHoveredTokenSegment('prompt')}
                onMouseLeave={() => setHoveredTokenSegment(null)}
                className={`h-full transition-opacity duration-150 ${
                  hoveredTokenSegment === 'completion'
                    ? 'opacity-40 bg-neutral-900'
                    : 'bg-neutral-900'
                }`}
                title="Prompt context: 16.8M tokens (82.4%)"
              />
              {/* Completion Segment (17.6%) */}
              <div
                style={{ width: '17.6%' }}
                onMouseEnter={() => setHoveredTokenSegment('completion')}
                onMouseLeave={() => setHoveredTokenSegment(null)}
                className={`h-full transition-opacity duration-150 ${
                  hoveredTokenSegment === 'prompt'
                    ? 'opacity-40 bg-neutral-500'
                    : 'bg-neutral-500'
                }`}
                title="Completions: 3.6M tokens (17.6%)"
              />
            </div>

            {/* Metrics Legend with Token Flow Illustration */}
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 pt-0.5">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
                Prompt: 16.8M
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-500" />
                Output: 3.6M
              </span>
            </div>
          </div>
        </div>

        {/* CARD 3: Total Spend (Interactive Hover Sparkline) */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Total Spend
              </span>
              {hoveredSpendIdx !== null && (
                <span className="text-[10px] font-mono font-medium text-neutral-600">
                  {SPEND_TREND[hoveredSpendIdx].day}
                </span>
              )}
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {hoveredSpendIdx !== null
                ? SPEND_TREND[hoveredSpendIdx].amount
                : '$142.60'}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {hoveredSpendIdx !== null
                ? 'Daily inference charges'
                : 'Billed to workspace pool'}
            </p>
          </div>

          {/* Interactive spend bars */}
          <div className="mt-4 flex items-end gap-1.5 h-10 pt-2">
            {SPEND_TREND.map((item, idx) => {
              const isHovered = hoveredSpendIdx === idx;
              return (
                <div
                  key={item.day}
                  onMouseEnter={() => setHoveredSpendIdx(idx)}
                  onMouseLeave={() => setHoveredSpendIdx(null)}
                  className="relative flex-1 h-full flex items-end cursor-pointer group"
                >
                  {/* Floating tooltip */}
                  {isHovered && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 rounded-md bg-neutral-900 px-1.5 py-0.5 text-[9px] font-mono text-white whitespace-nowrap pointer-events-none shadow-sm">
                      {item.amount}
                    </div>
                  )}
                  {/* Bar */}
                  <div
                    style={{ height: `${item.pct}%` }}
                    className={`w-full rounded-sm transition-colors duration-150 ${
                      isHovered
                        ? 'bg-neutral-900'
                        : hoveredSpendIdx !== null
                        ? 'bg-neutral-200'
                        : 'bg-neutral-700 group-hover:bg-neutral-900'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* CARD 4: Vector Documents (With Semantic Embedding Illustration) */}
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between transition-colors duration-150">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Vector Documents
              </span>
              <span className="flex h-2 w-2 rounded-full bg-neutral-900" title="Ingestion verified" />
            </div>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {documents.length} Files
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              1,840 Chunks • 100% Ingested
            </p>
          </div>

          {/* Clean Vector Ingestion / Embedding Layer Illustration */}
          <div className="mt-3 flex items-center justify-between bg-white rounded-xl p-2.5">
            <svg
              className="w-16 h-8 text-neutral-700 shrink-0"
              viewBox="0 0 64 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Isometric vector partition layer 1 */}
              <polygon
                points="12,24 32,28 52,24 32,20"
                className="fill-neutral-100 stroke-neutral-400"
                strokeWidth="1"
              />
              {/* Isometric vector partition layer 2 */}
              <polygon
                points="12,16 32,20 52,16 32,12"
                className="fill-neutral-200 stroke-neutral-600"
                strokeWidth="1"
              />
              {/* Isometric vector partition top layer */}
              <polygon
                points="12,8 32,12 52,8 32,4"
                className="fill-neutral-900 stroke-neutral-900"
                strokeWidth="1"
              />
              {/* Coordinate nodes */}
              <circle cx="32" cy="8" r="1.5" className="fill-white" />
              <circle cx="22" cy="7" r="1" className="fill-neutral-300" />
              <circle cx="42" cy="7" r="1" className="fill-neutral-300" />
            </svg>

            <div className="flex flex-col text-right font-mono text-[10px] text-neutral-500">
              <span className="font-semibold text-neutral-800">SHA-256</span>
              <span>Zero-hallucination</span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* GLOBAL TRAFFIC VIEW: AREA WISE COMPARISON IN ROWS WITH BARS */}
      {/* ==================================================================== */}
      <GlobeView />

      {/* ==================================================================== */}
      {/* BOT GROUPS TABLE (SLEEK, ELEGANT, SORTABLE, MAXIMIZABLE MODAL) */}
      {/* ==================================================================== */}
      <div className="rounded-3xl bg-neutral-50 p-6 space-y-4">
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
            <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-neutral-600">
              <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Filter groups..."
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                className="bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none w-28 sm:w-36"
              />
              {groupSearch && (
                <button
                  onClick={() => setGroupSearch('')}
                  className="text-neutral-400 hover:text-neutral-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Maximize Icon Button */}
            <button
              onClick={() => setIsGroupsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-white p-2 text-neutral-600 hover:bg-neutral-900 hover:text-white transition-colors duration-150"
              title="Maximize Bot Groups table"
              aria-label="Maximize Bot Groups table"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Sleek, Clean Table Container */}
        <div className="rounded-2xl bg-white overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/60 text-neutral-500 border-b border-neutral-100">
              <tr>
                <th
                  onClick={() => toggleGroupSort('name')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                  onClick={() => toggleGroupSort('createdAt')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                  onClick={() => toggleGroupSort('documentCount')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                  onClick={() => toggleGroupSort('apiKeyCount')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                  onClick={() => toggleGroupSort('tokens')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                  onClick={() => toggleGroupSort('spend')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                    onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                    className="cursor-pointer hover:bg-neutral-50/80 transition-colors duration-150"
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
            className="text-neutral-600 hover:text-neutral-900 font-medium hover:underline flex items-center gap-1"
          >
            <span>View all in full screen</span>
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* RECENT CONVERSATIONS TABLE (SLEEK, FILTERABLE, SORTABLE, MAXIMIZABLE) */}
      {/* ==================================================================== */}
      <div className="rounded-3xl bg-neutral-50 p-6 space-y-4">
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
            {/* Type Filter */}
            <div className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-xs text-neutral-600">
              <select
                value={chatTypeFilter}
                onChange={(e) => setChatTypeFilter(e.target.value)}
                className="bg-transparent text-neutral-800 focus:outline-none cursor-pointer text-xs"
              >
                <option value="all">All Channels</option>
                <option value="web-embed">Web Embed</option>
                <option value="api-request">API Request</option>
                <option value="sdk-widget">SDK Widget</option>
              </select>
            </div>

            {/* Live Search */}
            <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs text-neutral-600">
              <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Filter chats..."
                value={chatSearch}
                onChange={(e) => setChatSearch(e.target.value)}
                className="bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none w-28 sm:w-36"
              />
              {chatSearch && (
                <button
                  onClick={() => setChatSearch('')}
                  className="text-neutral-400 hover:text-neutral-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Maximize Icon Button */}
            <button
              onClick={() => setIsChatsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-white p-2 text-neutral-600 hover:bg-neutral-900 hover:text-white transition-colors duration-150"
              title="Maximize Conversations table"
              aria-label="Maximize Conversations table"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Sleek, Clean Table Container */}
        <div className="rounded-2xl bg-white overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/60 text-neutral-500 border-b border-neutral-100">
              <tr>
                <th
                  onClick={() => toggleChatSort('name')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                >
                  <div className="flex items-center gap-1">
                    <span>Session</span>
                    {chatSortCol === 'name' ? (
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
                  onClick={() => toggleChatSort('date')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                  onClick={() => toggleChatSort('type')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                  onClick={() => toggleChatSort('duration')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                  onClick={() => toggleChatSort('tokens')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                  onClick={() => toggleChatSort('spend')}
                  className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                  className="hover:bg-neutral-50/80 transition-colors duration-150"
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
                  <td className="py-3.5 px-4 font-mono text-neutral-600">
                    <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[10px]">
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
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-mono text-neutral-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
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
            className="text-neutral-600 hover:text-neutral-900 font-medium hover:underline flex items-center gap-1"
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
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-neutral-900/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div className="relative w-full h-full max-w-7xl max-h-[92vh] bg-white rounded-3xl p-6 sm:p-8 flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-6 border-b border-neutral-100">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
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
                <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-2 text-xs text-neutral-600">
                  <Search className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="Search all groups..."
                    value={groupSearch}
                    onChange={(e) => setGroupSearch(e.target.value)}
                    className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-48 sm:w-64"
                  />
                  {groupSearch && (
                    <button
                      onClick={() => setGroupSearch('')}
                      className="text-neutral-400 hover:text-neutral-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Close / Minimize Button */}
                <button
                  onClick={() => setIsGroupsModalOpen(false)}
                  className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
                  title="Close full-screen view"
                >
                  <Minimize2 className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Modal Table Area (Scrollable with all rows) */}
            <div className="flex-1 overflow-y-auto mt-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0 z-10 border-b border-neutral-200/60">
                  <tr>
                    <th
                      onClick={() => toggleGroupSort('name')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                      onClick={() => toggleGroupSort('createdAt')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                      onClick={() => toggleGroupSort('documentCount')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                      onClick={() => toggleGroupSort('apiKeyCount')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                      onClick={() => toggleGroupSort('tokens')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                      onClick={() => toggleGroupSort('spend')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                        onClick={() => {
                          setIsGroupsModalOpen(false);
                          onSelectGroup(group.id, 'knowledge-base');
                        }}
                        className="cursor-pointer hover:bg-neutral-50/80 transition-colors duration-150"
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
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-neutral-900/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div className="relative w-full h-full max-w-7xl max-h-[92vh] bg-white rounded-3xl p-6 sm:p-8 flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-6 border-b border-neutral-100">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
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
                {/* Search */}
                <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-2 text-xs text-neutral-600">
                  <Search className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="Search queries and traces..."
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-48 sm:w-64"
                  />
                  {chatSearch && (
                    <button
                      onClick={() => setChatSearch('')}
                      className="text-neutral-400 hover:text-neutral-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Close / Minimize Button */}
                <button
                  onClick={() => setIsChatsModalOpen(false)}
                  className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
                  title="Close full-screen view"
                >
                  <Minimize2 className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Modal Table Area (Scrollable with all rows) */}
            <div className="flex-1 overflow-y-auto mt-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0 z-10 border-b border-neutral-200/60">
                  <tr>
                    <th
                      onClick={() => toggleChatSort('name')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                      onClick={() => toggleChatSort('date')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                      onClick={() => toggleChatSort('type')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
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
                      onClick={() => toggleChatSort('duration')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                      onClick={() => toggleChatSort('tokens')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                      onClick={() => toggleChatSort('spend')}
                      className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none text-right"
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
                      className="hover:bg-neutral-50/80 transition-colors duration-150"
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
                      <td className="py-4 px-4 font-mono text-neutral-600">
                        <span className="rounded-md bg-neutral-100 px-2.5 py-1 text-xs">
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
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-mono text-neutral-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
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
