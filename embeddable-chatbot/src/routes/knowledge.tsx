import { useState, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import {
  INITIAL_DOCUMENTS,
  INITIAL_GROUPS,
  INITIAL_API_KEYS,
  INITIAL_CHATS,
  INITIAL_USAGE,
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
} from '@/components/knowledge/knowledge-data';
import { PureMonochrome } from '@/components/knowledge/variants/pure-monochrome';
import { GroupTab } from '@/components/knowledge/views/group-detail-view';

export const Route = createFileRoute('/knowledge')({
  component: KnowledgeRoute,
});


function KnowledgeRoute() {
  // State for data
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [groups, setGroups] = useState<GroupItem[]>(INITIAL_GROUPS);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(INITIAL_API_KEYS);
  const [chats, setChats] = useState<ChatHistoryItem[]>(INITIAL_CHATS);
  const [usage, setUsage] = useState<UsageItem[]>(INITIAL_USAGE);

  // Selection states
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [activeGroupTab, setActiveGroupTab] = useState<GroupTab>('docs');

  // Actions
  const handleSelectDoc = (id: string | null) => {
    setSelectedDocId(id);
    if (id) {
      setSelectedGroupId(null);
    }
  };

  const handleSelectGroup = (
    id: string | null,
    tab: GroupTab = 'docs'
  ) => {
    setSelectedGroupId(id);
    setActiveGroupTab(tab);
    if (id) {
      setSelectedDocId(null);
    }
  };

  const handleDeleteDoc = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDocId === id) {
      setSelectedDocId(null);
    }
  };

  const handleDeleteGroup = (id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));
    if (selectedGroupId === id) {
      setSelectedGroupId(null);
    }
  };

  const handleDeleteKey = (id: string) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
  };

  const handleDeleteChat = (id: string) => {
    setChats((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddDocument = (newDoc: DocumentItem) => {
    setDocuments((prev) => [newDoc, ...prev]);
  };

  const handleUpdateDoc = (updatedDoc: DocumentItem) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d))
    );
  };

  const handleUpdateGroup = (updatedGroup: GroupItem) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g))
    );
  };

  const handleAddApiKey = (groupId: string, name: string) => {
    const newKey: ApiKeyItem = {
      id: `key-${Date.now()}`,
      groupId,
      name,
      prefix: `sk_live_${Math.random().toString(36).substring(2, 6)}...${Math.random().toString(36).substring(2, 5)}`,
      createdAt: 'Just now',
      lastUsed: 'Never',
      requests: 0,
      status: 'active',
    };
    setApiKeys((prev) => [newKey, ...prev]);
  };

  const commonProps = {
    documents,
    groups,
    apiKeys,
    chats,
    usage,
    selectedDocId,
    selectedGroupId,
    activeGroupTab,
    onSelectDoc: handleSelectDoc,
    onSelectGroup: handleSelectGroup,
    onDeleteDoc: handleDeleteDoc,
    onDeleteGroup: handleDeleteGroup,
    onDeleteKey: handleDeleteKey,
    onDeleteChat: handleDeleteChat,
    onAddDocument: handleAddDocument,
    onUpdateDoc: handleUpdateDoc,
    onUpdateGroup: handleUpdateGroup,
    onAddApiKey: handleAddApiKey,
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-neutral-100">
      {/* Active Prototype Variant */}
      <PureMonochrome key="variant-0" {...commonProps} />


    </div>
  );
}
