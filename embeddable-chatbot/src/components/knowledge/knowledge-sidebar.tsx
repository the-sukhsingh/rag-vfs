import React, { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import {
  Sidebar as SidebarIcon,
  Search,
  ChevronRight,
  Plus,
  Settings,
  Bell,
  FileText,
  X,
  LogOut,
  User as UserIcon,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/auth-context';
import { DocumentItem, GroupItem } from './knowledge-data';
import { GroupTab } from './views/group-detail-view';
import {
  ElegantFolderIcon,
  GenericDocIcon,
  SubgroupKnowledgeIcon,
  SubgroupApiKeysIcon,
  SubgroupAnalyticsIcon,
  SubgroupChatHistoryIcon,
  SubgroupUsageIcon,
} from './knowledge-icons';
import { cn } from 'cn';

export interface KnowledgeSidebarProps {
  documents: DocumentItem[];
  groups: GroupItem[];
  selectedDocId: string | null;
  selectedGroupId: string | null;
  activeGroupTab: GroupTab;
  onSelectDoc: (id: string | null) => void;
  onSelectGroup: (
    id: string | null,
    tab?: GroupTab
  ) => void;
  onTriggerUpload: () => void;
}

export function KnowledgeSidebar({
  documents,
  groups,
  selectedDocId,
  selectedGroupId,
  activeGroupTab,
  onSelectDoc,
  onSelectGroup,
  onTriggerUpload,
}: KnowledgeSidebarProps) {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [documentsCollapsed, setDocumentsCollapsed] = useState(false);
  const [expandedGroupIds, setExpandedGroupIds] = useState<Record<string, boolean>>({
    'grp-1': true,
  });

  const toggleGroupExpand = (groupId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedGroupIds((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  /** Click on group title selects group; if not selected or collapsed, keeps/makes it expanded; if already selected, toggles */
  const handleGroupClick = (groupId: string) => {
    const isCurrentlyActive = selectedGroupId === groupId && !selectedDocId;
    onSelectGroup(groupId, 'knowledge-base');

    setExpandedGroupIds((prev) => {
      // If the group was not selected, keep it expanded (or expand it if collapsed)
      if (!isCurrentlyActive) {
        return {
          ...prev,
          [groupId]: true,
        };
      }
      // If it was already active/selected, toggle its open/close state
      return {
        ...prev,
        [groupId]: !prev[groupId],
      };
    });
  };

  // Search logic
  const isSearching = sidebarSearch.trim().length > 0;
  const searchLower = sidebarSearch.trim().toLowerCase();

  // 1. Documents matching search query
  const displayedSidebarDocs = isSearching
    ? documents.filter(
        (d) =>
          d.name.toLowerCase().includes(searchLower) ||
          d.tags?.some((t) => t.toLowerCase().includes(searchLower)) ||
          d.format.toLowerCase().includes(searchLower)
      )
    : documents;

  // 2. Groups search logic:
  // - Direct group match (name, slug, description)
  // - OR group contains any document aligning with the search
  const displayedGroups = isSearching
    ? groups
        .map((group) => {
          const directMatch =
            group.name.toLowerCase().includes(searchLower) ||
            group.slug.toLowerCase().includes(searchLower) ||
            (group.description && group.description.toLowerCase().includes(searchLower));

          // Check if any matching document belongs to this group
          const matchingDocsInGroup = displayedSidebarDocs.filter((doc) =>
            doc.groups.includes(group.name)
          );
          const containsMatchingDoc = matchingDocsInGroup.length > 0;

          return {
            group,
            isMatch: directMatch || containsMatchingDoc,
            containsMatchingDoc,
            matchingDocsInGroup,
          };
        })
        .filter((item) => item.isMatch)
    : groups.map((group) => ({
        group,
        isMatch: true,
        containsMatchingDoc: false,
        matchingDocsInGroup: [],
      }));

  return (
    <aside
      style={{
        transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
      }}
      className={`relative flex flex-col justify-between bg-neutral-100 text-neutral-900 shrink-0 z-30 transition-[width] duration-250 h-full overflow-hidden ${
        sidebarOpen ? 'w-[260px]' : 'w-[64px]'
      }`}
    >
      {/* Top Section */}
      <div className="flex flex-col flex-1 gap-4 p-3 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {/* Top Bar: Brand Logo & Collapse Toggle */}
        {sidebarOpen ? (
          <div className="flex items-center justify-between px-1 pt-1">
            <div
              onClick={() => {
                onSelectDoc(null);
                onSelectGroup(null);
              }}
              className="flex items-center gap-2.5 cursor-pointer group hover:opacity-80 transition-opacity"
              title="Docket"
            >
              {/* Docket Emblem - Just Icon */}
              <svg
                className="h-5 w-5 text-neutral-900 fill-current shrink-0"
                viewBox="0 0 24 24"
              >
                <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
              </svg>
              <span className="font-serif font-medium text-lg tracking-tight text-neutral-900 leading-none">
                Docket
              </span>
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
              className="flex h-7 w-7 items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
              title="Docket"
            >
              <svg
                className="h-5 w-5 text-neutral-900 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
              </svg>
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

        {/* Search bar matching Image 1 */}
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
            { (
              <button
                onClick={() => setSidebarSearch('')}
                className={cn("shrink-0 p-0.5 text-neutral-400 hover:text-neutral-700 transition-colors", 
                  isSearching ? "opacity-100" : "opacity-0"
                )}
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            ) }
          </div>
        ) : (
          <button
            onClick={() => setSidebarOpen(true)}
            title="Search"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 mx-auto"
          >
            <Search className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}

        {/* Group 1: Documents (Collapsible section, max height 1/2 of full height, NO FILE SIZE) */}
        <div className="flex flex-col mt-1">
          {sidebarOpen ? (
            <div
              onClick={() => setDocumentsCollapsed((prev) => !prev)}
              className="flex items-center justify-between px-2 mb-1.5 cursor-pointer group select-none"
              title="Click to toggle Documents section"
            >
              <div className="flex items-center gap-1.5">
                <ChevronRight
                  className={`h-3 w-3 text-neutral-400 group-hover:text-neutral-700 transition-transform duration-150 ${
                    !documentsCollapsed ? 'rotate-90' : ''
                  }`}
                  strokeWidth={2}
                />
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 group-hover:text-neutral-800 transition-colors">
                  Documents
                </span>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                {displayedSidebarDocs.length}
              </span>
            </div>
          ) : (
            <div className="my-1 flex justify-center" title="Documents">
              <FileText className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
            </div>
          )}

          {/* Collapsible Documents Container */}
          {(!documentsCollapsed || !sidebarOpen) && (
            <>
              {/* Max height 1/2 of full height (48vh) with scrollbar COMPLETELY HIDDEN */}
              <div className="max-h-[24vh] overflow-y-auto space-y-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {displayedSidebarDocs.map((doc) => {
                  const isSelected = selectedDocId === doc.id;
                  if (!sidebarOpen) {
                    return (
                      <button
                        key={doc.id}
                        onClick={() => onSelectDoc(doc.id)}
                        title={doc.name}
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
                      className={`group flex w-full items-center rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors duration-100 ${
                        isSelected
                          ? 'bg-neutral-900 text-white font-medium'
                          : 'text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate min-w-0 flex-1">
                        <GenericDocIcon format={doc.format} isSelected={isSelected} />
                        <span className="truncate whitespace-nowrap">{doc.name}</span>
                      </div>
                      {(doc.status === 'extracting' || doc.status === 'indexing') && (
                        <Loader2
                          aria-label={doc.status === 'extracting' ? 'Extracting text' : 'Indexing'}
                          className={`ml-2 h-3 w-3 shrink-0 animate-spin ${isSelected ? 'text-neutral-300' : 'text-neutral-400'}`}
                          strokeWidth={2}
                        />
                      )}
                      {doc.status === 'error' && (
                        <span aria-label="Upload failed" className="ml-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                      )}
                    </button>
                  );
                })}

                {isSearching && displayedSidebarDocs.length === 0 && (
                  <div className="px-2 py-2 text-[11px] text-neutral-400 italic">
                    No matching documents
                  </div>
                )}
              </div>

              {/* Hide upload button when searching */}
              {sidebarOpen && !isSearching && (
                <button
                  onClick={onTriggerUpload}
                  className="mt-1 flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 transition-colors duration-100"
                >
                  <Plus className="h-3 w-3" strokeWidth={1.5} />
                  <span>Upload document</span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Group 2: Groups (Folders matching Image 2, with padding added to the groups group list itself) */}
        <div className="flex flex-col mt-2 px-1">
          {sidebarOpen ? (
            <div className="flex items-center justify-between px-1 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  Groups
                </span>
                {isSearching && displayedGroups.some((g) => g.containsMatchingDoc) && (
                  <span className="text-[10px] font-mono text-neutral-500">
                    • contains this document
                  </span>
                )}
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                {displayedGroups.length}
              </span>
            </div>
          ) : (
            <div className="my-1 flex justify-center" title="Groups">
              <ElegantFolderIcon color="neutral" />
            </div>
          )}

          {/* Padding added directly to the groups group list itself + Max height 1/2 full height */}
          <div className="max-h-[48vh] overflow-y-auto space-y-1.5 p-1 pb-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {displayedGroups.map(
              ({ group, containsMatchingDoc, matchingDocsInGroup }, idx) => {
                const isGroupActive = selectedGroupId === group.id && !selectedDocId;
                const isExpanded =
                  expandedGroupIds[group.id] || (isSearching && containsMatchingDoc);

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
                      onClick={() => handleGroupClick(group.id)}
                      title={
                        containsMatchingDoc
                          ? `${group.name} (contains this document)`
                          : group.name
                      }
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
                    {/* Folder Header Row: Clicking title toggles open/collapse and selects group */}
                    <div
                      onClick={() => handleGroupClick(group.id)}
                      className={`group flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs cursor-pointer transition-colors duration-100 ${
                        isGroupActive
                          ? 'bg-neutral-200 text-black font-medium'
                          : 'text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate min-w-0">
                        {/* Chevron disclosure caret */}
                        <button
                          onClick={(e) => toggleGroupExpand(group.id, e)}
                          className={`p-0.5 rounded ${
                            isGroupActive
                              ? 'text-black hover:text-neutral-700'
                              : 'text-neutral-400 hover:text-neutral-700'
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

                        <div className="flex flex-col truncate min-w-0">
                          <span className="truncate whitespace-nowrap">{group.name}</span>
                          {/* Title / subtitle saying "contains this document" when matching */}
                          {isSearching && containsMatchingDoc && (
                            <span className="text-[10px] text-neutral-500 font-normal truncate leading-tight">
                              contains this document
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Document count badge matching Image 2 */}
                      <span
                        className={`text-[11px] font-mono shrink-0 ${
                          isGroupActive
                            ? 'text-neutral-600'
                            : 'text-neutral-400 group-hover:text-neutral-600'
                        }`}
                      >
                        {group.documentCount}
                      </span>
                    </div>

                    {/* 5 Sub items: Docs, Keys, Analytics, Chats, Settings (No numbering!) */}
                    {isExpanded && (
                      <div className="ml-5 mt-1 space-y-0.5 pl-2.5 border-l border-neutral-300/70">
                        <button
                          onClick={() => onSelectGroup(group.id, 'docs')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-left transition-colors duration-100 ${
                            isGroupActive && (activeGroupTab === 'docs' || activeGroupTab === 'knowledge-base')
                              ? 'bg-neutral-200 text-neutral-950'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <SubgroupKnowledgeIcon
                            className={`h-3.5 w-3.5 ${
                              isGroupActive && (activeGroupTab === 'docs' || activeGroupTab === 'knowledge-base')
                                ? 'text-neutral-900'
                                : 'text-neutral-400'
                            }`}
                          />
                          <span className="whitespace-nowrap">Docs</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'keys')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-left transition-colors duration-100 ${
                            isGroupActive && (activeGroupTab === 'keys' || activeGroupTab === 'api-keys')
                              ? 'bg-neutral-200 text-neutral-950'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <SubgroupApiKeysIcon
                            className={`h-3.5 w-3.5 ${
                              isGroupActive && (activeGroupTab === 'keys' || activeGroupTab === 'api-keys')
                                ? 'text-neutral-900'
                                : 'text-neutral-400'
                            }`}
                          />
                          <span className="whitespace-nowrap">Keys</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'analytics')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-left transition-colors duration-100 ${
                            isGroupActive && (activeGroupTab === 'analytics' || activeGroupTab === 'usage')
                              ? 'bg-neutral-200 text-neutral-950'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <SubgroupAnalyticsIcon
                            className={`h-3.5 w-3.5 ${
                              isGroupActive && (activeGroupTab === 'analytics' || activeGroupTab === 'usage')
                                ? 'text-neutral-900'
                                : 'text-neutral-400'
                            }`}
                          />
                          <span className="whitespace-nowrap">Analytics</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'chats')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-left transition-colors duration-100 ${
                            isGroupActive && (activeGroupTab === 'chats' || activeGroupTab === 'chat-history')
                              ? 'bg-neutral-200 text-neutral-950'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <SubgroupChatHistoryIcon
                            className={`h-3.5 w-3.5 ${
                              isGroupActive && (activeGroupTab === 'chats' || activeGroupTab === 'chat-history')
                                ? 'text-neutral-900'
                                : 'text-neutral-400'
                            }`}
                          />
                          <span className="whitespace-nowrap">Chats</span>
                        </button>

                        <button
                          onClick={() => onSelectGroup(group.id, 'settings')}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-left transition-colors duration-100 ${
                            isGroupActive && activeGroupTab === 'settings'
                              ? 'bg-neutral-200 text-neutral-950'
                              : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
                          }`}
                        >
                          <Settings
                            className={`h-3.5 w-3.5 ${
                              isGroupActive && activeGroupTab === 'settings'
                                ? 'text-neutral-900'
                                : 'text-neutral-400'
                            }`}
                            strokeWidth={1.5}
                          />
                          <span className="whitespace-nowrap">Settings</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              }
            )}

            {isSearching && displayedGroups.length === 0 && (
              <div className="px-2 py-2 text-[11px] text-neutral-400 italic">
                No matching groups
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar Bottom Toolbar matching previous neutral scheme with authenticated profile */}
      <div className="p-3 border-t border-neutral-200/80">
        {sidebarOpen ? (
          <div className="space-y-2">
            {/* Authenticated user tile */}
            <div className="flex items-center justify-between rounded-xl bg-neutral-200/60 p-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1c1917] text-white text-[11px] font-semibold">
                  {(user?.name?.[0] || user?.email?.[0] || 'A').toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-neutral-800 truncate">
                    {user?.name || 'Alex Vance'}
                  </div>
                  <div className="text-[10px] text-neutral-400 font-mono truncate">
                    {user?.email || 'demo@docket.ai'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {isAuthenticated ? (
                  <button
                    onClick={async () => {
                      await logout();
                      navigate({ to: '/login' });
                    }}
                    title="Sign out"
                    className="p-1 rounded-md text-neutral-400 hover:text-red-600 hover:bg-neutral-200/80 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                ) : (
                  <Link
                    to="/login"
                    title="Sign in"
                    className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/80 transition-colors"
                  >
                    <UserIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {isAuthenticated ? (
              <button
                onClick={async () => {
                  await logout();
                  navigate({ to: '/login' });
                }}
                title={`Sign out (${user?.name || user?.email || 'User'})`}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1c1917] text-white text-[10px] font-semibold hover:bg-red-700 transition-colors"
              >
                {(user?.name?.[0] || user?.email?.[0] || 'A').toUpperCase()}
              </button>
            ) : (
              <Link
                to="/login"
                title="Sign in"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-200 text-neutral-700 text-[10px] font-semibold hover:bg-neutral-300 transition-colors"
              >
                <UserIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
