import React, { useState, useRef } from 'react';
import {
  Sidebar as SidebarIcon,
  FileText,
  FolderKanban,
  UploadCloud,
  Search,
  Trash2,
  RefreshCw,
  ExternalLink,
  Key,
  BarChart3,
  MessageSquare,
  Coins,
  ChevronRight,
  ChevronDown,
  X,
  Check,
  Copy,
  Plus,
  Filter,
  Globe2,
  Calendar,
  Layers,
  ArrowUpRight,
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
import { toast } from 'sonner';

export interface VariantProps {
  documents: DocumentItem[];
  groups: GroupItem[];
  apiKeys: ApiKeyItem[];
  chats: ChatHistoryItem[];
  usage: UsageItem[];
  selectedDocId: string | null;
  selectedGroupId: string | null;
  activeGroupTab: 'knowledge-base' | 'api-keys' | 'analytics' | 'chat-history' | 'usage';
  onSelectDoc: (id: string | null) => void;
  onSelectGroup: (id: string | null, tab?: 'knowledge-base' | 'api-keys' | 'analytics' | 'chat-history' | 'usage') => void;
  onDeleteDoc: (id: string) => void;
  onDeleteGroup: (id: string) => void;
  onDeleteKey: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onAddDocument: (doc: DocumentItem) => void;
  onAddApiKey: (groupId: string, name: string) => void;
}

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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedGroupIds, setExpandedGroupIds] = useState<Record<string, boolean>>({
    'grp-1': true,
  });
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterTimespan, setFilterTimespan] = useState<string>('7d');
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [isKeyDialogOpen, setIsKeyDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDoc = documents.find((d) => d.id === selectedDocId) || null;
  const activeGroup = groups.find((g) => g.id === selectedGroupId) || null;

  const toggleGroupExpand = (groupId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedGroupIds((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  // Drag and drop handlers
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
        groups: selectedGroupId ? [groups.find((g) => g.id === selectedGroupId)?.name || 'General'] : ['Production Bot'],
        tags: ['uploaded', 'new'],
        content: `# ${file.name}\n\nIngested on ${new Date().toLocaleDateString()}.\n\nZero-hallucination POSIX verification has been generated for this document. It is ready for retrieval queries.`,
      };
      onAddDocument(newDoc);
      toast.success(`Uploaded "${file.name}" to knowledge base`);
      onSelectDoc(newDoc.id);
    }
  };

  // Group sub-items data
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
    <div className="relative flex h-screen w-full overflow-hidden bg-neutral-100 text-neutral-900 select-none">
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
              groups: ['Production Bot'],
              tags: ['imported'],
              content: `# ${file.name}\n\nIngested successfully into knowledge store.`,
            };
            onAddDocument(newDoc);
            toast.success(`Imported ${file.name}`);
            onSelectDoc(newDoc.id);
          }
        }}
      />

      {/* SIDEBAR */}
      <aside
        className={`flex flex-col justify-between bg-neutral-100 p-3 transition-all duration-150 ${
          sidebarOpen ? 'w-72' : 'w-16 items-center'
        }`}
      >
        <div className="flex flex-col gap-6">
          {/* Top Bar: Logo & Collapse Button */}
          {sidebarOpen ? (
            <div className="flex items-center justify-between px-2 pt-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 text-white font-mono font-semibold text-sm">
                  K
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold tracking-tight text-neutral-900 leading-none">
                    Knowledge
                  </span>
                  <span className="text-[10px] text-neutral-500 mt-0.5">RAG-VFS Studio</span>
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                title="Collapse sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            /* Collapsed: Logo on top, collapse button directly stacked below */
            <div className="flex flex-col items-center gap-3 pt-1">
              <div
                onClick={() => {
                  onSelectDoc(null);
                  onSelectGroup(null);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-white font-mono font-semibold text-sm cursor-pointer"
                title="Knowledge Dashboard"
              >
                K
              </div>
              <button
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
              >
                <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

          {/* Group 1: Documents */}
          <div className="flex flex-col">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Documents
                </span>
                <span className="text-[11px] font-mono text-neutral-400">
                  {documents.length}
                </span>
              </div>
            ) : (
              <div className="my-1 flex justify-center" title="Documents">
                <FileText className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
              </div>
            )}

            {/* Constrained height: maximum 6-7 items visible with scrollbar */}
            <div className="max-h-[224px] overflow-y-auto space-y-0.5 pr-1">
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
                          : 'text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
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
                    className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors duration-100 ${
                      isSelected
                        ? 'bg-neutral-900 text-white font-medium'
                        : 'text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <FileText
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-700'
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
                className="mt-1.5 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900"
              >
                <Plus className="h-3 w-3" strokeWidth={1.5} />
                <span>Upload document</span>
              </button>
            )}
          </div>

          {/* Group 2: Groups */}
          <div className="flex flex-col">
            {sidebarOpen ? (
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Groups
                </span>
                <span className="text-[11px] font-mono text-neutral-400">
                  {groups.length}
                </span>
              </div>
            ) : (
              <div className="my-1 flex justify-center" title="Groups">
                <FolderKanban className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
              </div>
            )}

            {/* Constrained list for groups */}
            <div className="max-h-[310px] overflow-y-auto space-y-1 pr-1">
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
                          : 'text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
                      }`}
                    >
                      <span className="text-[11px] font-mono font-medium">
                        {group.name.slice(0, 2).toUpperCase()}
                      </span>
                    </button>
                  );
                }

                return (
                  <div key={group.id} className="flex flex-col">
                    {/* Group Header Row */}
                    <div
                      onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                      className={`group flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs cursor-pointer ${
                        isGroupActive
                          ? 'bg-neutral-900 text-white font-medium'
                          : 'text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FolderKanban
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isGroupActive
                              ? 'text-white'
                              : 'text-neutral-400 group-hover:text-neutral-700'
                          }`}
                          strokeWidth={1.5}
                        />
                        <span className="truncate">{group.name}</span>
                      </div>
                      <button
                        onClick={(e) => toggleGroupExpand(group.id, e)}
                        className={`flex h-5 w-5 items-center justify-center rounded-full hover:bg-neutral-300/60 ${
                          isGroupActive ? 'text-white hover:bg-neutral-800' : 'text-neutral-400'
                        }`}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3 w-3" strokeWidth={1.5} />
                        ) : (
                          <ChevronRight className="h-3 w-3" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>

                    {/* Sub items: 1. Knowledge Base, 2. API Keys, 3. Analytics, 4. Chat History, 5. Usage */}
                    {isExpanded && (
                      <div className="ml-4 mt-0.5 space-y-0.5 pl-2">
                        <button
                          onClick={() => onSelectGroup(group.id, 'knowledge-base')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-[11px] text-left transition-colors duration-100 ${
                            isGroupActive && activeGroupTab === 'knowledge-base'
                              ? 'bg-neutral-200 text-neutral-950 font-medium'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <FileText className="h-3 w-3 text-neutral-400" strokeWidth={1.5} />
                          <span>Knowledge Base</span>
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
                          <span>API Keys</span>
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
                          <span>Analytics</span>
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
                          <span>Chat History</span>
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

        {/* Sidebar Footer info */}
        {sidebarOpen ? (
          <div className="rounded-2xl bg-neutral-200/60 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500">Storage</span>
              <span className="font-mono text-neutral-700">162.8 KB / 50 MB</span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-neutral-300 overflow-hidden">
              <div className="h-full w-[8%] bg-neutral-800 rounded-full" />
            </div>
          </div>
        ) : (
          <div className="h-2 w-2 rounded-full bg-neutral-400 mx-auto" />
        )}
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-full overflow-hidden p-2.5">
        <div className="relative flex-1 rounded-3xl bg-white overflow-y-auto">
          {/* CASE 2: DOCUMENT SELECTED */}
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
                    <div className="flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1.5 text-xs text-neutral-600">
                      <Search className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.5} />
                      <input
                        type="text"
                        placeholder="Search within document..."
                        value={docSearchQuery}
                        onChange={(e) => setDocSearchQuery(e.target.value)}
                        className="bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none w-48"
                      />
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
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                    >
                      <X className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Main Content Viewer */}
                <div className="max-w-3xl mx-auto w-full flex-1">
                  <div className="rounded-2xl bg-neutral-50 p-8 text-neutral-800 font-sans text-sm leading-relaxed whitespace-pre-wrap selection:bg-neutral-300">
                    {activeDoc.content}
                  </div>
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
                        <span className="font-mono text-neutral-900 uppercase">{activeDoc.format}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-neutral-500">Size</span>
                        <span className="font-mono text-neutral-900">{activeDoc.sizeFormatted}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-neutral-500">Lines</span>
                        <span className="font-mono text-neutral-900">{activeDoc.lineCount}</span>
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
                          className="rounded-full bg-neutral-200/80 px-2.5 py-1 text-[11px] text-neutral-800"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-3">
                      Tags
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDoc.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-neutral-200/60 px-2 py-0.5 text-[10px] text-neutral-600 font-mono"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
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

                  <button
                    onClick={() => {
                      onDeleteDoc(activeDoc.id);
                      toast.success(`Deleted ${activeDoc.name}`);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Delete Document</span>
                  </button>
                </div>
              </div>
            </div>
          ) : activeGroup ? (
            /* CASE 3: GROUP SELECTED */
            <div className="p-8 max-w-6xl mx-auto space-y-8">
              {/* Group Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
                      {activeGroup.name}
                    </h1>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-mono text-neutral-600">
                      /{activeGroup.slug}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1 max-w-xl">
                    {activeGroup.description}
                  </p>
                </div>

                {/* Sub Tab Switcher */}
                <div className="flex items-center gap-1 rounded-full bg-neutral-100 p-1">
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

              {/* Sub-view a: Knowledge Base */}
              {activeGroupTab === 'knowledge-base' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500">
                      {groupDocs.length} documents attached to this group
                    </span>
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
                          <th className="py-3 px-4 font-medium">Size</th>
                          <th className="py-3 px-4 font-medium">Queries</th>
                          <th className="py-3 px-4 font-medium">Uploaded</th>
                          <th className="py-3 px-4 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-neutral-800">
                        {groupDocs.map((doc) => (
                          <tr key={doc.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium flex items-center gap-2">
                              <FileText className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
                              <button
                                onClick={() => onSelectDoc(doc.id)}
                                className="hover:underline text-left truncate max-w-xs"
                              >
                                {doc.name}
                              </button>
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-500">
                              {doc.sizeFormatted}
                            </td>
                            <td className="py-3 px-4 font-mono">{doc.queryCount}</td>
                            <td className="py-3 px-4 text-neutral-500">{doc.uploadedAt}</td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  onDeleteDoc(doc.id);
                                  toast.success(`Removed ${doc.name}`);
                                }}
                                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900"
                                title="Remove from group"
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

              {/* Sub-view b: API Keys */}
              {activeGroupTab === 'api-keys' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500">
                      Active client credentials scoped to {activeGroup.name}
                    </span>
                    <button
                      onClick={() => {
                        const name = prompt('Enter a name for the new API key:');
                        if (name) {
                          onAddApiKey(activeGroup.id, name);
                          toast.success('Created API key');
                        }
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Create API Key</span>
                    </button>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Key Name</th>
                          <th className="py-3 px-4 font-medium">Token Prefix</th>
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
                                  toast.success('Key prefix copied');
                                }}
                                className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200"
                                title="Copy Key"
                              >
                                <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                              <button
                                onClick={() => {
                                  onDeleteKey(key.id);
                                  toast.success(`Revoked ${key.name}`);
                                }}
                                className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
                                title="Revoke Key"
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

              {/* Sub-view c: Analytics */}
              {activeGroupTab === 'analytics' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <span className="text-[11px] text-neutral-400 block font-medium">
                        Total Ingested Chunks
                      </span>
                      <span className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 block">
                        {groupDocs.length * 140}
                      </span>
                      <span className="text-[11px] text-neutral-500 mt-2 block">
                        Verified by Virtual File System
                      </span>
                    </div>
                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <span className="text-[11px] text-neutral-400 block font-medium">
                        Average Response Latency
                      </span>
                      <span className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 block">
                        640ms
                      </span>
                      <span className="text-[11px] text-neutral-500 mt-2 block">
                        p95 SLA under 1,200ms
                      </span>
                    </div>
                    <div className="rounded-2xl bg-neutral-50 p-5">
                      <span className="text-[11px] text-neutral-400 block font-medium">
                        Deterministic Hit Rate
                      </span>
                      <span className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1 block">
                        99.2%
                      </span>
                      <span className="text-[11px] text-neutral-500 mt-2 block">
                        Zero hallucination guarantee
                      </span>
                    </div>
                  </div>

                  {/* Actions for group */}
                  <div className="rounded-2xl bg-neutral-50 p-5 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-medium text-neutral-900">
                        Group Administration
                      </h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        Permanently delete this group and revoke all associated API credentials.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        onDeleteGroup(activeGroup.id);
                        toast.success(`Deleted ${activeGroup.name}`);
                      }}
                      className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      Delete Group
                    </button>
                  </div>
                </div>
              )}

              {/* Sub-view d: Chat History */}
              {activeGroupTab === 'chat-history' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500">
                      Recent user conversations through {activeGroup.name}
                    </span>
                    <button
                      onClick={() => toast.success('Exported conversation logs (JSONL)')}
                      className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
                    >
                      <span>Export Logs</span>
                    </button>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Session</th>
                          <th className="py-3 px-4 font-medium">Prompt Preview</th>
                          <th className="py-3 px-4 font-medium">Timestamp</th>
                          <th className="py-3 px-4 font-medium">Tokens</th>
                          <th className="py-3 px-4 font-medium">Spend</th>
                          <th className="py-3 px-4 text-right font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-neutral-800">
                        {groupChats.map((chat) => (
                          <tr key={chat.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium">{chat.name}</td>
                            <td className="py-3 px-4 text-neutral-600 truncate max-w-xs">
                              {chat.userQuery}
                            </td>
                            <td className="py-3 px-4 text-neutral-500">{chat.date}</td>
                            <td className="py-3 px-4 font-mono">{chat.tokens}</td>
                            <td className="py-3 px-4 font-mono text-neutral-700">{chat.spend}</td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  onDeleteChat(chat.id);
                                  toast.success(`Removed session ${chat.name}`);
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
                </div>
              )}

              {/* Sub-view e: Usage */}
              {activeGroupTab === 'usage' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500">
                      Token utilization and model costs for {activeGroup.name}
                    </span>
                    <button
                      onClick={() => toast.success('Downloaded invoice data (CSV)')}
                      className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
                    >
                      <span>Download Breakdown</span>
                    </button>
                  </div>

                  <div className="rounded-2xl bg-neutral-50 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-100/70 text-neutral-500">
                        <tr>
                          <th className="py-3 px-4 font-medium">Model</th>
                          <th className="py-3 px-4 font-medium">Input Tokens</th>
                          <th className="py-3 px-4 font-medium">Output Tokens</th>
                          <th className="py-3 px-4 font-medium">Total Tokens</th>
                          <th className="py-3 px-4 font-medium">Spend</th>
                          <th className="py-3 px-4 font-medium">Billing Period</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-neutral-800">
                        {groupUsage.map((u) => (
                          <tr key={u.id} className="hover:bg-neutral-100/50">
                            <td className="py-3 px-4 font-medium">{u.model}</td>
                            <td className="py-3 px-4 font-mono text-neutral-600">
                              {u.inputTokens.toLocaleString()}
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-600">
                              {u.outputTokens.toLocaleString()}
                            </td>
                            <td className="py-3 px-4 font-mono font-medium">
                              {u.totalTokens.toLocaleString()}
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-900 font-medium">
                              {u.spend}
                            </td>
                            <td className="py-3 px-4 text-neutral-500">{u.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* CASE 1: NOTHING IS SELECTED (DASHBOARD OVERVIEW) */
            <div className="p-8 max-w-6xl mx-auto space-y-10">
              {/* Dashboard Top Header & Filters */}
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
                  <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Input: 16.8M</span>
                    <span>Output: 3.6M</span>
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

              {/* Global Traffic Origin Indicator (World/Globe representation) */}
              <div className="rounded-2xl bg-neutral-50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Globe2 className="h-4 w-4 text-neutral-500" strokeWidth={1.5} />
                    <span className="text-xs font-semibold text-neutral-900">
                      Global Request Origins
                    </span>
                  </div>
                  <span className="text-[11px] text-neutral-400">
                    Globe telemetry visualization
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {GLOBAL_TRAFFIC.map((item) => (
                    <div key={item.region} className="rounded-xl bg-white p-3 space-y-1">
                      <div className="text-[11px] text-neutral-500 truncate">{item.region}</div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg font-semibold font-mono text-neutral-900">
                          {item.percentage}%
                        </span>
                        <span className="text-[10px] text-neutral-400 font-mono">
                          {item.requests} reqs
                        </span>
                      </div>
                      <div className="h-1 w-full bg-neutral-100 rounded-full overflow-hidden mt-1">
                        <div
                          style={{ width: `${item.percentage}%` }}
                          className="h-full bg-neutral-800 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* All Groups Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    All Bot Groups
                  </h3>
                  <span className="text-xs text-neutral-400">{groups.length} configured</span>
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
                      {groups.map((group) => (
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
                  <span className="text-xs text-neutral-400">Last 6 sessions</span>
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
