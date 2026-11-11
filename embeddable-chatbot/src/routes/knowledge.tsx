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
import { PrototypePicker } from '@/components/knowledge/prototype-picker';
import { PureMonochrome } from '@/components/knowledge/variants/pure-monochrome';
import { StructuredStudio } from '@/components/knowledge/variants/structured-studio';
import { IslandCanvas } from '@/components/knowledge/variants/island-canvas';

export const Route = createFileRoute('/knowledge')({
  component: KnowledgeRoute,
});

const PROTOTYPE_VARIANTS = [
  { id: 'pure-monochrome', name: 'Quiet Monochrome' },
  { id: 'structured-studio', name: 'Structured Studio' },
  { id: 'island-canvas', name: 'Island Canvas' },
];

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
  const [activeGroupTab, setActiveGroupTab] = useState<
    'knowledge-base' | 'api-keys' | 'analytics' | 'chat-history' | 'usage'
  >('knowledge-base');

  // Variant index
  const [variantIndex, setVariantIndex] = useState<number>(0);

  useEffect(() => {
    // Read ?v= param if present on mount
    const params = new URLSearchParams(window.location.search);
    const v = parseInt(params.get('v') || '1', 10);
    if (v >= 1 && v <= PROTOTYPE_VARIANTS.length) {
      setVariantIndex(v - 1);
    }
  }, []);

  const handleSelectVariant = (index: number) => {
    setVariantIndex(index);
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(index + 1));
    window.history.replaceState(null, '', url.toString());
  };

  // Actions
  const handleSelectDoc = (id: string | null) => {
    setSelectedDocId(id);
    if (id) {
      setSelectedGroupId(null);
    }
  };

  const handleSelectGroup = (
    id: string | null,
    tab: 'knowledge-base' | 'api-keys' | 'analytics' | 'chat-history' | 'usage' = 'knowledge-base'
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
    onAddApiKey: handleAddApiKey,
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-neutral-100">
      {/* Active Prototype Variant */}
      {variantIndex === 0 && <PureMonochrome key="variant-0" {...commonProps} />}
      {variantIndex === 1 && <StructuredStudio key="variant-1" {...commonProps} />}
      {variantIndex === 2 && <IslandCanvas key="variant-2" {...commonProps} />}

      {/* Prototype Picker floating pill chrome from PICKER.md */}
      <PrototypePicker
        variants={PROTOTYPE_VARIANTS}
        currentVariantIndex={variantIndex}
        onSelectVariant={handleSelectVariant}
      />
    </div>
  );
}
