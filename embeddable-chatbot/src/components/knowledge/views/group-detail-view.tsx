import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Copy,
  Check,
  Search,
  Maximize2,
  X,
  FileText,
  Key,
  BarChart2,
  MessageSquare,
  Settings,
  ChevronDown,
  ArrowUpDown,
  Download,
  ShieldAlert,
  AlertTriangle,
  Sliders,
  Cpu,
  Zap,
  Filter,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
  GroupAnalyticsMetric,
} from '../knowledge-data';
import { GenericDocIcon } from '../knowledge-icons';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TextMorph } from 'torph/react';
import { toast } from 'sonner';

export type GroupTab =
  | 'docs'
  | 'keys'
  | 'analytics'
  | 'chats'
  | 'settings'
  | 'knowledge-base'
  | 'api-keys'
  | 'chat-history'
  | 'usage';

export interface GroupDetailViewProps {
  activeGroup: GroupItem;
  activeGroupTab: GroupTab;
  onSelectGroupTab: (tab: GroupTab) => void;
  onBackToDashboard: () => void;
  groupDocs: DocumentItem[];
  onSelectDoc: (id: string) => void;
  onDeleteDoc: (id: string) => void;
  onAttachDocClick: () => void;
  groupKeys: ApiKeyItem[];
  onAddApiKey: (groupId: string, name: string) => void;
  onDeleteKey: (keyId: string) => void;
  activeGroupAnalytics: GroupAnalyticsMetric[];
  onDeleteGroup: (groupId: string) => void;
  groupChats: ChatHistoryItem[];
  onDeleteChat: (chatId: string) => void;
  groupUsage: UsageItem[];
  onUpdateGroup?: (updated: GroupItem) => void;
}

