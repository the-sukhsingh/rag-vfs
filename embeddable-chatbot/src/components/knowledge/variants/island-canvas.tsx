import React, { useState, useRef } from 'react';
import {
  Sidebar as SidebarIcon,
  FileText,
  FolderKanban,
  UploadCloud,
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
  Globe2,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
  GLOBAL_TRAFFIC,
} from '../knowledge-data';
import { VariantProps } from './pure-monochrome';
import { toast } from 'sonner';

export function IslandCanvas({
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedGroupIds, setExpandedGroupIds] = useState<Record<string, boolean>>({
    'grp-1': true,
  });
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterTimespan, setFilterTimespan] = useState<string>('7d');
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDoc = documents.find((d) => d.id === selectedDocId) || null;
  const activeGroup = groups.find((g) => g.id === selectedGroupId) || null;

  const toggleGroupExpand = (groupId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedGroupIds((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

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
        lineCount: Math.floor(file.size / 60) + 14,
        uploadedAt: 'Just now',
        queryCount: 0,
        accuracy: '100%',
        groups: selectedGroupId ? [groups.find((g) => g.id === selectedGroupId)?.name || 'General'] : ['Production Bot'],
        tags: ['island-drop'],
        content: `# ${file.name}\n\nIngested on ${new Date().toLocaleDateString()}.\n\nReady for retrieval queries in Island Canvas.`,
      };
      onAddDocument(newDoc);
      toast.success(`Dropped ${file.name} into Knowledge Base`);
      onSelectDoc(newDoc.id);
    }
  };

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

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-neutral-100 text-neutral-900 select-none p-3 gap-3">
      {/* Invisible file drop overlay across entire workspace */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="absolute inset-0 z-40 pointer-events-none"
      >
        {isDraggingOver && (
          <div className="pointer-events-auto absolute inset-4 z-50 flex flex-col items-center justify-center rounded-3xl bg-neutral-900/90 text-white backdrop-blur-md">
            <UploadCloud className="h-14 w-14 mb-4 text-neutral-300" strokeWidth={1.5} />
            <p className="text-xl font-medium tracking-tight">Drop files anywhere to import</p>
            <p className="text-xs text-neutral-400 mt-2">
              Virtual File System will index chunks automatically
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
              lineCount: 120,
              uploadedAt: 'Just now',
              queryCount: 0,
              accuracy: '100%',
              groups: ['Production Bot'],
              tags: ['canvas-upload'],
              content: `# ${file.name}\n\nIngested into Island Canvas.`,
            };
            onAddDocument(newDoc);
            toast.success(`Imported ${file.name}`);
            onSelectDoc(newDoc.id);
          }
        }}
      />

      {/* SIDEBAR ISLAND */}
      <aside
        className={`flex flex-col justify-between rounded-3xl bg-white p-4 transition-all duration-150 ${
          sidebarOpen ? 'w-72' : 'w-20 items-center'
        }`}
      >
        <div className="flex flex-col gap-6">
          {/* Top Bar: Logo & Collapse Button */}
          {sidebarOpen ? (
            <div className="flex items-center justify-between px-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-neutral-900 text-white font-mono font-bold text-sm">
                  K
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold tracking-tight text-neutral-900">
                    Knowledge Base
                  </span>
                  <span className="text-[10px] text-neutral-500">Autonomous VFS</span>
                </div>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                title="Collapse sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            /* Collapsed: Logo & collapse button stacked vertically */
            <div className="flex flex-col items-center gap-3 pt-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-900 text-white font-mono font-bold text-sm cursor-pointer"
                title="Knowledge Base"
              >
                K
              </div>
              <button
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

          {/* Group 1: Documents */}
          <div className="flex flex-col">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-xs font-semibold text-neutral-500">
                  Documents
                </span>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                  {documents.length}
                </span>
              </div>
            ) : (
              <div className="my-1 flex justify-center" title="Documents">
                <FileText className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
              </div>
            )}

            {/* Constrained height: max 6-7 docs at once with scrollbar */}
            <div className="max-h-[220px] overflow-y-auto space-y-1 pr-1">
              {documents.map((doc) => {
                const isSelected = selectedDocId === doc.id;
                if (!sidebarOpen) {
                  return (
                    <button
                      key={doc.id}
                      onClick={() => onSelectDoc(doc.id)}
                      title={`${doc.name} (${doc.queryCount} queries)`}
                      className={`flex h-9 w-9 items-center justify-center rounded-2xl mx-auto ${
                        isSelected
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                      }`}
                    >
                      <FileText className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  );
                }

                return (
                  <button
                    key={doc.id}
                    onClick={() => onSelectDoc(doc.id)}
                    className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-xs text-left transition-colors duration-100 ${
                      isSelected
                        ? 'bg-neutral-900 text-white font-medium'
                        : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <FileText
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected ? 'text-white' : 'text-neutral-400'
                        }`}
                        strokeWidth={1.5}
                      />
                      <span className="truncate">{doc.name}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono shrink-0 ${
                        isSelected ? 'text-neutral-300' : 'text-neutral-400'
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
                className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-neutral-100 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Upload Document</span>
              </button>
            )}
          </div>

          {/* Group 2: Groups */}
          <div className="flex flex-col">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-xs font-semibold text-neutral-500">
                  Groups
                </span>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                  {groups.length}
                </span>
              </div>
            ) : (
              <div className="my-1 flex justify-center" title="Groups">
                <FolderKanban className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
              </div>
            )}

            {/* Constrained list for groups */}
            <div className="max-h-[300px] overflow-y-auto space-y-1 pr-1">
              {groups.map((group) => {
                const isGroupActive = selectedGroupId === group.id && !selectedDocId;
                const isExpanded = expandedGroupIds[group.id];

                if (!sidebarOpen) {
                  return (
                    <button
                      key={group.id}
                      onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                      title={group.name}
                      className={`flex h-9 w-9 items-center justify-center rounded-2xl mx-auto ${
                        isGroupActive
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                      }`}
                    >
                      <span className="text-[11px] font-mono font-bold">
                        {group.name.slice(0, 2).toUpperCase()}
                      </span>
                    </button>
                  );
                }

                return (
                  <div key={group.id} className="flex flex-col">
                    <div
                      onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                      className={`flex items-center justify-between rounded-2xl px-3 py-2 text-xs cursor-pointer ${
                        isGroupActive
                          ? 'bg-neutral-900 text-white font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FolderKanban
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isGroupActive ? 'text-white' : 'text-neutral-400'
                          }`}
                          strokeWidth={1.5}
                        />
                        <span className="truncate font-medium">{group.name}</span>
                      </div>
                      <button
                        onClick={(e) => toggleGroupExpand(group.id, e)}
                        className={`p-1 rounded-full ${
                          isGroupActive ? 'text-white hover:bg-neutral-800' : 'text-neutral-400 hover:bg-neutral-200'
                        }`}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="ml-4 mt-1 space-y-0.5 pl-2">
                        <button
                          onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left ${
                            isGroupActive && activeGroupTab === 'knowledge-base'
                              ? 'bg-neutral-100 text-neutral-900 font-semibold'
                              : 'text-neutral-500 hover:bg-neutral-100/70 hover:text-neutral-900'
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                          <span>Knowledge Base</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'api-keys')}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left ${
                            isGroupActive && activeGroupTab === 'api-keys'
                              ? 'bg-neutral-100 text-neutral-900 font-semibold'
                              : 'text-neutral-500 hover:bg-neutral-100/70 hover:text-neutral-900'
                          }`}
                        >
                          <Key className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                          <span>API Keys</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'analytics')}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left ${
                            isGroupActive && activeGroupTab === 'analytics'
                              ? 'bg-neutral-100 text-neutral-900 font-semibold'
                              : 'text-neutral-500 hover:bg-neutral-100/70 hover:text-neutral-900'
                          }`}
                        >
                          <BarChart3 className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                          <span>Analytics</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'chat-history')}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left ${
                            isGroupActive && activeGroupTab === 'chat-history'
                              ? 'bg-neutral-100 text-neutral-900 font-semibold'
                              : 'text-neutral-500 hover:bg-neutral-100/70 hover:text-neutral-900'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                          <span>Chat History</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'usage')}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left ${
                            isGroupActive && activeGroupTab === 'usage'
                              ? 'bg-neutral-100 text-neutral-900 font-semibold'
                              : 'text-neutral-500 hover:bg-neutral-100/70 hover:text-neutral-900'
                          }`}
                        >
                          <Coins className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                          <span>Usage</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        {sidebarOpen ? (
          <div className="rounded-2xl bg-neutral-100 p-3 text-xs">
            <span className="text-neutral-500 font-medium block">Cluster Sync</span>
            <span className="text-neutral-900 font-semibold block mt-0.5">Global POSIX Ready</span>
          </div>
        ) : (
          <div className="h-2 w-2 rounded-full bg-neutral-400 mx-auto" />
        )}
      </aside>

      {/* MAIN VIEW AREA (ISLANDS CANVAS) */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        {/* CASE 2: DOCUMENT SELECTED */}
        {activeDoc ? (
          <div className="flex h-full w-full gap-3">
            {/* Column 1: Document View Island (4/5 width) */}
            <div className="w-4/5 rounded-3xl bg-white p-8 flex flex-col h-full overflow-y-auto">
              <div className="flex items-center justify-between pb-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <button onClick={() => onSelectDoc(null)} className="hover:text-neutral-900">
                      Overview
                    </button>
                    <span>/</span>
                    <span className="text-neutral-700 font-medium">{activeDoc.name}</span>
                  </div>
                  <h1 className="text-xl font-bold tracking-tight text-neutral-900 mt-1">
                    {activeDoc.name}
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs text-neutral-700">
                    <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                    <input
                      type="text"
                      placeholder="Search document text..."
                      value={docSearchQuery}
                      onChange={(e) => setDocSearchQuery(e.target.value)}
                      className="bg-transparent text-xs text-neutral-900 focus:outline-none w-44"
                    />
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(activeDoc.content);
                      toast.success('Document copied');
                    }}
                    className="rounded-full bg-neutral-100 px-4 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
                  >
                    Copy
                  </button>
                  <button
                    onClick={() => onSelectDoc(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              <div className="flex-1 rounded-2xl bg-neutral-50 p-8 text-neutral-800 text-sm leading-relaxed whitespace-pre-wrap overflow-y-auto">
                {activeDoc.content}
              </div>
            </div>

            {/* Column 2: Metadata Island (1/5 width) */}
            <div className="w-1/5 rounded-3xl bg-white p-6 flex flex-col justify-between">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                    Properties
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1">
                      <span className="text-neutral-500">File Type</span>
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
                      <span className="text-neutral-500">Created</span>
                      <span className="text-neutral-900">{activeDoc.uploadedAt}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                    Assigned Groups
                  </h3>
                  <div className="flex flex-col gap-1.5">
                    {activeDoc.groups.map((g) => (
                      <span
                        key={g}
                        className="rounded-xl bg-neutral-100 px-3 py-1.5 text-xs text-neutral-800 font-medium"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {activeDoc.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] text-neutral-600 font-mono"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                    Retrieval Stats
                  </h3>
                  <div className="rounded-2xl bg-neutral-100 p-4 space-y-1">
                    <span className="text-[10px] text-neutral-500 block">Total Invocations</span>
                    <span className="text-xl font-bold font-mono text-neutral-900 block">
                      {activeDoc.queryCount.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-neutral-500 block pt-1">
                      {activeDoc.accuracy} citation confidence
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6 space-y-2">
                <button
                  onClick={() => toast.success(`Re-indexing ${activeDoc.name}`)}
                  className="w-full flex items-center justify-center gap-2 rounded-full bg-neutral-100 py-2.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Re-index Vectors</span>
                </button>
                <button
                  onClick={() => {
                    onDeleteDoc(activeDoc.id);
                    toast.success(`Deleted ${activeDoc.name}`);
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-full bg-neutral-900 py-2.5 text-xs font-medium text-white hover:bg-neutral-800"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Delete Document</span>
                </button>
              </div>
            </div>
          </div>
        ) : activeGroup ? (
          /* CASE 3: GROUP SELECTED */
          <div className="max-w-5xl mx-auto w-full space-y-4">
            {/* Group Header Island */}
            <div className="rounded-3xl bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
                  {activeGroup.name}
                </h1>
                <p className="text-xs text-neutral-500 mt-1">{activeGroup.description}</p>
              </div>

              <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 p-1.5">
                {(
                  [
                    { id: 'knowledge-base', label: 'Knowledge Base' },
                    { id: 'api-keys', label: 'API Keys' },
                    { id: 'analytics', label: 'Analytics' },
                    { id: 'chat-history', label: 'Chat History' },
                    { id: 'usage', label: 'Usage' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onSelectGroup(activeGroup.id, t.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-100 ${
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

            {/* Sub View Island */}
            <div className="rounded-3xl bg-white p-6">
              {activeGroupTab === 'knowledge-base' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500">
                      {groupDocs.length} Knowledge Documents
                    </span>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      + Add Document
                    </button>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/80 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Name</th>
                          <th className="py-3 px-4 font-medium">Size</th>
                          <th className="py-3 px-4 font-medium">Queries</th>
                          <th className="py-3 px-4 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {groupDocs.map((d) => (
                          <tr key={d.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium">
                              <button onClick={() => onSelectDoc(d.id)} className="hover:underline">
                                {d.name}
                              </button>
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-500">{d.sizeFormatted}</td>
                            <td className="py-3 px-4 font-mono">{d.queryCount}</td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  onDeleteDoc(d.id);
                                  toast.success(`Removed ${d.name}`);
                                }}
                                className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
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

              {activeGroupTab === 'api-keys' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500">API Credentials</span>
                    <button
                      onClick={() => {
                        const name = prompt('Key Name:');
                        if (name) onAddApiKey(activeGroup.id, name);
                      }}
                      className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      + Generate Key
                    </button>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/80 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Key Name</th>
                          <th className="py-3 px-4 font-medium">Prefix</th>
                          <th className="py-3 px-4 font-medium">Requests</th>
                          <th className="py-3 px-4 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {groupKeys.map((k) => (
                          <tr key={k.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium">{k.name}</td>
                            <td className="py-3 px-4 font-mono text-neutral-600">{k.prefix}</td>
                            <td className="py-3 px-4 font-mono">{k.requests.toLocaleString()}</td>
                            <td className="py-3 px-4 text-right space-x-1">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(k.prefix);
                                  toast.success('Copied');
                                }}
                                className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200"
                              >
                                <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                              <button
                                onClick={() => {
                                  onDeleteKey(k.id);
                                  toast.success('Revoked');
                                }}
                                className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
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

              {activeGroupTab === 'analytics' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <span className="text-xs text-neutral-500 font-medium">Total Tokens</span>
                      <span className="text-2xl font-bold font-mono text-neutral-900 block mt-1">
                        {activeGroup.tokensFormatted}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <span className="text-xs text-neutral-500 font-medium">Spend</span>
                      <span className="text-2xl font-bold font-mono text-neutral-900 block mt-1">
                        {activeGroup.spendFormatted}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <span className="text-xs text-neutral-500 font-medium">Documents</span>
                      <span className="text-2xl font-bold font-mono text-neutral-900 block mt-1">
                        {activeGroup.documentCount}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={() => {
                        onDeleteGroup(activeGroup.id);
                        toast.success(`Deleted ${activeGroup.name}`);
                      }}
                      className="rounded-full bg-neutral-900 px-5 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      Delete Group
                    </button>
                  </div>
                </div>
              )}

              {activeGroupTab === 'chat-history' && (
                <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100/80 text-neutral-500">
                      <tr>
                        <th className="py-3 px-4 font-medium">Session</th>
                        <th className="py-3 px-4 font-medium">Query</th>
                        <th className="py-3 px-4 font-medium">Tokens</th>
                        <th className="py-3 px-4 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {groupChats.map((c) => (
                        <tr key={c.id} className="hover:bg-neutral-100/50">
                          <td className="py-3 px-4 font-medium">{c.name}</td>
                          <td className="py-3 px-4 text-neutral-600 truncate max-w-xs">{c.userQuery}</td>
                          <td className="py-3 px-4 font-mono">{c.tokens}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                onDeleteChat(c.id);
                                toast.success('Deleted chat');
                              }}
                              className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeGroupTab === 'usage' && (
                <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100/80 text-neutral-500">
                      <tr>
                        <th className="py-3 px-4 font-medium">Model</th>
                        <th className="py-3 px-4 font-medium">Input</th>
                        <th className="py-3 px-4 font-medium">Output</th>
                        <th className="py-3 px-4 font-medium">Total Spend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {groupUsage.map((u) => (
                        <tr key={u.id} className="hover:bg-neutral-100/50">
                          <td className="py-3 px-4 font-medium">{u.model}</td>
                          <td className="py-3 px-4 font-mono text-neutral-600">{u.inputTokens.toLocaleString()}</td>
                          <td className="py-3 px-4 font-mono text-neutral-600">{u.outputTokens.toLocaleString()}</td>
                          <td className="py-3 px-4 font-mono font-medium">{u.spend}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* CASE 1: DASHBOARD OVERVIEW */
          <div className="max-w-6xl mx-auto w-full space-y-6">
            {/* Top Toolbar Island */}
            <div className="rounded-3xl bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
                  Dashboard
                </h1>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Knowledge metrics, groups, and invocation telemetry.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs text-neutral-700">
                  <Filter className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                  <select
                    value={filterGroup}
                    onChange={(e) => setFilterGroup(e.target.value)}
                    className="bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Groups</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs text-neutral-700">
                  <Calendar className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                  <select
                    value={filterTimespan}
                    onChange={(e) => setFilterTimespan(e.target.value)}
                    className="bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="24h">24h</option>
                    <option value="7d">7 Days</option>
                    <option value="30d">30 Days</option>
                    <option value="all">All Time</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 4 Cards Grid Islands */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-3xl bg-white p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    Total Queries
                  </span>
                  <div className="text-2xl font-bold font-mono text-neutral-900 mt-1">165,420</div>
                </div>
                <div className="mt-4 flex items-end gap-1.5 h-8">
                  {[35, 60, 50, 85, 75, 90, 80, 100].map((h, i) => (
                    <div key={i} style={{ height: `${h}%` }} className="flex-1 rounded-sm bg-neutral-300" />
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    Tokens Consumed
                  </span>
                  <div className="text-2xl font-bold font-mono text-neutral-900 mt-1">20.4M</div>
                </div>
                <div className="mt-4 text-xs text-neutral-500 font-mono">
                  16.8M prompt / 3.6M comp
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    Total Spend
                  </span>
                  <div className="text-2xl font-bold font-mono text-neutral-900 mt-1">$142.60</div>
                </div>
                <div className="mt-4 flex items-end gap-1.5 h-8">
                  {[25, 40, 55, 45, 70, 60, 85, 80].map((h, i) => (
                    <div key={i} style={{ height: `${h}%` }} className="flex-1 rounded-sm bg-neutral-800" />
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    Source Documents
                  </span>
                  <div className="text-2xl font-bold font-mono text-neutral-900 mt-1">{documents.length}</div>
                </div>
                <div className="mt-4 text-xs text-neutral-500">
                  1,840 VFS partitions
                </div>
              </div>
            </div>

            {/* Geographical Traffic Origin Island */}
            <div className="rounded-3xl bg-white p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 text-neutral-500" strokeWidth={1.5} />
                  <span className="text-xs font-semibold text-neutral-900">
                    Geographic Ingress
                  </span>
                </div>
                <span className="text-[11px] text-neutral-400">Globe distribution</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {GLOBAL_TRAFFIC.map((item) => (
                  <div key={item.region} className="rounded-2xl bg-neutral-50 p-4 space-y-1">
                    <span className="text-xs text-neutral-500 truncate block">{item.region}</span>
                    <span className="text-xl font-bold font-mono text-neutral-900 block">
                      {item.percentage}%
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono block">
                      {item.requests} queries
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Groups Table Island */}
            <div className="rounded-3xl bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Bot Groups
                </h3>
                <span className="text-xs text-neutral-500">{groups.length} active</span>
              </div>

              <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-100/70 text-neutral-500">
                    <tr>
                      <th className="py-3 px-4 font-medium">Group Name</th>
                      <th className="py-3 px-4 font-medium">Date Created</th>
                      <th className="py-3 px-4 font-medium">Documents</th>
                      <th className="py-3 px-4 font-medium">API Keys</th>
                      <th className="py-3 px-4 font-medium">Tokens</th>
                      <th className="py-3 px-4 font-medium">Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {groups.map((group) => (
                      <tr
                        key={group.id}
                        onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                        className="cursor-pointer hover:bg-neutral-100/60"
                      >
                        <td className="py-3 px-4 font-medium text-neutral-900">{group.name}</td>
                        <td className="py-3 px-4 text-neutral-500">{group.createdAt}</td>
                        <td className="py-3 px-4 font-mono">{group.documentCount}</td>
                        <td className="py-3 px-4 font-mono">{group.apiKeyCount}</td>
                        <td className="py-3 px-4 font-mono">{group.tokensFormatted}</td>
                        <td className="py-3 px-4 font-mono font-medium">{group.spendFormatted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Chats Island */}
            <div className="rounded-3xl bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Recent Activity
                </h3>
                <span className="text-xs text-neutral-500">Live sessions</span>
              </div>

              <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-100/70 text-neutral-500">
                    <tr>
                      <th className="py-3 px-4 font-medium">Session</th>
                      <th className="py-3 px-4 font-medium">Date</th>
                      <th className="py-3 px-4 font-medium">Duration</th>
                      <th className="py-3 px-4 font-medium">Tokens</th>
                      <th className="py-3 px-4 font-medium">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {chats.map((chat) => (
                      <tr key={chat.id} className="hover:bg-neutral-100/50">
                        <td className="py-3 px-4 font-medium text-neutral-900">{chat.name}</td>
                        <td className="py-3 px-4 text-neutral-500">{chat.date}</td>
                        <td className="py-3 px-4 font-mono">{chat.duration}</td>
                        <td className="py-3 px-4 font-mono">{chat.tokens}</td>
                        <td className="py-3 px-4 font-mono font-medium">{chat.spend}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

