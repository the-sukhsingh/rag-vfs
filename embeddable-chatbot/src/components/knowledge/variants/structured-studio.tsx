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
  Terminal,
  Clock,
  HardDrive,
  Activity,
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

export function StructuredStudio({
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
    'grp-2': false,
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
        lineCount: Math.floor(file.size / 65) + 10,
        uploadedAt: 'Just now',
        queryCount: 0,
        accuracy: '100%',
        groups: selectedGroupId ? [groups.find((g) => g.id === selectedGroupId)?.name || 'General'] : ['Production Bot'],
        tags: ['studio-ingest', 'vfs'],
        content: `# ${file.name}\n\nIngestion timestamp: ${new Date().toISOString()}\n\nVFS Chunk verification: PASSED\nPOSIX hash index generated. Ready for retrieval.`,
      };
      onAddDocument(newDoc);
      toast.success(`Ingested ${file.name}`);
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
    <div className="relative flex h-screen w-full overflow-hidden bg-neutral-200/80 text-neutral-900 select-none p-2 gap-2">
      {/* Invisible file drop overlay */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="absolute inset-0 z-40 pointer-events-none"
      >
        {isDraggingOver && (
          <div className="pointer-events-auto absolute inset-4 z-50 flex flex-col items-center justify-center rounded-2xl bg-neutral-900/95 text-white backdrop-blur-md">
            <UploadCloud className="h-12 w-12 mb-3 text-neutral-400" strokeWidth={1.5} />
            <p className="text-lg font-medium">Drop document to parse into VFS tree</p>
            <p className="text-xs text-neutral-400 mt-1">
              Deterministic memory chunker initialized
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
              lineCount: 95,
              uploadedAt: 'Just now',
              queryCount: 0,
              accuracy: '100%',
              groups: ['Production Bot'],
              tags: ['direct-upload'],
              content: `# ${file.name}\n\nIngested into Studio index.`,
            };
            onAddDocument(newDoc);
            toast.success(`Uploaded ${file.name}`);
            onSelectDoc(newDoc.id);
          }
        }}
      />

      {/* SIDEBAR */}
      <aside
        className={`flex flex-col justify-between rounded-2xl bg-white p-3.5 transition-all duration-150 ${
          sidebarOpen ? 'w-80' : 'w-16 items-center'
        }`}
      >
        <div className="flex flex-col gap-5">
          {/* Top Bar: Logo & Collapse Button */}
          {sidebarOpen ? (
            <div className="flex items-center justify-between pb-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-white font-mono text-xs font-bold">
                  S
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold tracking-tight text-neutral-900">
                    Studio Console
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono">v2.4-engine</span>
                </div>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                title="Collapse sidebar"
                className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 pt-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white font-mono text-xs font-bold cursor-pointer"
                title="Studio Console"
              >
                S
              </div>
              <button
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

          {/* Group 1: Documents */}
          <div className="flex flex-col">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-[11px] font-semibold text-neutral-500">
                  DOCUMENTS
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

            {/* Constrained height: max 6-7 items visible with scrollbar */}
            <div className="max-h-[210px] overflow-y-auto space-y-1 pr-1">
              {documents.map((doc) => {
                const isSelected = selectedDocId === doc.id;
                if (!sidebarOpen) {
                  return (
                    <button
                      key={doc.id}
                      onClick={() => onSelectDoc(doc.id)}
                      title={`${doc.name} (${doc.queryCount} queries)`}
                      className={`flex h-8 w-8 items-center justify-center rounded-full mx-auto ${
                        isSelected
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  );
                }

                return (
                  <button
                    key={doc.id}
                    onClick={() => onSelectDoc(doc.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors duration-100 ${
                      isSelected
                        ? 'bg-neutral-900 text-white'
                        : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span className={`text-[10px] font-mono uppercase px-1 py-0.5 rounded ${
                        isSelected ? 'bg-neutral-800 text-neutral-200' : 'bg-neutral-100 text-neutral-600'
                      }`}>
                        {doc.format}
                      </span>
                      <span className="truncate font-medium">{doc.name}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono shrink-0 ${
                        isSelected ? 'text-neutral-300' : 'text-neutral-400'
                      }`}
                    >
                      {doc.queryCount}q
                    </span>
                  </button>
                );
              })}
            </div>

            {sidebarOpen && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-neutral-100 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-200"
              >
                <Plus className="h-3 w-3" strokeWidth={1.5} />
                <span>Add Source Document</span>
              </button>
            )}
          </div>

          {/* Group 2: Groups */}
          <div className="flex flex-col">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-[11px] font-semibold text-neutral-500">
                  GROUPS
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
            <div className="max-h-[300px] overflow-y-auto space-y-1.5 pr-1">
              {groups.map((group) => {
                const isGroupActive = selectedGroupId === group.id && !selectedDocId;
                const isExpanded = expandedGroupIds[group.id];

                if (!sidebarOpen) {
                  return (
                    <button
                      key={group.id}
                      onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                      title={group.name}
                      className={`flex h-8 w-8 items-center justify-center rounded-full mx-auto ${
                        isGroupActive
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                      }`}
                    >
                      <span className="text-[10px] font-mono font-bold">
                        {group.name.slice(0, 2).toUpperCase()}
                      </span>
                    </button>
                  );
                }

                return (
                  <div key={group.id} className="rounded-xl bg-neutral-50 p-1 flex flex-col">
                    <div
                      onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                      className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-xs cursor-pointer ${
                        isGroupActive
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-800 hover:bg-neutral-200/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className={`h-2 w-2 rounded-full ${isGroupActive ? 'bg-neutral-300' : 'bg-neutral-400'}`} />
                        <span className="truncate font-medium">{group.name}</span>
                      </div>
                      <button
                        onClick={(e) => toggleGroupExpand(group.id, e)}
                        className="p-1 rounded-full hover:bg-neutral-300/40"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3 w-3" strokeWidth={1.5} />
                        ) : (
                          <ChevronRight className="h-3 w-3" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-1 space-y-0.5 px-1 py-1">
                        <button
                          onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                          className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-[11px] ${
                            isGroupActive && activeGroupTab === 'knowledge-base'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-600 hover:bg-neutral-200/60'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <FileText className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                            Knowledge Base
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">
                            {group.documentCount}
                          </span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'api-keys')}
                          className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-[11px] ${
                            isGroupActive && activeGroupTab === 'api-keys'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-600 hover:bg-neutral-200/60'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <Key className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                            API Keys
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">
                            {group.apiKeyCount}
                          </span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'analytics')}
                          className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-[11px] ${
                            isGroupActive && activeGroupTab === 'analytics'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-600 hover:bg-neutral-200/60'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <BarChart3 className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                            Analytics
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">99%</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'chat-history')}
                          className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-[11px] ${
                            isGroupActive && activeGroupTab === 'chat-history'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-600 hover:bg-neutral-200/60'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <MessageSquare className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                            Chat History
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">live</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'usage')}
                          className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-[11px] ${
                            isGroupActive && activeGroupTab === 'usage'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-600 hover:bg-neutral-200/60'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <Coins className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                            Usage
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">
                            {group.spendFormatted}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Footer info */}
        {sidebarOpen ? (
          <div className="rounded-xl bg-neutral-100 p-3 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-neutral-500 font-medium">Engine Mode</span>
              <span className="font-mono text-[10px] text-neutral-700 bg-neutral-200 px-1.5 py-0.5 rounded">
                DETERMINISTIC
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-1">
              <span>Zero-Hallucination VFS</span>
              <span>100% OK</span>
            </div>
          </div>
        ) : (
          <div className="h-2 w-2 rounded-full bg-neutral-400 mx-auto" />
        )}
      </aside>

      {/* MAIN VIEW AREA */}
      <main className="flex-1 flex flex-col h-full overflow-hidden rounded-2xl bg-white">
        {/* Top Workbench Toolbar */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-neutral-50">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              {activeDoc ? 'Document Inspection' : activeGroup ? 'Group Management' : 'Global Dashboard'}
            </span>
            <span className="text-neutral-300">•</span>
            <span className="text-xs font-medium text-neutral-700">
              {activeDoc ? activeDoc.name : activeGroup ? activeGroup.name : 'System Overview'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!activeDoc && !activeGroup && (
              <>
                <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs text-neutral-700">
                  <Filter className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                  <select
                    value={filterGroup}
                    onChange={(e) => setFilterGroup(e.target.value)}
                    className="bg-transparent focus:outline-none cursor-pointer text-xs"
                  >
                    <option value="all">All Groups</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs text-neutral-700">
                  <Calendar className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                  <select
                    value={filterTimespan}
                    onChange={(e) => setFilterTimespan(e.target.value)}
                    className="bg-transparent focus:outline-none cursor-pointer text-xs"
                  >
                    <option value="24h">24 Hours</option>
                    <option value="7d">7 Days</option>
                    <option value="30d">30 Days</option>
                    <option value="all">All Time</option>
                  </select>
                </div>
              </>
            )}

            {(activeDoc || activeGroup) && (
              <button
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
              >
                <span>Dashboard</span>
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto">
          {/* CASE 2: DOCUMENT SELECTED */}
          {activeDoc ? (
            <div className="flex h-full w-full">
              {/* 4/5 Column: Document View */}
              <div className="w-4/5 flex flex-col h-full overflow-y-auto p-6">
                <div className="flex items-center justify-between pb-4">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight text-neutral-900">
                      {activeDoc.name}
                    </h2>
                    <div className="flex items-center gap-3 text-[11px] font-mono text-neutral-500 mt-1">
                      <span>{activeDoc.sizeFormatted}</span>
                      <span>•</span>
                      <span>{activeDoc.lineCount} lines</span>
                      <span>•</span>
                      <span>SHA-256: 4f8b...290e</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700">
                      <Search className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                      <input
                        type="text"
                        placeholder="Filter text..."
                        value={docSearchQuery}
                        onChange={(e) => setDocSearchQuery(e.target.value)}
                        className="bg-transparent text-xs text-neutral-900 focus:outline-none w-36"
                      />
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(activeDoc.content);
                        toast.success('Copied text');
                      }}
                      className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-neutral-50 p-6 text-neutral-800 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                  {activeDoc.content}
                </div>
              </div>

              {/* 1/5 Column: Metadata & Controls */}
              <div className="w-1/5 bg-neutral-100/70 p-5 flex flex-col justify-between">
                <div className="space-y-5">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 block mb-2">
                      File Telemetry
                    </span>
                    <div className="rounded-xl bg-white p-3 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Format</span>
                        <span className="font-mono text-neutral-900 uppercase">{activeDoc.format}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Indexed</span>
                        <span className="text-neutral-900">{activeDoc.uploadedAt}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Accuracy</span>
                        <span className="font-mono text-neutral-900">{activeDoc.accuracy}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 block mb-2">
                      Group Scope
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {activeDoc.groups.map((g) => (
                        <div
                          key={g}
                          className="rounded-lg bg-white px-2.5 py-1 text-xs text-neutral-800 font-medium"
                        >
                          {g}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 block mb-2">
                      Semantic Tags
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {activeDoc.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-white px-2 py-0.5 text-[10px] text-neutral-600 font-mono"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 block mb-2">
                      Query Load
                    </span>
                    <div className="rounded-xl bg-white p-3 text-center">
                      <span className="text-2xl font-mono font-bold text-neutral-900">
                        {activeDoc.queryCount}
                      </span>
                      <span className="text-[10px] text-neutral-500 block mt-0.5">
                        retrievals served
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-4">
                  <button
                    onClick={() => toast.success(`Re-indexed ${activeDoc.name}`)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
                  >
                    <RefreshCw className="h-3 w-3" strokeWidth={1.5} />
                    <span>Re-index Chunks</span>
                  </button>
                  <button
                    onClick={() => {
                      onDeleteDoc(activeDoc.id);
                      toast.success(`Deleted ${activeDoc.name}`);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-full bg-neutral-900 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                  >
                    <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                    <span>Delete Document</span>
                  </button>
                </div>
              </div>
            </div>
          ) : activeGroup ? (
            /* CASE 3: GROUP SELECTED */
            <div className="p-6 max-w-5xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-neutral-900">
                    {activeGroup.name}
                  </h1>
                  <p className="text-xs text-neutral-500 mt-0.5">{activeGroup.description}</p>
                </div>

                <div className="flex items-center gap-1 rounded-full bg-neutral-100 p-1">
                  {(
                    [
                      { id: 'knowledge-base', label: 'Docs' },
                      { id: 'api-keys', label: 'Keys' },
                      { id: 'analytics', label: 'Metrics' },
                      { id: 'chat-history', label: 'Chats' },
                      { id: 'usage', label: 'Tokens' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onSelectGroup(activeGroup.id, t.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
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

              {activeGroupTab === 'knowledge-base' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-neutral-500">Group Source Registry</span>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      + Attach File
                    </button>
                  </div>
                  <div className="rounded-xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100 text-neutral-500 font-mono text-[11px]">
                        <tr>
                          <th className="py-2.5 px-4">FILE</th>
                          <th className="py-2.5 px-4">SIZE</th>
                          <th className="py-2.5 px-4">QUERIES</th>
                          <th className="py-2.5 px-4 text-right">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {groupDocs.map((d) => (
                          <tr key={d.id} className="hover:bg-neutral-100/60">
                            <td className="py-2.5 px-4 font-medium">
                              <button onClick={() => onSelectDoc(d.id)} className="hover:underline">
                                {d.name}
                              </button>
                            </td>
                            <td className="py-2.5 px-4 font-mono text-neutral-500">{d.sizeFormatted}</td>
                            <td className="py-2.5 px-4 font-mono">{d.queryCount}</td>
                            <td className="py-2.5 px-4 text-right">
                              <button
                                onClick={() => {
                                  onDeleteDoc(d.id);
                                  toast.success(`Removed ${d.name}`);
                                }}
                                className="rounded-full p-1 hover:bg-neutral-200 text-neutral-500 hover:text-neutral-900"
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
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-neutral-500">Scoped Authentication Keys</span>
                    <button
                      onClick={() => {
                        const name = prompt('Key Name:');
                        if (name) onAddApiKey(activeGroup.id, name);
                      }}
                      className="rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      + New Key
                    </button>
                  </div>
                  <div className="rounded-xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100 text-neutral-500 font-mono text-[11px]">
                        <tr>
                          <th className="py-2.5 px-4">NAME</th>
                          <th className="py-2.5 px-4">PREFIX</th>
                          <th className="py-2.5 px-4">REQUESTS</th>
                          <th className="py-2.5 px-4 text-right">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {groupKeys.map((k) => (
                          <tr key={k.id} className="hover:bg-neutral-100/60">
                            <td className="py-2.5 px-4 font-medium">{k.name}</td>
                            <td className="py-2.5 px-4 font-mono text-neutral-600">{k.prefix}</td>
                            <td className="py-2.5 px-4 font-mono">{k.requests.toLocaleString()}</td>
                            <td className="py-2.5 px-4 text-right space-x-1">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(k.prefix);
                                  toast.success('Copied');
                                }}
                                className="rounded-full p-1 hover:bg-neutral-200 text-neutral-500"
                              >
                                <Copy className="h-3 w-3" strokeWidth={1.5} />
                              </button>
                              <button
                                onClick={() => {
                                  onDeleteKey(k.id);
                                  toast.success('Revoked');
                                }}
                                className="rounded-full p-1 hover:bg-neutral-200 text-neutral-500 hover:text-neutral-900"
                              >
                                <Trash2 className="h-3 w-3" strokeWidth={1.5} />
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
                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-xl bg-neutral-50 p-4">
                    <span className="text-[11px] font-mono text-neutral-500">TOTAL REQUESTS</span>
                    <div className="text-xl font-bold font-mono text-neutral-900 mt-1">104,210</div>
                  </div>
                  <div className="rounded-xl bg-neutral-50 p-4">
                    <span className="text-[11px] font-mono text-neutral-500">P95 LATENCY</span>
                    <div className="text-xl font-bold font-mono text-neutral-900 mt-1">540ms</div>
                  </div>
                  <div className="rounded-xl bg-neutral-50 p-4">
                    <span className="text-[11px] font-mono text-neutral-500">ACCURACY</span>
                    <div className="text-xl font-bold font-mono text-neutral-900 mt-1">99.4%</div>
                  </div>
                </div>
              )}

              {activeGroupTab === 'chat-history' && (
                <div className="rounded-xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100 text-neutral-500 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4">SESSION</th>
                        <th className="py-2.5 px-4">PROMPT</th>
                        <th className="py-2.5 px-4">TOKENS</th>
                        <th className="py-2.5 px-4 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {groupChats.map((c) => (
                        <tr key={c.id} className="hover:bg-neutral-100/60">
                          <td className="py-2.5 px-4 font-medium">{c.name}</td>
                          <td className="py-2.5 px-4 text-neutral-600 truncate max-w-xs">{c.userQuery}</td>
                          <td className="py-2.5 px-4 font-mono">{c.tokens}</td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              onClick={() => {
                                onDeleteChat(c.id);
                                toast.success('Deleted chat');
                              }}
                              className="rounded-full p-1 hover:bg-neutral-200 text-neutral-500 hover:text-neutral-900"
                            >
                              <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeGroupTab === 'usage' && (
                <div className="rounded-xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100 text-neutral-500 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4">MODEL</th>
                        <th className="py-2.5 px-4">TOTAL TOKENS</th>
                        <th className="py-2.5 px-4">SPEND</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {groupUsage.map((u) => (
                        <tr key={u.id} className="hover:bg-neutral-100/60">
                          <td className="py-2.5 px-4 font-medium">{u.model}</td>
                          <td className="py-2.5 px-4 font-mono">{u.totalTokens.toLocaleString()}</td>
                          <td className="py-2.5 px-4 font-mono font-medium">{u.spend}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            /* CASE 1: DASHBOARD OVERVIEW */
            <div className="p-6 max-w-6xl mx-auto space-y-6">
              {/* 4 Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl bg-neutral-50 p-4">
                  <span className="text-[10px] font-mono uppercase text-neutral-400">TOTAL QUERIES</span>
                  <div className="text-xl font-bold font-mono text-neutral-900 mt-1">165,420</div>
                  <div className="text-[10px] font-mono text-neutral-500 mt-2">+12.4% this week</div>
                </div>
                <div className="rounded-xl bg-neutral-50 p-4">
                  <span className="text-[10px] font-mono uppercase text-neutral-400">TOKENS CONSUMED</span>
                  <div className="text-xl font-bold font-mono text-neutral-900 mt-1">20.4M</div>
                  <div className="text-[10px] font-mono text-neutral-500 mt-2">16.8M in / 3.6M out</div>
                </div>
                <div className="rounded-xl bg-neutral-50 p-4">
                  <span className="text-[10px] font-mono uppercase text-neutral-400">TOTAL SPEND</span>
                  <div className="text-xl font-bold font-mono text-neutral-900 mt-1">$142.60</div>
                  <div className="text-[10px] font-mono text-neutral-500 mt-2">Budget: $500.00</div>
                </div>
                <div className="rounded-xl bg-neutral-50 p-4">
                  <span className="text-[10px] font-mono uppercase text-neutral-400">INDEXED DOCUMENTS</span>
                  <div className="text-xl font-bold font-mono text-neutral-900 mt-1">{documents.length}</div>
                  <div className="text-[10px] font-mono text-neutral-500 mt-2">1,840 vector chunks</div>
                </div>
              </div>

              {/* Globe Telemetry */}
              <div className="rounded-xl bg-neutral-50 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-neutral-900 flex items-center gap-2">
                    <Globe2 className="h-4 w-4 text-neutral-500" strokeWidth={1.5} />
                    Geographical Ingress
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">Latency &lt; 35ms</span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {GLOBAL_TRAFFIC.map((t) => (
                    <div key={t.region} className="rounded-lg bg-white p-2.5">
                      <div className="text-[10px] text-neutral-500 truncate">{t.region}</div>
                      <div className="text-base font-bold font-mono text-neutral-900 mt-0.5">
                        {t.percentage}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Groups Table */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-neutral-900">Configured Bot Groups</span>
                <div className="rounded-xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100 text-neutral-500 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4">GROUP</th>
                        <th className="py-2.5 px-4">CREATED</th>
                        <th className="py-2.5 px-4">DOCS</th>
                        <th className="py-2.5 px-4">KEYS</th>
                        <th className="py-2.5 px-4">TOKENS</th>
                        <th className="py-2.5 px-4">SPEND</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {groups.map((g) => (
                        <tr
                          key={g.id}
                          onClick={() => onSelectGroup(g.id, 'knowledge-base')}
                          className="hover:bg-neutral-100/60 cursor-pointer"
                        >
                          <td className="py-2.5 px-4 font-medium">{g.name}</td>
                          <td className="py-2.5 px-4 text-neutral-500">{g.createdAt}</td>
                          <td className="py-2.5 px-4 font-mono">{g.documentCount}</td>
                          <td className="py-2.5 px-4 font-mono">{g.apiKeyCount}</td>
                          <td className="py-2.5 px-4 font-mono">{g.tokensFormatted}</td>
                          <td className="py-2.5 px-4 font-mono font-medium">{g.spendFormatted}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Chats Table */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-neutral-900">Recent Invocations</span>
                <div className="rounded-xl bg-neutral-50 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100 text-neutral-500 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4">SESSION</th>
                        <th className="py-2.5 px-4">DATE</th>
                        <th className="py-2.5 px-4">TYPE</th>
                        <th className="py-2.5 px-4">DURATION</th>
                        <th className="py-2.5 px-4">TOKENS</th>
                        <th className="py-2.5 px-4">SPEND</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {chats.map((c) => (
                        <tr key={c.id} className="hover:bg-neutral-100/60">
                          <td className="py-2.5 px-4 font-medium">{c.name}</td>
                          <td className="py-2.5 px-4 text-neutral-500">{c.date}</td>
                          <td className="py-2.5 px-4 font-mono text-neutral-500">{c.type}</td>
                          <td className="py-2.5 px-4 font-mono">{c.duration}</td>
                          <td className="py-2.5 px-4 font-mono">{c.tokens}</td>
                          <td className="py-2.5 px-4 font-mono font-medium">{c.spend}</td>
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

