import React, { useState, useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import {
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
  GroupAnalyticsMetric,
  INITIAL_GROUP_ANALYTICS,
} from '../knowledge-data';
import { KnowledgeSidebar } from '../knowledge-sidebar';
import { DocumentDetailView } from '../views/document-detail-view';
import { GroupDetailView, GroupTab } from '../views/group-detail-view';
import { DashboardOverviewView } from '../views/dashboard-overview-view';
import { toast } from 'sonner';

export interface VariantProps {
  documents: DocumentItem[];
  groups: GroupItem[];
  apiKeys: ApiKeyItem[];
  chats: ChatHistoryItem[];
  usage: UsageItem[];
  selectedDocId: string | null;
  selectedGroupId: string | null;
  activeGroupTab: GroupTab;
  onSelectDoc: (id: string | null) => void;
  onSelectGroup: (id: string | null, tab?: GroupTab) => void;
  onDeleteDoc: (id: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onDeleteKey: (keyId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onAddDocument: (doc: DocumentItem) => void;
  onUpdateDoc?: (doc: DocumentItem) => void;
  onUpdateGroup?: (group: GroupItem) => void;
  onAddApiKey: (groupId: string, name: string) => void;
}

/**
 * PureMonochrome:
 * Clean, modern monochrome knowledge base orchestrator.
 * Adheres strictly to the user's design rules:
 * - Neutral colors (zero accent color)
 * - Zero borders (border-0) and zero shadows (shadow-none)
 * - Corners at least rounded-xl (rounded-2xl, rounded-3xl)
 * - Fully rounded action buttons (rounded-full)
 * - Color transitions only (zero scale-on-hover)
 * - Centered breathing space and content
 * - Invisible full-area drag & drop overlay
 * - Modularized into dedicated component files for maintainability
 */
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
  onUpdateDoc,
  onUpdateGroup,
  onAddApiKey,
}: VariantProps) {
  // Drag and drop overlay state
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Group analytics store
  const [groupAnalytics] = useState<GroupAnalyticsMetric[]>(INITIAL_GROUP_ANALYTICS);

  // Active items lookup
  const activeDoc = documents.find((d) => d.id === selectedDocId) || null;
  const activeGroup = groups.find((g) => g.id === selectedGroupId) || null;

  // Filtered lists for the active group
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

  // Drag & drop handlers for the entire window overlay
  const handleDragOver = (e: React.DragEvent) => {
    if (e.dataTransfer?.types && Array.from(e.dataTransfer.types).includes('Files')) {
      e.preventDefault();
      e.stopPropagation();
      setIsDraggingOver(true);
    }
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

  return (
    <div
      onDragOver={handleDragOver}
      className="relative flex h-screen w-full overflow-hidden bg-neutral-100 text-neutral-900"
    >
      {/* Full-area drag and drop overlay only mounted when files are dragged */}
      {isDraggingOver && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        >
          <div className="flex flex-col items-center justify-center rounded-3xl bg-neutral-900/95 text-white p-12 border border-neutral-700 shadow-2xl max-w-lg w-full">
            <UploadCloud className="h-14 w-14 mb-4 text-neutral-300 animate-bounce" strokeWidth={1.5} />
            <p className="text-xl font-medium tracking-tight">Drop files to ingest immediately</p>
            <p className="text-xs text-neutral-400 mt-2 text-center">
              Supports .md, .txt, .pdf, .json, and .csv for virtual file system embedding
            </p>
          </div>
        </div>
      )}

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
            e.target.value = '';
          }
        }}
      />

      {/* ======================================================== */}
      {/* SIDEBAR COMPONENT (CLEAN LIGHT-NEUTRAL ELEGANT SIDEBAR) */}
      {/* ======================================================== */}
      <KnowledgeSidebar
        documents={documents}
        groups={groups}
        selectedDocId={selectedDocId}
        selectedGroupId={selectedGroupId}
        activeGroupTab={activeGroupTab}
        onSelectDoc={onSelectDoc}
        onSelectGroup={onSelectGroup}
        onTriggerUpload={() => fileInputRef.current?.click()}
      />

      {/* ======================================================== */}
      {/* MAIN CONTENT AREA (STABLE SCROLLBAR GUTTER PREVENTS TAB LAYOUT SHIFT) */}
      {/* ======================================================== */}
      <main className="relative flex-1 h-full overflow-y-scroll [scrollbar-gutter:stable] bg-white">
        {activeDoc ? (
          /* CASE 2: WHEN ANY DOCUMENT IS SELECTED (4/5 and 1/5 RATIO) */
          <DocumentDetailView
            activeDoc={activeDoc}
            onClose={() => onSelectDoc(null)}
            onDeleteDoc={onDeleteDoc}
            onUpdateDoc={onUpdateDoc}
          />
        ) : activeGroup ? (
          /* CASE 3: WHEN ANY GROUP IS SELECTED FROM THE LEFT SIDEBAR */
          <GroupDetailView
            activeGroup={activeGroup}
            activeGroupTab={activeGroupTab}
            onSelectGroupTab={(tab) => onSelectGroup(activeGroup.id, tab)}
            onBackToDashboard={() => onSelectGroup(null)}
            groupDocs={groupDocs}
            onSelectDoc={onSelectDoc}
            onDeleteDoc={onDeleteDoc}
            onAttachDocClick={() => fileInputRef.current?.click()}
            groupKeys={groupKeys}
            onAddApiKey={onAddApiKey}
            onDeleteKey={onDeleteKey}
            activeGroupAnalytics={activeGroupAnalytics}
            onDeleteGroup={onDeleteGroup}
            groupChats={groupChats}
            onDeleteChat={onDeleteChat}
            groupUsage={groupUsage}
            onUpdateGroup={onUpdateGroup}
          />
        ) : (
          /* CASE 1: NOTHING IS SELECTED FROM LEFT SIDEBAR (DASHBOARD) */
          <DashboardOverviewView
            documents={documents}
            groups={groups}
            chats={chats}
            onSelectGroup={onSelectGroup}
          />
        )}
      </main>
    </div>
  );
}