export function GroupDetailView({
  activeGroup,
  activeGroupTab,
  onSelectGroupTab,
  onBackToDashboard,
  groupDocs,
  onSelectDoc,
  onDeleteDoc,
  onAttachDocClick,
  groupKeys,
  onAddApiKey,
  onDeleteKey,
  activeGroupAnalytics,
  onDeleteGroup,
  groupChats,
  onDeleteChat,
  groupUsage,
  onUpdateGroup,
}: GroupDetailViewProps) {
  // Normalize tab in case a legacy tab name is passed
  const currentTab: 'docs' | 'keys' | 'analytics' | 'chats' | 'settings' = useMemo(() => {
    if (activeGroupTab === 'knowledge-base') return 'docs';
    if (activeGroupTab === 'api-keys') return 'keys';
    if (activeGroupTab === 'chat-history') return 'chats';
    if (activeGroupTab === 'usage') return 'analytics';
    if (
      activeGroupTab === 'docs' ||
      activeGroupTab === 'keys' ||
      activeGroupTab === 'analytics' ||
      activeGroupTab === 'chats' ||
      activeGroupTab === 'settings'
    ) {
      return activeGroupTab;
    }
    return 'docs';
  }, [activeGroupTab]);

  // Client mount check for createPortal modals
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // -------------------------------------------------------------------------
  // TAB 1: DOCS STATE
  // -------------------------------------------------------------------------
  const [docSearch, setDocSearch] = useState('');
  const [docFormatFilter, setDocFormatFilter] = useState<string>('all');
  const [docSortCol, setDocSortCol] = useState<'name' | 'format' | 'size' | 'queries' | 'accuracy'>('name');
  const [docSortDir, setDocSortDir] = useState<'asc' | 'desc'>('asc');
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
  const [confirmDeleteDocId, setConfirmDeleteDocId] = useState<string | null>(null);
  const deleteDocBtnRef = useRef<HTMLDivElement>(null);

  // -------------------------------------------------------------------------
  // TAB 2: KEYS STATE
  // -------------------------------------------------------------------------
  const [keySearch, setKeySearch] = useState('');
  const [keySortCol, setKeySortCol] = useState<'name' | 'createdAt' | 'lastUsed' | 'requests'>('name');
  const [keySortDir, setKeySortDir] = useState<'asc' | 'desc'>('asc');
  const [isKeysModalOpen, setIsKeysModalOpen] = useState(false);
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [confirmDeleteKeyId, setConfirmDeleteKeyId] = useState<string | null>(null);
  const deleteKeyBtnRef = useRef<HTMLDivElement>(null);

  // -------------------------------------------------------------------------
  // TAB 3: ANALYTICS TOP CARDS & TABLES STATE
  // -------------------------------------------------------------------------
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

  // -------------------------------------------------------------------------
  // TAB 4: CHATS STATE
  // -------------------------------------------------------------------------
  const [chatSearch, setChatSearch] = useState('');
  const [chatChannelFilter, setChatChannelFilter] = useState<string>('all');
  const [chatSortCol, setChatSortCol] = useState<'name' | 'date' | 'type' | 'duration' | 'tokens' | 'spend'>('date');
  const [chatSortDir, setChatSortDir] = useState<'asc' | 'desc'>('desc');
  const [isChatsModalOpen, setIsChatsModalOpen] = useState(false);
  const [confirmDeleteChatId, setConfirmDeleteChatId] = useState<string | null>(null);
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const deleteChatBtnRef = useRef<HTMLDivElement>(null);
  const clearChatsBtnRef = useRef<HTMLDivElement>(null);

  // -------------------------------------------------------------------------
  // TAB 5: SETTINGS STATE
  // -------------------------------------------------------------------------
  const [editName, setEditName] = useState(activeGroup.name);
  const [editSlug, setEditSlug] = useState(activeGroup.slug);
  const [editDescription, setEditDescription] = useState(activeGroup.description);
  const [selectedModel, setSelectedModel] = useState('claude-3-5-sonnet');
  const [selectedEmbedding, setSelectedEmbedding] = useState('text-embedding-3-large');
  const [similarityThreshold, setSimilarityThreshold] = useState(0.78);
  const [topKChunks, setTopKChunks] = useState('8');
  const [hybridSearch, setHybridSearch] = useState(true);
  const [systemPrompt, setSystemPrompt] = useState(
    `You are the official ${activeGroup.name} knowledge assistant. Ground all factual assertions strictly on linked documents with deterministic citation verification.`
  );
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);
  const deleteGroupBtnRef = useRef<HTMLButtonElement>(null);

  // Update settings inputs when activeGroup changes
  useEffect(() => {
    setEditName(activeGroup.name);
    setEditSlug(activeGroup.slug);
    setEditDescription(activeGroup.description);
    setConfirmDeleteGroup(false);
  }, [activeGroup.id, activeGroup.name, activeGroup.slug, activeGroup.description]);

  // Click-outside listener for all in-place confirmations
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;

      // Group Delete button
      if (confirmDeleteGroup && deleteGroupBtnRef.current && !deleteGroupBtnRef.current.contains(target)) {
        setConfirmDeleteGroup(false);
      }
      // Doc Delete button
      if (confirmDeleteDocId && deleteDocBtnRef.current && !deleteDocBtnRef.current.contains(target)) {
        setConfirmDeleteDocId(null);
      }
      // Key Delete button
      if (confirmDeleteKeyId && deleteKeyBtnRef.current && !deleteKeyBtnRef.current.contains(target)) {
        setConfirmDeleteKeyId(null);
      }
      // Chat Delete button
      if (confirmDeleteChatId && deleteChatBtnRef.current && !deleteChatBtnRef.current.contains(target)) {
        setConfirmDeleteChatId(null);
      }
      // Clear all chats
      if (confirmClearChats && clearChatsBtnRef.current && !clearChatsBtnRef.current.contains(target)) {
        setConfirmClearChats(false);
      }
      // Reset usage logs
      if (confirmResetUsage && resetUsageBtnRef.current && !resetUsageBtnRef.current.contains(target)) {
        setConfirmResetUsage(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmDeleteGroup(false);
        setConfirmDeleteDocId(null);
        setConfirmDeleteKeyId(null);
        setConfirmDeleteChatId(null);
        setConfirmClearChats(false);
        setConfirmResetUsage(false);
        setIsCreateKeyOpen(false);

        // Close any maximize modals
        setIsDocsModalOpen(false);
        setIsKeysModalOpen(false);
        setIsAnalyticsModalOpen(false);
        setIsUsageModalOpen(false);
        setIsChatsModalOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    confirmDeleteGroup,
    confirmDeleteDocId,
    confirmDeleteKeyId,
    confirmDeleteChatId,
    confirmClearChats,
    confirmResetUsage,
  ]);

  // Lock background scroll when any maximize modal is open
  const isAnyModalOpen =
    isDocsModalOpen ||
    isKeysModalOpen ||
    isAnalyticsModalOpen ||
    isUsageModalOpen ||
    isChatsModalOpen;

  useEffect(() => {
    if (isAnyModalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isAnyModalOpen]);

  // -------------------------------------------------------------------------
  // FILTERED & SORTED DATA
  // -------------------------------------------------------------------------

  // Docs Filter & Sort
  const processedDocs = useMemo(() => {
    let result = [...groupDocs];
    if (docFormatFilter !== 'all') {
      result = result.filter((d) => d.format.toLowerCase() === docFormatFilter.toLowerCase());
    }
    if (docSearch.trim()) {
      const q = docSearch.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.format.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      switch (docSortCol) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'format':
          cmp = a.format.localeCompare(b.format);
          break;
        case 'size':
          cmp = a.sizeBytes - b.sizeBytes;
          break;
        case 'queries':
          cmp = a.queryCount - b.queryCount;
          break;
        case 'accuracy':
          cmp = parseFloat(a.accuracy) - parseFloat(b.accuracy);
          break;
      }
      return docSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupDocs, docFormatFilter, docSearch, docSortCol, docSortDir]);

  // Keys Filter & Sort
  const processedKeys = useMemo(() => {
    let result = [...groupKeys];
    if (keySearch.trim()) {
      const q = keySearch.toLowerCase();
      result = result.filter(
        (k) =>
          k.name.toLowerCase().includes(q) ||
          k.prefix.toLowerCase().includes(q) ||
          k.createdAt.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      switch (keySortCol) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'createdAt':
          cmp = a.createdAt.localeCompare(b.createdAt);
          break;
        case 'lastUsed':
          cmp = a.lastUsed.localeCompare(b.lastUsed);
          break;
        case 'requests':
          cmp = a.requests - b.requests;
          break;
      }
      return keySortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupKeys, keySearch, keySortCol, keySortDir]);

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

  // Chats Filter & Sort
  const processedChats = useMemo(() => {
    let result = [...groupChats];
    if (chatChannelFilter !== 'all') {
      result = result.filter((c) => c.type.toLowerCase() === chatChannelFilter.toLowerCase());
    }
    if (chatSearch.trim()) {
      const q = chatSearch.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.userQuery.toLowerCase().includes(q) ||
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
      }
      return chatSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupChats, chatChannelFilter, chatSearch, chatSortCol, chatSortDir]);

  // -------------------------------------------------------------------------
  // TOP CARDS TREND DATA (SCOPED TO ACTIVE GROUP)
  // -------------------------------------------------------------------------
  const isGrp1 = activeGroup.id === 'grp-1';
  const groupQueryBase = isGrp1 ? 104210 : activeGroup.id === 'grp-2' ? 48190 : activeGroup.id === 'grp-3' ? 18400 : 8410;
  const groupQueryTrend = useMemo(() => {
    const scale = groupQueryBase / 104210;
    return [
      { day: 'Nov 5', formatted: `${Math.round(11.2 * scale * 10) / 10}K`, pct: 58 },
      { day: 'Nov 6', formatted: `${Math.round(12.4 * scale * 10) / 10}K`, pct: 64 },
      { day: 'Nov 7', formatted: `${Math.round(13.8 * scale * 10) / 10}K`, pct: 72 },
      { day: 'Nov 8', formatted: `${Math.round(13.1 * scale * 10) / 10}K`, pct: 69 },
      { day: 'Nov 9', formatted: `${Math.round(14.5 * scale * 10) / 10} / 10}K`, pct: 77 },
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

  // Handler for Saving Group Settings
  const handleSaveSettings = () => {
    if (!editName.trim()) {
      toast.error('Group name cannot be empty');
      return;
    }
    const updated: GroupItem = {
      ...activeGroup,
      name: editName.trim(),
      slug: editSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
      description: editDescription.trim(),
    };
    onUpdateGroup?.(updated);
    toast.success(`Saved settings for ${updated.name}`);
  };

  // Handler for Executing Delete Group
  const handleExecuteDeleteGroup = () => {
    onDeleteGroup(activeGroup.id);
    setConfirmDeleteGroup(false);
    toast.success(`Permanently deleted ${activeGroup.name}`);
    onBackToDashboard();
  };

  // -------------------------------------------------------------------------
  // 5 TABS DEFINITION (STRICTLY: docs, keys, analytics, chats, settings)
  // -------------------------------------------------------------------------
  const TABS = [
    { id: 'docs', label: 'Docs' },
    { id: 'keys', label: 'Keys' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'chats', label: 'Chats' },
    { id: 'settings', label: 'Settings' },
  ] as const;

  return (
    <div className="w-full min-w-0 p-6 sm:p-8 max-w-6xl mx-auto space-y-8">
      {/* ==================================================================== */}
      {/* 1. HEADER (STYLED LIKE DOCUMENT DETAILS HEADER, NO NUMBERING ON TABS) */}
      {/* ==================================================================== */}
      <div className="flex flex-col gap-4 pb-6 border-b border-neutral-100">
        {/* Top row: Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <button
            onClick={onBackToDashboard}
            className="flex items-center gap-1.5 hover:text-neutral-900 transition-colors font-medium cursor-pointer"
            title="Back to Platform Dashboard"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Knowledge</span>
          </button>
          <span className="text-neutral-300">/</span>
          <span className="font-medium text-neutral-900">{activeGroup.name}</span>
        </div>

        {/* Title, description & Tab Switcher Pills */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
                {activeGroup.name}
              </h1>
              <span className="rounded-full bg-neutral-100 border border-neutral-200/60 px-2.5 py-0.5 text-[11px] font-mono text-neutral-600">
                /{activeGroup.slug}
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1 max-w-2xl leading-relaxed">
              {activeGroup.description}
            </p>
          </div>

          {/* Tab Switcher Pills - Fixed h-10 container & h-8 buttons with zero layout shift */}
          <div className="h-10 inline-flex items-center gap-1 rounded-full bg-neutral-100/90 p-1 border border-neutral-200/60 shrink-0 self-start">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => onSelectGroupTab(t.id)}
                className={`h-8 inline-flex items-center justify-center rounded-full px-4 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  currentTab === t.id
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. TAB CONTENT: DOCS */}
      {/* ==================================================================== */}
      {currentTab === 'docs' && (
        <div className="space-y-4">
          {/* Table Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Knowledge Base Documents
                </h3>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                  {processedDocs.length} linked
                </span>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                Documents linked to {activeGroup.name} for deterministic retrieval grounding.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {/* Search input */}
              <div className="relative shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search docs or tags..."
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
                />
              </div>

              {/* Format Filter */}
              <Select value={docFormatFilter} onValueChange={setDocFormatFilter}>
                <SelectTrigger className="h-8 rounded-full bg-neutral-100/90 border-neutral-200/40 px-3 text-xs text-neutral-700 font-medium cursor-pointer shadow-none whitespace-nowrap shrink-0">
                  <SelectValue placeholder="Format" />
                </SelectTrigger>
                <SelectContent align="end" className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                  <SelectItem value="all" className="rounded-lg text-xs py-1.5 cursor-pointer">All Formats</SelectItem>
                  <SelectItem value="md" className="rounded-lg text-xs py-1.5 cursor-pointer">Markdown (.md)</SelectItem>
                  <SelectItem value="pdf" className="rounded-lg text-xs py-1.5 cursor-pointer">PDF (.pdf)</SelectItem>
                  <SelectItem value="json" className="rounded-lg text-xs py-1.5 cursor-pointer">JSON (.json)</SelectItem>
                  <SelectItem value="txt" className="rounded-lg text-xs py-1.5 cursor-pointer">Text (.txt)</SelectItem>
                </SelectContent>
              </Select>

              {/* Attach Document Button */}
              <button
                onClick={onAttachDocClick}
                className="h-8 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span className="whitespace-nowrap">Attach Document</span>
              </button>

              {/* Maximize Table Button */}
              <button
                onClick={() => setIsDocsModalOpen(true)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
                title="Maximize Documents Table"
              >
                <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Sleek Minimal Table Design */}
          <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
                <tr>
                  <th
                    onClick={() => {
                      if (docSortCol === 'name') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setDocSortCol('name'); setDocSortDir('asc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Document Name</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (docSortCol === 'format') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setDocSortCol('format'); setDocSortDir('asc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Format</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (docSortCol === 'size') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setDocSortCol('size'); setDocSortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Size</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (docSortCol === 'queries') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setDocSortCol('queries'); setDocSortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Total Queries</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (docSortCol === 'accuracy') setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setDocSortCol('accuracy'); setDocSortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Accuracy</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right font-medium text-neutral-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {processedDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                    <td className="py-3 px-4 font-medium">
                      <div className="flex items-center gap-2.5">
                        <GenericDocIcon format={doc.format} />
                        <button
                          onClick={() => onSelectDoc(doc.id)}
                          className="hover:underline text-neutral-900 font-medium text-left truncate max-w-xs cursor-pointer"
                        >
                          {doc.name}
                        </button>
                        {doc.tags?.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="hidden lg:inline-block rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-mono text-neutral-500"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-500 uppercase">
                      {doc.format}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-500">
                      {doc.sizeFormatted}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-800 font-medium">
                      {doc.queryCount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                        {doc.accuracy}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end" ref={confirmDeleteDocId === doc.id ? deleteDocBtnRef : undefined}>
                        <button
                          onClick={() => onSelectDoc(doc.id)}
                          className="h-7 inline-flex items-center rounded-full bg-neutral-100 px-3 text-[11px] font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          View Doc
                        </button>
                        {confirmDeleteDocId === doc.id ? (
                          <button
                            onClick={() => {
                              onDeleteDoc(doc.id);
                              setConfirmDeleteDocId(null);
                              toast.success(`Removed ${doc.name} from group`);
                            }}
                            className="h-7 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteDocId(doc.id)}
                            className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                            title="Remove document from group"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {processedDocs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-neutral-400 text-xs italic">
                      No documents match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. TAB CONTENT: KEYS */}
      {/* ==================================================================== */}
      {currentTab === 'keys' && (
        <div className="space-y-4">
          {/* Table Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Scoped API Keys
                </h3>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                  {processedKeys.length} active
                </span>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                Secret tokens for authorizing client chatbots and external agent calls for {activeGroup.name}.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {/* Search */}
              <div className="relative shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search keys..."
                  value={keySearch}
                  onChange={(e) => setKeySearch(e.target.value)}
                  className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
                />
              </div>

              {/* Generate Key Button */}
              <button
                onClick={() => setIsCreateKeyOpen(true)}
                className="h-8 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span className="whitespace-nowrap">Generate Key</span>
              </button>

              {/* Maximize */}
              <button
                onClick={() => setIsKeysModalOpen(true)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
                title="Maximize API Keys Table"
              >
                <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Inline Key Generator Form */}
          {isCreateKeyOpen && (
            <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex-1 flex items-center gap-2.5">
                <span className="text-xs text-neutral-700 font-medium whitespace-nowrap shrink-0">Key Label:</span>
                <input
                  type="text"
                  placeholder="e.g. Production Client Edge Token"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newKeyName.trim()) {
                      onAddApiKey(activeGroup.id, newKeyName.trim());
                      setNewKeyName('');
                      setIsCreateKeyOpen(false);
                      toast.success('Generated new API key');
                    }
                  }}
                  autoFocus
                  className="flex-1 rounded-full bg-white px-3.5 py-1.5 text-xs text-neutral-900 border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>
              <div className="flex items-center gap-2 justify-end shrink-0">
                <button
                  onClick={() => {
                    if (newKeyName.trim()) {
                      onAddApiKey(activeGroup.id, newKeyName.trim());
                      setNewKeyName('');
                      setIsCreateKeyOpen(false);
                      toast.success('Generated new API key');
                    }
                  }}
                  className="h-8 inline-flex items-center rounded-full bg-neutral-900 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Create Key
                </button>
                <button
                  onClick={() => setIsCreateKeyOpen(false)}
                  className="h-8 inline-flex items-center rounded-full bg-neutral-200/80 px-3.5 text-xs text-neutral-700 hover:bg-neutral-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Sleek Minimal Table Design */}
          <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
                <tr>
                  <th
                    onClick={() => {
                      if (keySortCol === 'name') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setKeySortCol('name'); setKeySortDir('asc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Key Name</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th className="py-3 px-4 font-medium text-neutral-500">Secret Prefix</th>
                  <th
                    onClick={() => {
                      if (keySortCol === 'createdAt') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setKeySortCol('createdAt'); setKeySortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Created</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (keySortCol === 'lastUsed') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setKeySortCol('lastUsed'); setKeySortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Last Used</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (keySortCol === 'requests') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setKeySortCol('requests'); setKeySortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Requests</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th className="py-3 px-4 font-medium text-neutral-500">Status</th>
                  <th className="py-3 px-4 text-right font-medium text-neutral-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {processedKeys.map((key) => (
                  <tr key={key.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                    <td className="py-3 px-4 font-medium text-neutral-900">
                      <div className="flex items-center gap-2">
                        <Key className="h-3.5 w-3.5 text-neutral-400" />
                        <span>{key.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-600">
                      <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px]">
                        {key.prefix}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-neutral-500">{key.createdAt}</td>
                    <td className="py-3 px-4 text-neutral-500">{key.lastUsed}</td>
                    <td className="py-3 px-4 font-mono font-medium text-neutral-800">
                      {key.requests.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                        active
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end" ref={confirmDeleteKeyId === key.id ? deleteKeyBtnRef : undefined}>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(key.prefix);
                            toast.success('Key prefix copied to clipboard');
                          }}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
                          title="Copy Key Prefix"
                        >
                          <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                        </button>
                        {confirmDeleteKeyId === key.id ? (
                          <button
                            onClick={() => {
                              onDeleteKey(key.id);
                              setConfirmDeleteKeyId(null);
                              toast.success(`Revoked ${key.name}`);
                            }}
                            className="h-7 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Confirm Revoke
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteKeyId(key.id)}
                            className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                            title="Revoke / Delete Key"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {processedKeys.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-neutral-400 text-xs italic">
                      No API keys match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. TAB CONTENT: ANALYTICS (4 TOP CARDS + RETRIEVAL & USAGE TABLES!) */}
      {/* ==================================================================== */}
      {currentTab === 'analytics' && (
        <div className="space-y-8">
          {/* ----------------------------------------------------------------- */}
          {/* THE 4 TOP CARDS FROM DASHBOARD (SCOPED TO THIS GROUP, GLASSY ACCENTS) */}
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
                {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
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
                {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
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
                {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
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

            {/* CARD 4: Latent Vector Space Topology (Canvas/SVG Topology Scoped to Group) */}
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
                {/* Dynamic primary metric with torph TextMorph and zero layout shift */}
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
          {/* TABLE B: MODEL USAGE & TOKEN ALLOCATION LOGS (IN ANALYTICS AS REQUESTED!) */}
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
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5. TAB CONTENT: CHATS */}
      {/* ==================================================================== */}
      {currentTab === 'chats' && (
        <div className="space-y-4">
          {/* Table Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Chat Sessions & Conversation Logs
                </h3>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                  {processedChats.length} sessions
                </span>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                Conversations processed and verified through {activeGroup.name}.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {/* Search */}
              <div className="relative shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search prompts..."
                  value={chatSearch}
                  onChange={(e) => setChatSearch(e.target.value)}
                  className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
                />
              </div>

              {/* Channel filter */}
              <Select value={chatChannelFilter} onValueChange={setChatChannelFilter}>
                <SelectTrigger className="h-8 rounded-full bg-neutral-100/90 border-neutral-200/40 px-3 text-xs text-neutral-700 font-medium cursor-pointer shadow-none whitespace-nowrap shrink-0">
                  <SelectValue placeholder="Channel" />
                </SelectTrigger>
                <SelectContent align="end" className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                  <SelectItem value="all" className="rounded-lg text-xs py-1.5 cursor-pointer">All Channels</SelectItem>
                  <SelectItem value="Webhook" className="rounded-lg text-xs py-1.5 cursor-pointer">Webhook</SelectItem>
                  <SelectItem value="REST" className="rounded-lg text-xs py-1.5 cursor-pointer">REST API</SelectItem>
                  <SelectItem value="Playground" className="rounded-lg text-xs py-1.5 cursor-pointer">Playground</SelectItem>
                  <SelectItem value="Slack" className="rounded-lg text-xs py-1.5 cursor-pointer">Slack Bot</SelectItem>
                </SelectContent>
              </Select>

              {/* Export JSONL */}
              <button
                onClick={() => toast.success('Exported conversation logs (JSONL)')}
                className="h-8 inline-flex items-center rounded-full bg-neutral-100 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Export JSONL
              </button>

              {/* Clear All History with in-place confirm */}
              <div ref={confirmClearChats ? clearChatsBtnRef : undefined} className="shrink-0">
                {confirmClearChats ? (
                  <button
                    onClick={() => {
                      groupChats.forEach((c) => onDeleteChat(c.id));
                      setConfirmClearChats(false);
                      toast.success('Cleared all chat history');
                    }}
                    className="h-8 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Confirm Clear All
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmClearChats(true)}
                    className="h-8 inline-flex items-center rounded-full bg-neutral-200/80 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Clear History
                  </button>
                )}
              </div>

              {/* Maximize */}
              <button
                onClick={() => setIsChatsModalOpen(true)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
                title="Maximize Chats Table"
              >
                <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Sleek Minimal Table Design */}
          <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
                <tr>
                  <th
                    onClick={() => {
                      if (chatSortCol === 'name') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setChatSortCol('name'); setChatSortDir('asc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Session ID</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th className="py-3 px-4 font-medium text-neutral-500">User Prompt Preview</th>
                  <th className="py-3 px-4 font-medium text-neutral-500">Channel</th>
                  <th
                    onClick={() => {
                      if (chatSortCol === 'date') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setChatSortCol('date'); setChatSortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Date & Time</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (chatSortCol === 'duration') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setChatSortCol('duration'); setChatSortDir('asc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Duration</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (chatSortCol === 'tokens') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setChatSortCol('tokens'); setChatSortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Tokens</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (chatSortCol === 'spend') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else { setChatSortCol('spend'); setChatSortDir('desc'); }
                    }}
                    className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Spend</span>
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right font-medium text-neutral-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {processedChats.map((chat) => (
                  <tr key={chat.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                    <td className="py-3 px-4 font-mono text-neutral-900 font-medium">{chat.name}</td>
                    <td className="py-3 px-4 text-neutral-600 truncate max-w-xs font-mono text-[11px]">
                      {chat.userQuery}
                    </td>
                    <td className="py-3 px-4">
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                        {chat.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-neutral-500 font-mono text-[11px]">{chat.date}</td>
                    <td className="py-3 px-4 font-mono text-neutral-600">{chat.duration}</td>
                    <td className="py-3 px-4 font-mono text-neutral-600">{chat.tokens.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-neutral-900">{chat.spend}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end" ref={confirmDeleteChatId === chat.id ? deleteChatBtnRef : undefined}>
                        {confirmDeleteChatId === chat.id ? (
                          <button
                            onClick={() => {
                              onDeleteChat(chat.id);
                              setConfirmDeleteChatId(null);
                              toast.success(`Deleted ${chat.name}`);
                            }}
                            className="h-7 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteChatId(chat.id)}
                            className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                            title="Delete conversation"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {processedChats.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-neutral-400 text-xs italic">
                      No chat sessions match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 6. TAB CONTENT: SETTINGS (NEW TAB!) */}
      {/* ==================================================================== */}
      {currentTab === 'settings' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-neutral-900">
              Bot Group Settings & Configuration
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Manage identity, model routing, retrieval parameters, and lifecycle for {activeGroup.name}.
            </p>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CARD 1: Identity & Metadata */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-neutral-600" />
                <h4 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                  Identity & Metadata
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-neutral-600 font-medium mb-1">Group Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl bg-neutral-50 border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <div>
                  <label className="block text-neutral-600 font-medium mb-1">URL Identifier / Slug</label>
                  <div className="flex items-center rounded-xl bg-neutral-100 border border-neutral-200 px-3 py-2 text-xs font-mono text-neutral-600">
                    <span>https://api.ragvfs.internal/v1/</span>
                    <input
                      type="text"
                      value={editSlug}
                      onChange={(e) => setEditSlug(e.target.value)}
                      className="bg-transparent font-mono text-neutral-900 focus:outline-none flex-1 ml-0.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-600 font-medium mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full rounded-xl bg-neutral-50 border border-neutral-200 p-2.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSaveSettings}
                    className="h-8 inline-flex items-center rounded-full bg-neutral-900 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                  >
                    Save Identity Changes
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 2: Model Routing & RAG Defaults */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-neutral-600" />
                <h4 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                  Model Routing & RAG Defaults
                </h4>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-neutral-600 font-medium mb-1">Default Reasoning Engine</label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger className="w-full rounded-xl bg-neutral-50 border-neutral-200 text-xs text-neutral-900 cursor-pointer shadow-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                      <SelectItem value="claude-3-5-sonnet" className="rounded-lg text-xs py-1.5 cursor-pointer">
                        Claude 3.5 Sonnet (Recommended)
                      </SelectItem>
                      <SelectItem value="gpt-4o" className="rounded-lg text-xs py-1.5 cursor-pointer">
                        GPT-4o (Omni)
                      </SelectItem>
                      <SelectItem value="gemini-1-5-pro" className="rounded-lg text-xs py-1.5 cursor-pointer">
                        Gemini 1.5 Pro
                      </SelectItem>
                      <SelectItem value="llama-3-3-70b" className="rounded-lg text-xs py-1.5 cursor-pointer">
                        Llama 3.3 70B (Edge Self-Hosted)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-neutral-600 font-medium mb-1">Embedding Partition</label>
                  <Select value={selectedEmbedding} onValueChange={setSelectedEmbedding}>
                    <SelectTrigger className="w-full rounded-xl bg-neutral-50 border-neutral-200 text-xs text-neutral-900 cursor-pointer shadow-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                      <SelectItem value="text-embedding-3-large" className="rounded-lg text-xs py-1.5 cursor-pointer">
                        text-embedding-3-large (3072 dims)
                      </SelectItem>
                      <SelectItem value="gemini-embedding-004" className="rounded-lg text-xs py-1.5 cursor-pointer">
                        gemini-embedding-004 (768 dims)
                      </SelectItem>
                      <SelectItem value="bge-large-en-v1-5" className="rounded-lg text-xs py-1.5 cursor-pointer">
                        bge-large-en-v1.5 (1024 dims)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-neutral-600 font-medium mb-1">System Grounding Prompt</label>
                  <textarea
                    rows={3}
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    className="w-full rounded-xl bg-neutral-50 border border-neutral-200 p-2.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 resize-none font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>

            {/* CARD 3: Vector Retrieval Thresholds */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-neutral-600" />
                <h4 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                  Retrieval & Vector Bounds
                </h4>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex items-center justify-between text-neutral-600 font-medium mb-1.5">
                    <span>Cosine Similarity Cutoff</span>
                    <span className="font-mono text-neutral-900 font-semibold">{similarityThreshold.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="0.95"
                    step="0.01"
                    value={similarityThreshold}
                    onChange={(e) => setSimilarityThreshold(parseFloat(e.target.value))}
                    className="w-full accent-neutral-900 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-400 font-mono mt-0.5">
                    <span>0.50 (Loose recall)</span>
                    <span>0.95 (Strict match)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-600 font-medium mb-1">Top-K Retrieved Chunks</label>
                  <Select value={topKChunks} onValueChange={setTopKChunks}>
                    <SelectTrigger className="w-full rounded-xl bg-neutral-50 border-neutral-200 text-xs text-neutral-900 cursor-pointer shadow-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
                      <SelectItem value="4" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 4 Chunks (Ultra Fast)</SelectItem>
                      <SelectItem value="8" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 8 Chunks (Balanced)</SelectItem>
                      <SelectItem value="12" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 12 Chunks (High Recall)</SelectItem>
                      <SelectItem value="16" className="rounded-lg text-xs py-1.5 cursor-pointer">Top 16 Chunks (Exhaustive)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div>
                    <span className="block font-medium text-neutral-800">Hybrid Keyword + Vector Search</span>
                    <span className="text-[11px] text-neutral-400">Combines BM25 sparse index with KNN dense vector reranking.</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hybridSearch}
                    onClick={() => setHybridSearch(!hybridSearch)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      hybridSearch ? 'bg-neutral-900' : 'bg-neutral-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        hybridSearch ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 4: Danger Zone (With in-place Red Confirm Delete Button) */}
            <div className="rounded-2xl border border-red-200/80 bg-red-50/20 p-6 space-y-4 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <h4 className="text-xs font-semibold text-red-700 uppercase tracking-wider">
                    Danger Zone
                  </h4>
                </div>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                  Permanently delete <strong className="text-neutral-900">{activeGroup.name}</strong>, unlink all attached documents, revoke all {groupKeys.length} API keys, and purge conversation logs.
                </p>
                <div className="mt-3 rounded-xl bg-red-100/50 p-3 text-[11px] text-red-800">
                  ⚠️ This action cannot be reversed. Any active client chatbots pointing to this group will immediately return 404 unauthorized.
                </div>
              </div>

              {/* IN-PLACE RED CONFIRM DELETE BUTTON */}
              <div className="pt-4 flex justify-end">
                {confirmDeleteGroup ? (
                  <button
                    ref={deleteGroupBtnRef}
                    onClick={handleExecuteDeleteGroup}
                    className="h-9 inline-flex items-center gap-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white px-5 text-xs font-medium transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Click again to confirm delete</span>
                  </button>
                ) : (
                  <button
                    ref={deleteGroupBtnRef}
                    onClick={() => setConfirmDeleteGroup(true)}
                    className="h-9 inline-flex items-center rounded-full border border-red-300 bg-white hover:bg-red-50 text-red-600 px-4 text-xs font-medium transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                  >
                    Delete Bot Group
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 7. FULLSCREEN MAXIMIZE MODALS (PORTALED VIA createPortal TO BODY) */}
      {/* ==================================================================== */}
      {mounted && isDocsModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Knowledge Base Documents
                </h3>
                <p className="text-xs text-neutral-500">
                  Full multi-cluster knowledge base document partitions and retrieval metrics.
                </p>
              </div>
              <button
                onClick={() => setIsDocsModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Document Name</th>
                    <th className="py-3 px-4 font-medium">Format</th>
                    <th className="py-3 px-4 font-medium">Size</th>
                    <th className="py-3 px-4 font-medium">Total Queries</th>
                    <th className="py-3 px-4 font-medium">Accuracy</th>
                    <th className="py-3 px-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium flex items-center gap-2">
                        <GenericDocIcon format={doc.format} />
                        <span>{doc.name}</span>
                      </td>
                      <td className="py-3 px-4 font-mono uppercase text-neutral-500">{doc.format}</td>
                      <td className="py-3 px-4 font-mono text-neutral-500">{doc.sizeFormatted}</td>
                      <td className="py-3 px-4 font-mono font-medium">{doc.queryCount.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-emerald-700 font-semibold">{doc.accuracy}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setIsDocsModalOpen(false);
                            onSelectDoc(doc.id);
                          }}
                          className="h-7 inline-flex items-center rounded-full bg-neutral-100 px-3 text-xs text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Open Document
                        </button>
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

      {mounted && isKeysModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Scoped API Keys
                </h3>
                <p className="text-xs text-neutral-500">
                  Full listing of active client tokens and authorization prefixes.
                </p>
              </div>
              <button
                onClick={() => setIsKeysModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Key Name</th>
                    <th className="py-3 px-4 font-medium">Prefix</th>
                    <th className="py-3 px-4 font-medium">Created</th>
                    <th className="py-3 px-4 font-medium">Last Used</th>
                    <th className="py-3 px-4 font-medium">Requests</th>
                    <th className="py-3 px-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedKeys.map((key) => (
                    <tr key={key.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium text-neutral-900">{key.name}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{key.prefix}</td>
                      <td className="py-3 px-4 text-neutral-500">{key.createdAt}</td>
                      <td className="py-3 px-4 text-neutral-500">{key.lastUsed}</td>
                      <td className="py-3 px-4 font-mono font-medium">{key.requests.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(key.prefix);
                            toast.success('Key prefix copied');
                          }}
                          className="h-7 inline-flex items-center rounded-full bg-neutral-100 px-3 text-xs text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Copy
                        </button>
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

      {mounted && isChatsModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Chat Conversations Full Session History
                </h3>
                <p className="text-xs text-neutral-500">
                  All user queries, channels, execution duration, tokens, and verification status.
                </p>
              </div>
              <button
                onClick={() => setIsChatsModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Session ID</th>
                    <th className="py-3 px-4 font-medium">User Prompt</th>
                    <th className="py-3 px-4 font-medium">Channel</th>
                    <th className="py-3 px-4 font-medium">Date & Time</th>
                    <th className="py-3 px-4 font-medium">Duration</th>
                    <th className="py-3 px-4 font-medium">Tokens</th>
                    <th className="py-3 px-4 text-right font-medium">Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedChats.map((c) => (
                    <tr key={c.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-mono font-medium text-neutral-900">{c.name}</td>
                      <td className="py-3 px-4 text-neutral-700 font-mono text-[11px] max-w-sm truncate">{c.userQuery}</td>
                      <td className="py-3 px-4">
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                          {c.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-neutral-500 font-mono text-[11px]">{c.date}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{c.duration}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{c.tokens.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-neutral-900">{c.spend}</td>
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
