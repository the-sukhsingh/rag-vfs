import React, { useState, useRef } from 'react';
import {
  Sidebar as SidebarIcon,
  Search,
  Trash2,
  RefreshCw,
  Key,
  BarChart3,
  MessageSquare,
  Coins,
  ChevronRight,
  ChevronDown,
  X,
  Copy,
  Plus,
  Filter,
  Calendar,
  ArrowLeft,
  Settings,
  Bell,
  Check,
  Tag,
  UploadCloud,
  FileText,
} from 'lucide-react';
import {
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
  GroupAnalyticsMetric,
  INITIAL_GROUP_ANALYTICS,
} from '../knowledge-data';
import { GlobeView } from '../globe-view';
import { VariantProps } from './pure-monochrome';
import { toast } from 'sonner';

// ============================================================================
// ELEGANT ICONS MATCHING IMAGE 2 (LIGHT & MONOCHROME FRIENDLY)
// ============================================================================

/** Rounded folder icon with soft colored outline and gentle fill (matching Image 2) */
function ElegantFolderIcon({
  color = 'blue',
  isOpen = false,
}: {
  color?: 'blue' | 'green' | 'pink' | 'orange' | 'neutral';
  isOpen?: boolean;
}) {
  const colorMap = {
    blue: {
      stroke: '#0284c7', // sky-600
      fill: 'rgba(56, 189, 248, 0.16)',
    },
    green: {
      stroke: '#16a34a', // emerald-600
      fill: 'rgba(74, 222, 128, 0.16)',
    },
    pink: {
      stroke: '#db2777', // pink-600
      fill: 'rgba(244, 114, 182, 0.16)',
    },
    orange: {
      stroke: '#ea580c', // orange-600
      fill: 'rgba(251, 146, 60, 0.16)',
    },
    neutral: {
      stroke: '#525252', // neutral-600
      fill: 'rgba(0, 0, 0, 0.05)',
    },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M2.5 5.5C2.5 4.39543 3.39543 3.5 4.5 3.5H7.79289C8.32332 3.5 8.83207 3.71071 9.20711 4.08579L10.4142 5.29289C10.7893 5.66797 11.298 5.87868 11.8284 5.87868H15.5C16.6046 5.87868 17.5 6.77325 17.5 7.87868V14.5C17.5 15.6046 16.6046 16.5 15.5 16.5H4.5C3.39543 16.5 2.5 15.6046 2.5 14.5V5.5Z"
        fill={c.fill}
        stroke={c.stroke}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {isOpen && (
        <path
          d="M2.5 8.5H17.5L16 16.5H4L2.5 8.5Z"
          fill={c.fill}
          stroke={c.stroke}
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}

/** Elegant Code / TSX document icon (matching app.tsx in Image 2) */
function CodeDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[9px] font-semibold tracking-tighter ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      &lt;/&gt;
    </div>
  );
}

/** Elegant Markdown / Doc icon with star/lines (matching Summary.md in Image 2) */
function MarkdownDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      <svg
        width="11"
        height="11"
        viewBox="0 0 16 16"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M8 0L9.5 5.5L15 7L9.5 8.5L8 14L6.5 8.5L1 7L6.5 5.5L8 0Z" />
      </svg>
    </div>
  );
}

