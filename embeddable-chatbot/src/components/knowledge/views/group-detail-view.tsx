import React, { useState, useEffect, useMemo } from 'react';
import {
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
  GroupAnalyticsMetric,
} from '../knowledge-data';
import {
  GroupDetailHeader,
  GroupDocsTab,
  GroupKeysTab,
  GroupAnalyticsTab,
  GroupChatsTab,
  GroupSettingsTab,
} from './group-detail';
import type { ApiKeyType, CreateApiKeyResult } from './group-detail/create-api-key-modal';
import type { AttachDocumentsResult } from './group-detail/attach-documents-modal';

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
  onUnlinkDoc?: (groupId: string, docId: string) => void;
  onDeleteDoc: (id: string) => void;
  onAttachDocClick: () => void;
  allDocuments?: DocumentItem[];
  onAttachDocs?: (groupId: string, documentIds: string[]) => Promise<AttachDocumentsResult>;
  groupKeys: ApiKeyItem[];
  onAddApiKey: (groupId: string, name: string, keyType?: ApiKeyType) => Promise<CreateApiKeyResult>;
  onDeleteKey: (keyId: string) => void;
  activeGroupAnalytics: GroupAnalyticsMetric[];
  onDeleteGroup: (groupId: string) => void;
  groupChats: ChatHistoryItem[];
  onDeleteChat: (chatId: string) => void;
  groupUsage: UsageItem[];
  onUpdateGroup?: (updated: GroupItem) => void | Promise<boolean>;
}

export function GroupDetailView({
  activeGroup,
  activeGroupTab,
  onSelectGroupTab,
  onBackToDashboard,
  groupDocs,
  onSelectDoc,
  onUnlinkDoc,
  onDeleteDoc,
  onAttachDocClick,
  allDocuments,
  onAttachDocs,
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

  return (
    <div className="w-full min-w-0 p-6 sm:p-8 max-w-6xl mx-auto space-y-8">
      {/* 1. Header with Breadcrumb & Tab Switcher Pills */}
      <GroupDetailHeader
        activeGroup={activeGroup}
        currentTab={currentTab}
        onSelectGroupTab={onSelectGroupTab}
        onBackToDashboard={onBackToDashboard}
      />

      {/* 2. TAB: DOCS */}
      {currentTab === 'docs' && (
        <GroupDocsTab
          activeGroup={activeGroup}
          groupDocs={groupDocs}
          onSelectDoc={onSelectDoc}
          onUnlinkDoc={(docId) => onUnlinkDoc?.(activeGroup.id, docId)}
          onDeleteDoc={onDeleteDoc}
          onAttachDocClick={onAttachDocClick}
          allDocuments={allDocuments}
          onAttachDocs={onAttachDocs ? (ids) => onAttachDocs(activeGroup.id, ids) : undefined}
          mounted={mounted}
        />
      )}

      {/* 3. TAB: KEYS */}
      {currentTab === 'keys' && (
        <GroupKeysTab
          activeGroup={activeGroup}
          groupKeys={groupKeys}
          onAddApiKey={onAddApiKey}
          onDeleteKey={onDeleteKey}
          mounted={mounted}
        />
      )}

      {/* 4. TAB: ANALYTICS */}
      {currentTab === 'analytics' && (
        <GroupAnalyticsTab
          activeGroup={activeGroup}
          groupDocs={groupDocs}
          activeGroupAnalytics={activeGroupAnalytics}
          groupUsage={groupUsage}
          mounted={mounted}
        />
      )}

      {/* 5. TAB: CHATS */}
      {currentTab === 'chats' && (
        <GroupChatsTab
          activeGroup={activeGroup}
          groupChats={groupChats}
          onDeleteChat={onDeleteChat}
          mounted={mounted}
        />
      )}

      {/* 6. TAB: SETTINGS */}
      {currentTab === 'settings' && (
        <GroupSettingsTab
          activeGroup={activeGroup}
          groupKeys={groupKeys}
          onUpdateGroup={onUpdateGroup}
          onDeleteGroup={onDeleteGroup}
          onBackToDashboard={onBackToDashboard}
        />
      )}
    </div>
  );
}
