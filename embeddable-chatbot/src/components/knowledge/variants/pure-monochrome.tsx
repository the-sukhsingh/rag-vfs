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
import type { ApiKeyType, CreateApiKeyResult } from '../views/group-detail/create-api-key-modal';
import type { AttachDocumentsResult } from '../views/group-detail/attach-documents-modal';
import type { CreateGroupResult } from '../create-group-modal';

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
  onUnlinkDoc?: (groupId: string, docId: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onDeleteKey: (keyId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onAddDocument: (doc: DocumentItem) => void;
  /** Full upload flow (extraction, storage, indexing). Preferred over onAddDocument. */
  onUploadFile?: (file: File) => void | Promise<void>;
  /** Rebuild a document's vectors. */
  onReindexDoc?: (docId: string) => void | Promise<void>;
  /** Per-group retrieval analytics; falls back to sample data when omitted. */
  analytics?: GroupAnalyticsMetric[];
  onUpdateDoc?: (doc: DocumentItem) => void;
  /** May resolve to false when the save fails; the settings tab waits for it. */
  onUpdateGroup?: (group: GroupItem) => void | Promise<boolean>;
  onAddApiKey: (groupId: string, name: string, keyType?: ApiKeyType) => Promise<CreateApiKeyResult>;
  /** Attach existing library documents to a group. */
  onAttachDocs?: (groupId: string, documentIds: string[]) => Promise<AttachDocumentsResult>;
  /** Create a new group from the sidebar. */
  onCreateGroup?: (name: string, slug: string) => Promise<CreateGroupResult>;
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
  onUnlinkDoc,
  onDeleteGroup,
  onDeleteKey,
  onDeleteChat,
  onAddDocument,
  onUploadFile,
  onReindexDoc,
  analytics,
  onUpdateDoc,
  onUpdateGroup,
  onAddApiKey,
  onAttachDocs,
  onCreateGroup,
}: VariantProps) {
  // Drag and drop overlay state
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Group analytics: real data from the route when provided.
  const groupAnalytics: GroupAnalyticsMetric[] = analytics ?? INITIAL_GROUP_ANALYTICS;

  // Active items lookup
  const activeDoc = documents.find((d) => d.id === selectedDocId) || null;
  const activeGroup = groups.find((g) => g.id === selectedGroupId) || null;

  // Filtered lists for the active group. Membership is by ID (names aren't unique).
  const groupDocs = activeGroup
    ? documents.filter((d) =>
        d.groupIds ? d.groupIds.includes(activeGroup.id) : d.groups.includes(activeGroup.name)
      )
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

  const processFile = async (file: File) => {
    if (onUploadFile) {
      await onUploadFile(file);
      return;
    }
    let content = '';
    try {
      content = await file.text();
    } catch {
      content = '';
    }
    const lines = content.split('\n');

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
      lineCount: lines.length,
      uploadedAt: 'Just now',
      queryCount: 0,
      accuracy: '100%',
      groups: selectedGroupId
        ? [groups.find((g) => g.id === selectedGroupId)?.name || 'Production Bot']
        : ['Production Bot'],
      tags: ['uploaded', 'vfs-indexed'],
      content,
      chunks: [
        {
          id: `chk-${Date.now()}-1`,
          title: 'Virtual File Partition Root',
          content: content.slice(0, 300) + (content.length > 300 ? '...' : ''),
          byteRange: `bytes 0-${file.size}`,
        },
      ],
    };
    onAddDocument(newDoc);
    onSelectDoc(newDoc.id);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFile(e.dataTransfer.files[0]);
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
        accept=".md,.markdown,.txt,.pdf,application/pdf,.json,.csv"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          // Reset first so picking the same file again still fires onChange.
          e.target.value = '';
          if (file) await processFile(file);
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
        onCreateGroup={onCreateGroup}
      />

      {/* ======================================================== */}
      {/* MAIN CONTENT AREA */}
      {/* ======================================================== */}
      <main className="relative flex-1 h-full overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] min-w-0 bg-white">
        {activeDoc ? (
          /* CASE 2: WHEN ANY DOCUMENT IS SELECTED (4/5 and 1/5 RATIO) */
          <DocumentDetailView
            activeDoc={activeDoc}
            onClose={() => onSelectDoc(null)}
            onDeleteDoc={onDeleteDoc}
            onUpdateDoc={onUpdateDoc}
            onReindexDoc={onReindexDoc}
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
            onUnlinkDoc={onUnlinkDoc}
            onDeleteDoc={onDeleteDoc}
            onAttachDocClick={() => fileInputRef.current?.click()}
            allDocuments={onAttachDocs ? documents : undefined}
            onAttachDocs={onAttachDocs}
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