/** Elegant Audio / Waveform icon (matching Voice memo.m4a in Image 2) */
function AudioDocIcon({ isSelected }: { isSelected?: boolean }) {
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      <div className="flex items-center gap-[1.5px] h-2.5">
        <span
          className={`w-[1.5px] h-1.5 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
        <span
          className={`w-[1.5px] h-2.5 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
        <span
          className={`w-[1.5px] h-2 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
        <span
          className={`w-[1.5px] h-1 rounded-full ${
            isSelected ? 'bg-neutral-200' : 'bg-neutral-700'
          }`}
        />
      </div>
    </div>
  );
}

/** Elegant PDF / Text Document Icon */
function GenericDocIcon({
  format,
  isSelected,
}: {
  format: string;
  isSelected?: boolean;
}) {
  if (format === 'json' || format === 'tsx' || format === 'ts' || format === 'js') {
    return <CodeDocIcon isSelected={isSelected} />;
  }
  if (format === 'md') {
    return <MarkdownDocIcon isSelected={isSelected} />;
  }
  if (format === 'm4a' || format === 'mp3') {
    return <AudioDocIcon isSelected={isSelected} />;
  }
  return (
    <div
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[8px] font-bold uppercase tracking-tight ${
        isSelected
          ? 'bg-neutral-800 text-neutral-200'
          : 'bg-neutral-200/80 text-neutral-700'
      }`}
    >
      {format.slice(0, 3)}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT: PURE MONOCHROME WITH PREVIOUS LIGHT NEUTRAL SIDEBAR SCHEME
// ============================================================================

export function PureMonochrome({
  documents,
  groups,
  apiKeys,
  chats,
  usage,
  selectedDocId,
  selectedGroupId,
  activeGroupTab,
  onSelectDoc,
  onSelectGroup,
  onDeleteDoc,
  onDeleteGroup,
  onDeleteKey,
  onDeleteChat,
  onAddDocument,
  onAddApiKey,
}: VariantProps) {
  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [expandedGroupIds, setExpandedGroupIds] = useState<Record<string, boolean>>({
    'grp-1': true,
  });

  // Filters state
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterTimespan, setFilterTimespan] = useState<string>('7d');

  // Document view controls
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [showChunkView, setShowChunkView] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);

  // Drag and drop overlay state
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Group analytics state
  const [groupAnalytics] = useState<GroupAnalyticsMetric[]>(INITIAL_GROUP_ANALYTICS);

  // Destructive confirmation state
  const [confirmDeleteDocId, setConfirmDeleteDocId] = useState<string | null>(null);
  const [confirmDeleteGroupId, setConfirmDeleteGroupId] = useState<string | null>(null);
  const [confirmDeleteKeyId, setConfirmDeleteKeyId] = useState<string | null>(null);
  const [confirmResetUsage, setConfirmResetUsage] = useState(false);

  // Key creation modal state
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');

  const activeDoc = documents.find((d) => d.id === selectedDocId) || null;
  const activeGroup = groups.find((g) => g.id === selectedGroupId) || null;

  const toggleGroupExpand = (groupId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedGroupIds((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  // Drag & drop handlers for the entire window overlay
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const newDoc: DocumentItem = {
        id: `doc-${Date.now()}`,
        name: file.name,
        format: file.name.endsWith('.pdf')
          ? 'pdf'
          : file.name.endsWith('.json')
          ? 'json'
          : 'md',
        sizeBytes: file.size,
        sizeFormatted: `${(file.size / 1024).toFixed(1)} KB`,
        lineCount: Math.floor(file.size / 70) + 12,
        uploadedAt: 'Just now',
        queryCount: 0,
        accuracy: '100%',
        groups: selectedGroupId
          ? [groups.find((g) => g.id === selectedGroupId)?.name || 'Production Bot']
          : ['Production Bot'],
        tags: ['uploaded', 'vfs-indexed'],
        content: `# ${file.name}\n\nIngestion verified on ${new Date().toLocaleDateString()}.\n\nPOSIX virtual file system partition created for zero-hallucination semantic search. Ready for retrieval.`,
        chunks: [
          {
            id: `chk-${Date.now()}-1`,
            title: 'Virtual File Partition Root',
            content: `Ingested source from ${file.name}. Memory slice verified with SHA-256 fingerprinting.`,
            byteRange: `bytes 0-${file.size}`,
          },
        ],
      };
      onAddDocument(newDoc);
      toast.success(`Imported "${file.name}" into knowledge store`);
      onSelectDoc(newDoc.id);
    }
  };

  // Filtered lists
  const filteredGroups =
    filterGroup === 'all'
      ? groups
      : groups.filter((g) => g.id === filterGroup);

  const groupDocs = activeGroup
    ? documents.filter((d) => d.groups.includes(activeGroup.name))
    : [];
  const groupKeys = activeGroup
    ? apiKeys.filter((k) => k.groupId === activeGroup.id)
    : [];
  const groupChats = activeGroup
    ? chats.filter((c) => c.groupId === activeGroup.id)
    : [];
  const groupUsage = activeGroup
    ? usage.filter((u) => u.groupId === activeGroup.id)
    : [];
  const activeGroupAnalytics = activeGroup
    ? groupAnalytics.filter((a) => a.groupId === activeGroup.id)
    : [];

  // Filter sidebar documents by search
  const displayedSidebarDocs = sidebarSearch
    ? documents.filter((d) =>
        d.name.toLowerCase().includes(sidebarSearch.toLowerCase())
      )
    : documents;

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-neutral-100 text-neutral-900 select-none">
      {/* Invisible full-area drag and drop overlay */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="absolute inset-0 z-40 pointer-events-none"
      >
        {isDraggingOver && (
          <div className="pointer-events-auto absolute inset-4 z-50 flex flex-col items-center justify-center rounded-3xl bg-neutral-900/90 text-white backdrop-blur-md">
            <UploadCloud className="h-14 w-14 mb-4 text-neutral-300" strokeWidth={1.5} />
            <p className="text-xl font-medium tracking-tight">Drop files to ingest immediately</p>
            <p className="text-xs text-neutral-400 mt-2">
              Supports .md, .txt, .pdf, .json, and .csv for virtual file system embedding
            </p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const newDoc: DocumentItem = {
              id: `doc-${Date.now()}`,
              name: file.name,
              format: 'md',
              sizeBytes: file.size,
              sizeFormatted: `${(file.size / 1024).toFixed(1)} KB`,
              lineCount: 110,
              uploadedAt: 'Just now',
              queryCount: 0,
              accuracy: '100%',
              groups: selectedGroupId
                ? [groups.find((g) => g.id === selectedGroupId)?.name || 'Production Bot']
                : ['Production Bot'],
              tags: ['imported'],
              content: `# ${file.name}\n\nIngested successfully into knowledge store.`,
            };
            onAddDocument(newDoc);
            toast.success(`Imported ${file.name}`);
            onSelectDoc(newDoc.id);
          }
        }}
      />

      {/* ================================================================== */}
      {/* SIDEBAR: PREVIOUS LIGHT NEUTRAL SCHEME + ELEGANT IMAGE 2 ICONS      */}
      {/* NO SCROLLBAR AT ALL + SMOOTH EMIL KOWALSKI CUBIC-BEZIER MOTION     */}
      {/* ================================================================== */}
      <aside
        style={{
          transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
        }}
        className={`relative flex flex-col justify-between bg-neutral-100 text-neutral-900 shrink-0 z-30 transition-[width] duration-250 ${
          sidebarOpen ? 'w-[260px]' : 'w-[64px]'
        }`}
      >
        {/* Top Section */}
        <div className="flex flex-col gap-4 p-3 overflow-hidden">
          {/* Top Bar: Brand Logo & Collapse Toggle */}
          {sidebarOpen ? (
            <div className="flex items-center justify-between px-1 pt-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex items-center gap-2.5 cursor-pointer group"
              >
                {/* Previous brand icon: clean monochrome K badge */}
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 text-white font-mono font-semibold text-sm">
                  K
                </div>
                <div className="flex flex-col whitespace-nowrap overflow-hidden transition-opacity duration-150">
                  <span className="text-sm font-semibold tracking-tight text-neutral-900 leading-none">
                    Knowledge
                  </span>
                  <span className="text-[10px] text-neutral-500 mt-1 font-mono">
                    RAG-VFS Studio
                  </span>
                </div>
              </div>

              {/* Collapse button on top right */}
              <button
                onClick={() => setSidebarOpen(false)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            /* Collapsed Mode: Logo on top, collapse button stacked vertically */
            <div className="flex flex-col items-center gap-3 pt-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 text-white font-mono font-semibold text-sm cursor-pointer"
                title="Knowledge Studio"
              >
                K
              </div>
              <button
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

          {/* Search bar matching Image 1 in previous light scheme */}
          {sidebarOpen ? (
            <div className="relative flex items-center rounded-xl bg-neutral-200/60 px-2.5 py-1.5 text-xs text-neutral-600 transition-colors hover:bg-neutral-200/90">
              <Search className="h-3.5 w-3.5 text-neutral-400 shrink-0" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                className="ml-2 w-full bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
              />
              <span className="shrink-0 rounded bg-neutral-300/70 px-1.5 py-0.5 text-[10px] font-mono text-neutral-600">
                Ctrl K
              </span>
            </div>
          ) : (
            <button
              onClick={() => setSidebarOpen(true)}
              title="Search (Ctrl+K)"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 mx-auto"
            >
              <Search className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}

          {/* Group 1: Documents (Constrained max 6-7 items, NO SCROLLBAR AT ALL) */}
          <div className="flex flex-col mt-1">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-2 mb-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Documents
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  {documents.length}
                </span>
              </div>
            ) : (
              <div className="my-1 flex justify-center" title="Documents">
                <FileText className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
              </div>
            )}

            {/* Constrained height with scrollbar COMPLETELY HIDDEN */}
            <div className="max-h-[210px] overflow-y-auto space-y-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {displayedSidebarDocs.map((doc) => {
                const isSelected = selectedDocId === doc.id;
                if (!sidebarOpen) {
                  return (
                    <button
                      key={doc.id}
                      onClick={() => onSelectDoc(doc.id)}
                      title={`${doc.name} • ${doc.sizeFormatted}`}
                      aria-label={doc.name}
                      className={`flex h-8 w-8 items-center justify-center rounded-xl mx-auto transition-colors duration-100 ${
                        isSelected
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
                      }`}
                    >
                      <GenericDocIcon format={doc.format} isSelected={isSelected} />
                    </button>
                  );
                }

                return (
                  <button
                    key={doc.id}
                    onClick={() => onSelectDoc(doc.id)}
                    className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors duration-100 ${
                      isSelected
                        ? 'bg-neutral-900 text-white font-medium'
                        : 'text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2 min-w-0">
                      <GenericDocIcon format={doc.format} isSelected={isSelected} />
                      <span className="truncate whitespace-nowrap">{doc.name}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono shrink-0 ${
                        isSelected ? 'text-neutral-300' : 'text-neutral-400 group-hover:text-neutral-600'
                      }`}
                    >
                      {doc.sizeFormatted}
                    </span>
                  </button>
                );
              })}
            </div>

            {sidebarOpen && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-1 flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 transition-colors"
              >
                <Plus className="h-3 w-3" strokeWidth={1.5} />
                <span>Upload document</span>
              </button>
            )}
          </div>

          {/* Group 2: Groups (Folders matching Image 2, NO SCROLLBAR AT ALL) */}
          <div className="flex flex-col mt-2">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-2 mb-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Groups
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  {groups.length}
                </span>
              </div>
            ) : (
              <div className="my-1 flex justify-center" title="Groups">
                <ElegantFolderIcon color="neutral" />
              </div>
            )}

            {/* Constrained list for groups with scrollbar COMPLETELY HIDDEN */}
            <div className="max-h-[260px] overflow-y-auto space-y-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {groups.map((group, idx) => {
                const isGroupActive = selectedGroupId === group.id && !selectedDocId;
                const isExpanded = expandedGroupIds[group.id];

                // Palette matching Image 2 folder colors: blue, green, pink, orange
                const folderColors: Array<'blue' | 'green' | 'pink' | 'orange'> = [
                  'blue',
                  'green',
                  'pink',
                  'orange',
                ];
                const folderColor = folderColors[idx % folderColors.length];

                if (!sidebarOpen) {
                  return (
                    <button
                      key={group.id}
                      onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                      title={group.name}
                      aria-label={group.name}
                      className={`flex h-8 w-8 items-center justify-center rounded-xl mx-auto transition-colors duration-100 ${
                        isGroupActive
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
                      }`}
                    >
                      <ElegantFolderIcon color={folderColor} isOpen={isGroupActive} />
                    </button>
                  );
                }

                return (
                  <div key={group.id} className="flex flex-col">
                    {/* Folder Header Row matching Image 2 */}
                    <div
                      onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                      className={`group flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs cursor-pointer transition-colors duration-100 ${
                        isGroupActive
                          ? 'bg-neutral-900 text-white font-medium'
                          : 'text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate min-w-0">
                        {/* Chevron disclosure caret */}
                        <button
                          onClick={(e) => toggleGroupExpand(group.id, e)}
                          className={`p-0.5 rounded ${
                            isGroupActive ? 'text-neutral-300 hover:text-white' : 'text-neutral-400 hover:text-neutral-700'
                          }`}
                        >
                          <ChevronRight
                            className={`h-3 w-3 shrink-0 transition-transform duration-150 ${
                              isExpanded ? 'rotate-90' : ''
                            }`}
                            strokeWidth={2}
                          />
                        </button>

                        {/* Elegant Folder Icon with soft color */}
                        <ElegantFolderIcon
                          color={folderColor}
                          isOpen={isExpanded || isGroupActive}
                        />

                        <span className="truncate whitespace-nowrap">{group.name}</span>
                      </div>

                      {/* Document count badge matching Image 2 */}
                      <span
                        className={`text-[11px] font-mono shrink-0 ${
                          isGroupActive ? 'text-neutral-300' : 'text-neutral-400 group-hover:text-neutral-600'
                        }`}
                      >
                        {group.documentCount}
                      </span>
                    </div>

                    {/* 5 Sub items: 1. Knowledge Base, 2. API Keys, 3. Analytics, 4. Chat History, 5. Usage */}
                    {isExpanded && (
                      <div className="ml-5 mt-0.5 space-y-0.5 pl-2.5 border-l border-neutral-300/70">
                        <button
                          onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-[11px] text-left transition-colors duration-100 ${
                            isGroupActive && activeGroupTab === 'knowledge-base'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <FileText className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                          <span className="whitespace-nowrap">Knowledge Base</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'api-keys')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-[11px] text-left transition-colors duration-100 ${
                            isGroupActive && activeGroupTab === 'api-keys'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <Key className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                          <span className="whitespace-nowrap">API Keys</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'analytics')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-[11px] text-left transition-colors duration-100 ${
                            isGroupActive && activeGroupTab === 'analytics'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <BarChart3 className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                          <span className="whitespace-nowrap">Analytics</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'chat-history')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-[11px] text-left transition-colors duration-100 ${
                            isGroupActive && activeGroupTab === 'chat-history'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <MessageSquare className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                          <span className="whitespace-nowrap">Chat History</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'usage')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-[11px] text-left transition-colors duration-100 ${
                            isGroupActive && activeGroupTab === 'usage'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <Coins className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                          <span className="whitespace-nowrap">Usage</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Bottom Toolbar matching previous neutral scheme */}
        <div className="p-3 border-t border-neutral-200/80">
          {sidebarOpen ? (
            <div className="space-y-2">
              <button
                onClick={() => toast.info('Settings panel')}
                className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-xs text-neutral-600 hover:bg-neutral-200/80 hover:text-neutral-900 transition-colors"
              >
                <Settings className="h-4 w-4 text-neutral-500" strokeWidth={1.5} />
                <span className="whitespace-nowrap">Settings</span>
              </button>

              <div className="flex items-center justify-between rounded-xl bg-neutral-200/60 px-2.5 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-900 text-[10px] font-bold text-white">
                    P
                  </div>
                  <span className="text-xs text-neutral-800 font-medium truncate">
                    Production Cluster
                  </span>
                </div>
                <Bell className="h-3.5 w-3.5 text-neutral-500 hover:text-neutral-900 cursor-pointer shrink-0" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => toast.info('Settings panel')}
                title="Settings"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
              >
                <Settings className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <div
                className="flex h-6 w-6 items-center justify-center rounded-md bg-neutral-900 text-[10px] font-bold text-white"
                title="Production Cluster"
              >
                P
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ================================================================== */}
      {/* MAIN CONTENT AREA: CLEAN LIGHT CANVAS                               */}
      {/* ================================================================== */}
      <main className="flex-1 flex flex-col h-full overflow-hidden p-2.5">
        <div className="relative flex-1 rounded-3xl bg-white overflow-y-auto">
          {/* ======================================================== */}
          {/* CASE 2: WHEN ANY DOCUMENT IS SELECTED (4/5 and 1/5 RATIO) */}
          {/* ======================================================== */}
          {activeDoc ? (
            <div className="flex h-full w-full">
              {/* Column 1: Document View (4/5 width) */}
              <div className="w-4/5 flex flex-col h-full overflow-y-auto p-8">
                {/* Header breadcrumb & search */}
                <div className="flex items-center justify-between pb-6">
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <button
                      onClick={() => onSelectDoc(null)}
                      className="hover:text-neutral-800 transition-colors duration-100"
                    >
                      Knowledge
                    </button>
                    <span>/</span>
                    <span className="text-neutral-700 font-medium">{activeDoc.name}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Live search input */}
                    <div className="flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600">
                      <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                      <input
                        type="text"
                        placeholder="Search document text..."
                        value={docSearchQuery}
                        onChange={(e) => setDocSearchQuery(e.target.value)}
                        className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-48"
                      />
                      {docSearchQuery && (
                        <button
                          onClick={() => setDocSearchQuery('')}
                          className="text-neutral-400 hover:text-neutral-700"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    {/* View Switcher: Document vs Semantic Chunks */}
                    <div className="flex items-center rounded-full bg-neutral-100 p-0.5 text-xs">
                      <button
                        onClick={() => setShowChunkView(false)}
                        className={`rounded-full px-3 py-1 font-medium transition-colors duration-100 ${
                          !showChunkView ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Source
                      </button>
                      <button
                        onClick={() => setShowChunkView(true)}
                        className={`rounded-full px-3 py-1 font-medium transition-colors duration-100 ${
                          showChunkView ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        VFS Chunks ({activeDoc.chunks?.length || 2})
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(activeDoc.content);
                        toast.success('Document copied to clipboard');
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Copy</span>
                    </button>

                    <button
                      onClick={() => onSelectDoc(null)}
                      title="Close document"
                      aria-label="Close document"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                    >
                      <X className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Main Content Viewer (4/5 width container) */}
                <div className="max-w-3xl mx-auto w-full flex-1">
                  {!showChunkView ? (
                    <div className="rounded-2xl bg-neutral-50 p-8 text-neutral-800 font-sans text-sm leading-relaxed whitespace-pre-wrap selection:bg-neutral-300">
                      {docSearchQuery ? (
                        activeDoc.content.split(new RegExp(`(${docSearchQuery})`, 'gi')).map((part, i) =>
                          part.toLowerCase() === docSearchQuery.toLowerCase() ? (
                            <mark key={i} className="bg-neutral-300 text-neutral-950 rounded px-0.5">
                              {part}
                            </mark>
                          ) : (
                            part
                          )
                        )
                      ) : (
                        activeDoc.content
                      )}
                    </div>
                  ) : (
                    /* Semantic Chunks Breakdown View */
                    <div className="space-y-4">
                      <div className="text-xs text-neutral-500 mb-2">
                        POSIX Virtual File System deterministic vector partitions for this document.
                      </div>
                      {(activeDoc.chunks || [
                        {
                          id: 'chk-1',
                          title: 'Primary Section',
                          content: activeDoc.content.slice(0, 300),
                          byteRange: 'bytes 0-300',
                        },
                      ]).map((chunk, idx) => (
                        <div key={chunk.id} className="rounded-2xl bg-neutral-50 p-6 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-neutral-900">
                              Chunk #{idx + 1}: {chunk.title}
                            </span>
                            <span className="font-mono text-neutral-400 text-[11px]">
                              {chunk.byteRange}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-700 leading-relaxed font-mono whitespace-pre-wrap">
                            {chunk.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Column 2: Metadata & Controls (1/5 width) */}
              <div className="w-1/5 bg-neutral-50 flex flex-col justify-between p-6">
                <div className="space-y-6">
                  {/* File Metadata */}
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-3">
                      Metadata
                    </h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1">
                        <span className="text-neutral-500">Format</span>
                        <span className="font-mono text-neutral-900 uppercase font-medium">{activeDoc.format}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-neutral-500">Size</span>
                        <span className="font-mono text-neutral-900 font-medium">{activeDoc.sizeFormatted}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-neutral-500">Lines</span>
                        <span className="font-mono text-neutral-900 font-medium">{activeDoc.lineCount}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-neutral-500">Uploaded</span>
                        <span className="text-neutral-900">{activeDoc.uploadedAt}</span>
                      </div>
                    </div>
                  </div>

                  {/* Included in Groups */}
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-3">
                      Included In Groups
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDoc.groups.map((g) => (
                        <span
                          key={g}
                          className="rounded-full bg-neutral-200/80 px-2.5 py-1 text-[11px] text-neutral-800 font-medium"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                        Tags
                      </h3>
                      <button
                        onClick={() => setIsAddingTag((v) => !v)}
                        className="text-[10px] text-neutral-500 hover:text-neutral-900"
                      >
                        + Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {activeDoc.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-neutral-200/60 px-2.5 py-0.5 text-[10px] text-neutral-600 font-mono"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>

                    {isAddingTag && (
                      <div className="mt-2 flex items-center gap-1">
                        <input
                          type="text"
                          placeholder="tag-name"
                          value={newTagInput}
                          onChange={(e) => setNewTagInput(e.target.value)}
                          className="flex-1 rounded-full bg-neutral-200/70 px-2.5 py-1 text-[11px] text-neutral-900 focus:outline-none"
                        />
                        <button
                          onClick={() => {
                            if (newTagInput.trim()) {
                              activeDoc.tags.push(newTagInput.trim());
                              setNewTagInput('');
                              setIsAddingTag(false);
                              toast.success('Tag added');
                            }
                          }}
                          className="rounded-full bg-neutral-900 px-2 py-1 text-[10px] text-white"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Analytics */}
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-3">
                      Document Analytics
                    </h3>
                    <div className="rounded-2xl bg-neutral-100 p-3 space-y-3">
                      <div>
                        <span className="text-[10px] text-neutral-500 block">Queries Matched</span>
                        <span className="text-base font-semibold text-neutral-900 font-mono">
                          {activeDoc.queryCount.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-500 block">Retrieval Hit Rate</span>
                        <span className="text-xs font-semibold text-neutral-900 font-mono">
                          {activeDoc.accuracy}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-500 block">Avg Latency</span>
                        <span className="text-xs font-mono text-neutral-700">380ms</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Controls */}
                <div className="pt-6 space-y-2">
                  <button
                    onClick={() => {
                      toast.success(`Re-indexing vectors for ${activeDoc.name}...`);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-200/80 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-300/80"
                  >
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Re-index Vectors</span>
                  </button>

                  {/* Safe Confirmation Delete state */}
                  {confirmDeleteDocId === activeDoc.id ? (
                    <div className="rounded-2xl bg-neutral-200 p-2 space-y-1.5 text-center">
                      <span className="text-[11px] font-medium text-neutral-900 block">
                        Confirm deletion?
                      </span>
                      <div className="flex gap-1 justify-center">
                        <button
                          onClick={() => {
                            onDeleteDoc(activeDoc.id);
                            setConfirmDeleteDocId(null);
                            toast.success(`Deleted ${activeDoc.name}`);
                          }}
                          className="rounded-full bg-neutral-900 px-3 py-1 text-xs text-white"
                        >
                          Yes, delete
                        </button>
                        <button
                          onClick={() => setConfirmDeleteDocId(null)}
                          className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700 hover:bg-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteDocId(activeDoc.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Delete Document</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : activeGroup ? (
            /* ======================================================== */
            /* CASE 3: WHEN ANY GROUP IS SELECTED FROM THE LEFT SIDEBAR */
            /* ======================================================== */
            <div className="p-8 max-w-6xl mx-auto space-y-8">
              {/* Group Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSelectGroup(null)}
                      className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                      title="Back to Platform Dashboard"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                    <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
                      {activeGroup.name}
                    </h1>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-mono text-neutral-600">
                      /{activeGroup.slug}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1 max-w-xl pl-8">
                    {activeGroup.description}
                  </p>
                </div>

                {/* Sub Tab Switcher Pills */}
                <div className="flex items-center gap-1 rounded-full bg-neutral-100 p-1">
                  {(
                    [
                      { id: 'knowledge-base', label: '1. Knowledge Base' },
                      { id: 'api-keys', label: '2. API Keys' },
                      { id: 'analytics', label: '3. Analytics' },
                      { id: 'chat-history', label: '4. Chat History' },
                      { id: 'usage', label: '5. Usage' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onSelectGroup(activeGroup.id, t.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-100 ${
                        activeGroupTab === t.id
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Group Stat Cards (4 Cards for this group) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Group Invocations
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      {activeGroup.id === 'grp-1'
                        ? '104,210'
                        : activeGroup.id === 'grp-2'
                        ? '48,190'
                        : activeGroup.id === 'grp-3'
                        ? '18,400'
                        : '8,410'}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-neutral-500 mt-3">
                    99.4% citation accuracy
                  </div>
                </div>

                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Tokens Consumed
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      {activeGroup.tokensFormatted}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-neutral-500 mt-3">
                    Scoped to {activeGroup.name}
                  </div>
                </div>

                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Total Spend
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      {activeGroup.spendFormatted}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-neutral-500 mt-3">
                    Billed to workspace
                  </div>
                </div>

                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Linked Documents
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      {groupDocs.length} Docs
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-neutral-500 mt-3">
                    {groupDocs.length * 140} vector chunks
                  </div>
                </div>
              </div>

              {/* -------------------------------------------------------- */}
              {/* SUB-VIEW A: KNOWLEDGE BASE */}
              {/* -------------------------------------------------------- */}
              {activeGroupTab === 'knowledge-base' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Knowledge Base Documents
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Documents linked to {activeGroup.name} for retrieval grounding.
                      </p>
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Attach Document</span>
                    </button>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Document Name</th>
                          <th className="py-3 px-4 font-medium">Format</th>
                          <th className="py-3 px-4 font-medium">Size</th>
                          <th className="py-3 px-4 font-medium">Total Queries</th>
                          <th className="py-3 px-4 font-medium">Accuracy</th>
                          <th className="py-3 px-4 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-neutral-800">
                        {groupDocs.map((doc) => (
                          <tr key={doc.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium">
                              <button
                                onClick={() => onSelectDoc(doc.id)}
                                className="hover:underline flex items-center gap-2 text-neutral-900"
                              >
                                <GenericDocIcon format={doc.format} />
                                <span>{doc.name}</span>
                              </button>
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-500 uppercase">
                              {doc.format}
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-500">
                              {doc.sizeFormatted}
                            </td>
                            <td className="py-3 px-4 font-mono">{doc.queryCount}</td>
                            <td className="py-3 px-4 font-mono">{doc.accuracy}</td>
                            <td className="py-3 px-4 text-right space-x-1">
                              <button
                                onClick={() => onSelectDoc(doc.id)}
                                className="rounded-full bg-neutral-200/80 px-2.5 py-1 text-[11px] font-medium text-neutral-800 hover:bg-neutral-300/80"
                              >
                                View Doc
                              </button>
                              <button
                                onClick={() => {
                                  onDeleteDoc(doc.id);
                                  toast.success(`Removed ${doc.name} from group`);
                                }}
                                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900"
                                title="Delete document"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* -------------------------------------------------------- */}
              {/* SUB-VIEW B: API KEYS */}
              {/* -------------------------------------------------------- */}
              {activeGroupTab === 'api-keys' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Group API Keys
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Scoped tokens for authorizing client chatbots and backend requests.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsCreateKeyOpen(true)}
                      className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Generate API Key</span>
                    </button>
                  </div>

                  {isCreateKeyOpen && (
                    <div className="rounded-2xl bg-neutral-100 p-4 flex items-center justify-between gap-4">
                      <div className="flex-1 flex items-center gap-2">
                        <span className="text-xs text-neutral-600 font-medium">Key Name:</span>
                        <input
                          type="text"
                          placeholder="e.g. Webhook Staging Client"
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          className="flex-1 rounded-full bg-white px-3 py-1.5 text-xs text-neutral-900 focus:outline-none"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (newKeyName.trim()) {
                              onAddApiKey(activeGroup.id, newKeyName.trim());
                              setNewKeyName('');
                              setIsCreateKeyOpen(false);
                              toast.success('Generated new API key');
                            }
                          }}
                          className="rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white"
                        >
                          Generate
                        </button>
                        <button
                          onClick={() => setIsCreateKeyOpen(false)}
                          className="rounded-full bg-neutral-200 px-3 py-1.5 text-xs text-neutral-700 hover:bg-neutral-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Key Name</th>
                          <th className="py-3 px-4 font-medium">Secret Prefix</th>
                          <th className="py-3 px-4 font-medium">Created</th>
                          <th className="py-3 px-4 font-medium">Last Used</th>
                          <th className="py-3 px-4 font-medium">Requests</th>
                          <th className="py-3 px-4 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-neutral-800">
                        {groupKeys.map((key) => (
                          <tr key={key.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium">{key.name}</td>
                            <td className="py-3 px-4 font-mono text-neutral-600">{key.prefix}</td>
                            <td className="py-3 px-4 text-neutral-500">{key.createdAt}</td>
                            <td className="py-3 px-4 text-neutral-500">{key.lastUsed}</td>
                            <td className="py-3 px-4 font-mono">{key.requests.toLocaleString()}</td>
                            <td className="py-3 px-4 text-right space-x-1">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(key.prefix);
                                  toast.success('Key prefix copied to clipboard');
                                }}
                                className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200"
                                title="Copy Key"
                              >
                                <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                              {confirmDeleteKeyId === key.id ? (
                                <span className="inline-flex gap-1 items-center">
                                  <button
                                    onClick={() => {
                                      onDeleteKey(key.id);
                                      setConfirmDeleteKeyId(null);
                                      toast.success(`Revoked ${key.name}`);
                                    }}
                                    className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] text-white"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => setConfirmDeleteKeyId(null)}
                                    className="rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] text-neutral-700"
                                  >
                                    No
                                  </button>
                                </span>
                              ) : (
                                <button
                                  onClick={() => setConfirmDeleteKeyId(key.id)}
                                  className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
                                  title="Revoke / Delete Key"
                                >
                                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* -------------------------------------------------------- */}
              {/* SUB-VIEW C: ANALYTICS (IN TABLE FORMAT AS REQUESTED!) */}
              {/* -------------------------------------------------------- */}
              {activeGroupTab === 'analytics' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Group Retrieval Telemetry & Query Analytics
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Performance breakdown by intent pattern and retrieval endpoint.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toast.success('Analytics report exported')}
                        className="rounded-full bg-neutral-100 px-4 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
                      >
                        Export Report
                      </button>
                    </div>
                  </div>

                  {/* Analytics Table Format */}
                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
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
                        {activeGroupAnalytics.map((item) => (
                          <tr key={item.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium text-neutral-900">{item.intent}</td>
                            <td className="py-3 px-4 font-mono text-neutral-500">{item.endpoint}</td>
                            <td className="py-3 px-4 font-mono">{item.requests.toLocaleString()}</td>
                            <td className="py-3 px-4 font-mono">{item.avgLatencyMs}ms</td>
                            <td className="py-3 px-4 font-mono font-medium">{item.hitRate}</td>
                            <td className="py-3 px-4 text-right font-mono text-neutral-700">
                              {item.confidence}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Danger Zone: Delete Group Quick Action */}
                  <div className="rounded-2xl bg-neutral-100 p-5 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-900">
                        Delete Bot Group
                      </h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        This action will permanently delete {activeGroup.name} and revoke all {groupKeys.length} API keys.
                      </p>
                    </div>

                    {confirmDeleteGroupId === activeGroup.id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            onDeleteGroup(activeGroup.id);
                            setConfirmDeleteGroupId(null);
                            toast.success(`Deleted ${activeGroup.name}`);
                          }}
                          className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                        >
                          Confirm Delete
                        </button>
                        <button
                          onClick={() => setConfirmDeleteGroupId(null)}
                          className="rounded-full bg-neutral-200 px-3 py-2 text-xs text-neutral-700"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteGroupId(activeGroup.id)}
                        className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                      >
                        Delete Group
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* -------------------------------------------------------- */}
              {/* SUB-VIEW D: CHAT HISTORY (TABLE FORMAT AS REQUESTED!) */}
              {/* -------------------------------------------------------- */}
              {activeGroupTab === 'chat-history' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Group Chat Sessions & History
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Conversations processed through {activeGroup.name}.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toast.success('Exported conversation logs (JSONL)')}
                        className="rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
                      >
                        Export JSONL
                      </button>
                      <button
                        onClick={() => {
                          groupChats.forEach((c) => onDeleteChat(c.id));
                          toast.success('Cleared chat history for this group');
                        }}
                        className="rounded-full bg-neutral-200/80 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-300"
                      >
                        Clear All History
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Session ID</th>
                          <th className="py-3 px-4 font-medium">User Prompt Preview</th>
                          <th className="py-3 px-4 font-medium">Date & Time</th>
                          <th className="py-3 px-4 font-medium">Duration</th>
                          <th className="py-3 px-4 font-medium">Tokens</th>
                          <th className="py-3 px-4 font-medium">Spend</th>
                          <th className="py-3 px-4 text-right font-medium">Quick Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-neutral-800">
                        {groupChats.map((chat) => (
                          <tr key={chat.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium text-neutral-900">{chat.name}</td>
                            <td className="py-3 px-4 text-neutral-600 truncate max-w-xs font-mono text-[11px]">
                              {chat.userQuery}
                            </td>
                            <td className="py-3 px-4 text-neutral-500">{chat.date}</td>
                            <td className="py-3 px-4 font-mono">{chat.duration}</td>
                            <td className="py-3 px-4 font-mono">{chat.tokens}</td>
                            <td className="py-3 px-4 font-mono font-medium">{chat.spend}</td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  onDeleteChat(chat.id);
                                  toast.success(`Deleted ${chat.name}`);
                                }}
                                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900"
                                title="Delete chat session"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* -------------------------------------------------------- */}
              {/* SUB-VIEW E: USAGE (TABLE FORMAT AS REQUESTED!) */}
              {/* -------------------------------------------------------- */}
              {activeGroupTab === 'usage' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Token Utilization & Model Usage
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Token consumption and billing metrics for {activeGroup.name}.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toast.success('Downloaded invoice data (CSV)')}
                        className="rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
                      >
                        Download CSV
                      </button>
                      {confirmResetUsage ? (
                        <div className="flex gap-1 items-center">
                          <button
                            onClick={() => {
                              setConfirmResetUsage(false);
                              toast.success('Reset group usage counters');
                            }}
                            className="rounded-full bg-neutral-900 px-3 py-1 text-xs text-white"
                          >
                            Confirm Reset
                          </button>
                          <button
                            onClick={() => setConfirmResetUsage(false)}
                            className="rounded-full bg-neutral-200 px-3 py-1 text-xs text-neutral-700"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmResetUsage(true)}
                          className="rounded-full bg-neutral-200/80 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-300"
                        >
                          Reset Usage Logs
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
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
                        {groupUsage.map((u) => (
                          <tr key={u.id} className="hover:bg-neutral-100/50">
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
                            <td className="py-3 px-4 text-right text-neutral-500">{u.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ======================================================== */
            /* CASE 1: NOTHING IS SELECTED FROM LEFT SIDEBAR (DASHBOARD) */
            /* ======================================================== */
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

              {/* 4 Cards: Analytics and Spend Usage with numbers & sparklines */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1: Total Queries */}
                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Total Queries
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      165,420
                    </div>
                  </div>
                  {/* Visual sparkline bars */}
                  <div className="mt-4 flex items-end gap-1 h-7">
                    {[40, 65, 55, 80, 70, 95, 85, 100].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className="flex-1 rounded-sm bg-neutral-300"
                      />
                    ))}
                  </div>
                </div>

                {/* Card 2: Tokens Consumed */}
                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Tokens Consumed
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      20.4M
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-500 font-mono">
                    <span>In: 16.8M</span>
                    <span>Out: 3.6M</span>
                  </div>
                </div>

                {/* Card 3: Total Spend */}
                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Total Spend
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      $142.60
                    </div>
                  </div>
                  <div className="mt-4 flex items-end gap-1 h-7">
                    {[30, 45, 60, 50, 75, 65, 90, 85].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className="flex-1 rounded-sm bg-neutral-800"
                      />
                    ))}
                  </div>
                </div>

                {/* Card 4: Knowledge Documents */}
                <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      Vector Documents
                    </span>
                    <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
                      {documents.length} Files
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-500">
                    <span>1,840 Chunks</span>
                    <span>100% Ingested</span>
                  </div>
                </div>
              </div>

              {/* Global Traffic Origin Indicator (Minimal Globe Vector View) */}
              <GlobeView />

              {/* All Groups Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    All Bot Groups
                  </h3>
                  <span className="text-xs text-neutral-400">{filteredGroups.length} configured</span>
                </div>

                <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100/70 text-neutral-500">
                      <tr>
                        <th className="py-3 px-4 font-medium">Group Name</th>
                        <th className="py-3 px-4 font-medium">Date Created</th>
                        <th className="py-3 px-4 font-medium">Documents</th>
                        <th className="py-3 px-4 font-medium">API Keys</th>
                        <th className="py-3 px-4 font-medium">Tokens Used</th>
                        <th className="py-3 px-4 font-medium">Total Spend</th>
                        <th className="py-3 px-4 text-right font-medium">Quick Open</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-neutral-800">
                      {filteredGroups.map((group) => (
                        <tr
                          key={group.id}
                          onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                          className="cursor-pointer hover:bg-neutral-100/60"
                        >
                          <td className="py-3 px-4 font-medium text-neutral-900">
                            {group.name}
                          </td>
                          <td className="py-3 px-4 text-neutral-500">{group.createdAt}</td>
                          <td className="py-3 px-4 font-mono">{group.documentCount}</td>
                          <td className="py-3 px-4 font-mono">{group.apiKeyCount}</td>
                          <td className="py-3 px-4 font-mono">{group.tokensFormatted}</td>
                          <td className="py-3 px-4 font-mono font-medium">{group.spendFormatted}</td>
                          <td className="py-3 px-4 text-right">
                            <span className="rounded-full bg-neutral-200/80 px-2.5 py-1 text-[11px] font-medium text-neutral-800">
                              View Group
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Chats Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Recent Conversations
                  </h3>
                  <span className="text-xs text-neutral-400">Last {chats.length} sessions</span>
                </div>

                <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100/70 text-neutral-500">
                      <tr>
                        <th className="py-3 px-4 font-medium">Name</th>
                        <th className="py-3 px-4 font-medium">Date</th>
                        <th className="py-3 px-4 font-medium">Type</th>
                        <th className="py-3 px-4 font-medium">Duration</th>
                        <th className="py-3 px-4 font-medium">Tokens</th>
                        <th className="py-3 px-4 font-medium">Spend</th>
                        <th className="py-3 px-4 text-right font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-neutral-800">
                      {chats.map((chat) => (
                        <tr key={chat.id} className="hover:bg-neutral-100/50">
                          <td className="py-3 px-4 font-medium text-neutral-900">{chat.name}</td>
                          <td className="py-3 px-4 text-neutral-500">{chat.date}</td>
                          <td className="py-3 px-4 font-mono text-neutral-500">{chat.type}</td>
                          <td className="py-3 px-4 font-mono">{chat.duration}</td>
                          <td className="py-3 px-4 font-mono">{chat.tokens}</td>
                          <td className="py-3 px-4 font-mono font-medium">{chat.spend}</td>
                          <td className="py-3 px-4 text-right">
                            <span className="rounded-full bg-neutral-200/60 px-2.5 py-0.5 text-[10px] font-mono text-neutral-700">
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
      </main>
    </div>
  );
}
