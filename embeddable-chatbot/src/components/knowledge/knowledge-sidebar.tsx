import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { pageZoom } from '@/lib/ui/page-zoom';
import { AnimatePresence, motion, useAnimate, useReducedMotion, type Variants } from 'motion/react';
import { useNavigate, Link } from '@tanstack/react-router';
import {
  Sidebar as SidebarIcon,
  Search,
  ChevronRight,
  Plus,
  Settings,
  FileText,
  X,
  LogOut,
  LogIn,
  Loader2,
  Home,
  BookOpen,
  FolderPlus,
  Wallet,
  ChevronsUpDown,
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
} from './knowledge-icons';
import { DitherAvatar } from '@/components/ui/dither-avatar';
import { CreateGroupModal, type CreateGroupResult } from './create-group-modal';
import { authFetch } from '@/lib/auth/auth-fetch';
import { formatUSD } from '@/lib/telemetry/overview-stats';
import { TextMorph } from 'torph/react';
import { cn } from 'cn';

// Below this the balance is flagged, since queries stop at $0.
const LOW_BALANCE_USD = 1;

// Motion: a strong ease-out, short durations, and tight staggers. The sidebar and its
// groups are toggled many times a day, so everything settles in well under 300ms.
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
/** Delay between rows when the sidebar opens or collapses. */
const SIDEBAR_STAGGER = 0.02;
/** Rows past this index share its delay, so long lists don't drag out the cascade. */
const SIDEBAR_STAGGER_CAP = 10;

// Group sub-pages: the list opens with a cascade and closes in quick reverse.
const groupPagesVariants: Variants = {
  hidden: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.16, ease: EASE_OUT },
      opacity: { duration: 0.12 },
      staggerChildren: 0.015,
      staggerDirection: -1,
    },
  },
  show: {
    height: 'auto',
    opacity: 1,
    transition: {
      height: { duration: 0.22, ease: EASE_OUT },
      opacity: { duration: 0.15 },
      staggerChildren: 0.03,
      delayChildren: 0.02,
    },
  },
};
const groupPageItemVariants: Variants = {
  hidden: { opacity: 0, x: -6, transition: { duration: 0.1 } },
  show: { opacity: 1, x: 0, transition: { duration: 0.2, ease: EASE_OUT } },
};
// Reduced motion: no height or position change, only a quick fade.
const groupPagesReducedVariants: Variants = {
  hidden: { opacity: 0, transition: { duration: 0.12 } },
  show: { opacity: 1, transition: { duration: 0.15 } },
};
const groupPageItemReducedVariants: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1 },
};

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Current credit balance from /api/credits. Refreshed when the window regains
 * focus (e.g. after topping up in another tab) and every minute while visible,
 * so spend from live widget traffic shows up without a reload.
 */
function useCreditBalance(enabled: boolean): number | null {
  const [balance, setBalance] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = () =>
      authFetch('/api/credits')
        .then((res) => res.json())
        .then((data) => {
          if (!cancelled && data.success && typeof data.balanceUSD === 'number') setBalance(data.balanceUSD);
        })
        .catch(() => {});
    load();
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 60_000);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      clearInterval(timer);
    };
  }, [enabled]);
  return balance;
}

export interface KnowledgeSidebarProps {
  documents: DocumentItem[];
  groups: GroupItem[];
  selectedDocId: string | null;
  selectedGroupId: string | null;
  activeGroupTab: GroupTab;
  onSelectDoc: (id: string | null) => void;
  onSelectGroup: (id: string | null, tab?: GroupTab) => void;
  onTriggerUpload: () => void;
  /** Creates a group; the "New group" entry is hidden when omitted. */
  onCreateGroup?: (name: string, slug: string) => Promise<CreateGroupResult>;
}

const FOLDER_COLORS: Array<'blue' | 'green' | 'pink' | 'orange'> = ['blue', 'green', 'pink', 'orange'];

/** Group sub-pages. `match` covers the legacy tab ids that map to the same page. */
const GROUP_PAGES: Array<{
  tab: GroupTab;
  match: GroupTab[];
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { tab: 'docs', match: ['docs', 'knowledge-base'], label: 'Docs', Icon: SubgroupKnowledgeIcon },
  { tab: 'keys', match: ['keys', 'api-keys'], label: 'Keys', Icon: SubgroupApiKeysIcon },
  { tab: 'analytics', match: ['analytics', 'usage'], label: 'Analytics', Icon: SubgroupAnalyticsIcon },
  { tab: 'chats', match: ['chats', 'chat-history'], label: 'Chats', Icon: SubgroupChatHistoryIcon },
  { tab: 'settings', match: ['settings'], label: 'Settings', Icon: Settings },
];

function DocketMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`h-5 w-5 text-neutral-900 fill-current shrink-0 ${className}`} viewBox="0 0 24 24" aria-hidden>
      <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
    </svg>
  );
}

/** Collapsible section header: chevron + label, with an optional trailing control. */
function SectionHeader({
  label,
  open,
  onToggle,
  trailing,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  trailing?: React.ReactNode;
}) {
  return (
    <div data-stagger className="flex items-center justify-between px-2 mb-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="group flex items-center gap-1.5 rounded-md px-1 py-0.5 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900"
      >
        <ChevronRight
          className={`h-3 w-3 text-neutral-400 group-hover:text-neutral-700 transition-transform duration-150 ${
            open ? 'rotate-90' : ''
          }`}
          strokeWidth={2}
        />
        <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 group-hover:text-neutral-800 transition-colors">
          {label}
        </span>
      </button>
      {trailing}
    </div>
  );
}

/** Top-level nav row (Home, Docs). Renders as an icon button when the sidebar is collapsed. */
function NavItem({
  icon: Icon,
  label,
  active,
  collapsed,
  ...rest
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  active?: boolean;
  collapsed: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      data-stagger
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center rounded-full text-[13px] transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900',
        collapsed ? 'h-8 w-8 justify-center mx-auto' : 'w-full gap-2.5 px-3 py-[7px] text-left',
        active
          ? 'bg-neutral-200/70 text-neutral-900 font-medium'
          : 'text-neutral-700 hover:bg-neutral-200/40 hover:text-neutral-900'
      )}
      {...rest}
    >
      <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-neutral-900' : 'text-neutral-500')} strokeWidth={1.5} />
      {!collapsed && <span className="truncate">{label}</span>}
    </button>
  );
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
  onCreateGroup,
}: KnowledgeSidebarProps) {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [documentsOpen, setDocumentsOpen] = useState(true);
  const [groupsOpen, setGroupsOpen] = useState(true);
  const [expandedGroupIds, setExpandedGroupIds] = useState<Record<string, boolean>>({});
  const [searchExpandedIds, setSearchExpandedIds] = useState<Record<string, boolean>>({});
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ left: number; bottom: number } | null>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const collapsed = !sidebarOpen;
  const isHome = !selectedDocId && !selectedGroupId;
  const reduceMotion = useReducedMotion();

  // Opening or collapsing the sidebar swaps every row between its full and icon form.
  // Cascade the new rows in top to bottom while the width animates. Skipped on first
  // render so the page doesn't animate on load.
  const [scope, animate] = useAnimate<HTMLElement>();
  const prevSidebarOpen = useRef(sidebarOpen);
  useIsomorphicLayoutEffect(() => {
    // Compare with the last value rather than a "mounted" flag, which StrictMode's
    // double-run of effects would trip on load.
    if (prevSidebarOpen.current === sidebarOpen) return;
    prevSidebarOpen.current = sidebarOpen;
    const root = scope.current;
    if (!root) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-stagger]'));
    if (rows.length === 0) return;
    // Hide before paint so delayed rows don't flash at full opacity.
    rows.forEach((el) => (el.style.opacity = '0'));
    const controls = animate(rows, reduceMotion ? { opacity: [0, 1] } : { opacity: [0, 1], x: [-6, 0] }, {
      duration: reduceMotion ? 0.15 : 0.22,
      ease: EASE_OUT,
      delay: (i: number) => Math.min(i, SIDEBAR_STAGGER_CAP) * SIDEBAR_STAGGER,
    });
    // A quick re-toggle finishes this run instantly; the next run starts every row from 0.
    return () => controls.complete();
  }, [sidebarOpen]);

  // Account menu: close on outside click or Escape.
  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      // The menu is portalled, so check both the avatar wrapper and the menu itself.
      if (!accountRef.current?.contains(target) && !menuRef.current?.contains(target)) setAccountOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  const goHome = () => {
    onSelectDoc(null);
    onSelectGroup(null);
  };

  // Search keeps its own expand state, so every search starts with all groups collapsed.
  const searchActive = sidebarSearch.trim().length > 0;
  useEffect(() => {
    if (!searchActive) setSearchExpandedIds({});
  }, [searchActive]);
  const setExpanded = searchActive ? setSearchExpandedIds : setExpandedGroupIds;

  const toggleGroupExpand = (groupId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpanded((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  /** Selecting a group expands it; clicking the already-selected group toggles it. */
  const handleGroupClick = (groupId: string) => {
    const isCurrentlyActive = selectedGroupId === groupId && !selectedDocId;
    onSelectGroup(groupId, 'knowledge-base');
    setExpanded((prev) => ({ ...prev, [groupId]: isCurrentlyActive ? !prev[groupId] : true }));
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    await logout();
    navigate({ to: '/login' });
  };

  // Search: documents by name/tag/format; groups by their own fields or by containing a match.
  const isSearching = sidebarSearch.trim().length > 0;
  const searchLower = sidebarSearch.trim().toLowerCase();

  const displayedSidebarDocs = isSearching
    ? documents.filter(
        (d) =>
          d.name.toLowerCase().includes(searchLower) ||
          d.tags?.some((t) => t.toLowerCase().includes(searchLower)) ||
          d.format.toLowerCase().includes(searchLower)
      )
    : documents;

  const displayedGroups = groups
    .map((group) => {
      const directMatch =
        !isSearching ||
        group.name.toLowerCase().includes(searchLower) ||
        group.slug.toLowerCase().includes(searchLower) ||
        (group.description && group.description.toLowerCase().includes(searchLower));
      const containsMatchingDoc =
        isSearching &&
        displayedSidebarDocs.some((doc) =>
          doc.groupIds ? doc.groupIds.includes(group.id) : doc.groups.includes(group.name)
        );
      return { group, isMatch: directMatch || containsMatchingDoc, containsMatchingDoc };
    })
    .filter((item) => item.isMatch);

  const userInitial = (user?.name?.[0] || user?.email?.[0] || '?').toUpperCase();
  const balance = useCreditBalance(isAuthenticated);
  const isLow = balance !== null && balance < LOW_BALANCE_USD;
  const balanceText = balance === null ? '—' : formatUSD(balance);

  return (
    <aside
      ref={scope}
      style={{ transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)' }}
      className={`relative flex flex-col justify-between bg-neutral-100 text-neutral-900 shrink-0 z-30 transition-[width] duration-200 h-full overflow-hidden ${
        sidebarOpen ? 'w-[260px]' : 'w-[64px]'
      }`}
    >
      <div className="flex flex-col flex-1 gap-3 p-3 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {/* Brand. Collapsed: the logo, which turns into the expand control on hover/focus. */}
        {sidebarOpen ? (
          <div data-stagger className="flex items-center justify-between px-1 pt-1">
            <button
              type="button"
              onClick={goHome}
              className="flex items-center gap-2.5 rounded-lg px-1.5 py-0.5 hover:opacity-80 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900"
              title="Docket home"
            >
              <DocketMark className='-translate-y-0.5' />
              <span className="font-serif font-medium text-lg tracking-tight text-neutral-900 leading-none">
                Docket
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              <SidebarIcon className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <div data-stagger className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="group relative flex h-8 w-8 items-center justify-center rounded-full hover:bg-neutral-200 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              <DocketMark className="absolute transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0" />
              <SidebarIcon
                className="absolute h-4 w-4 text-neutral-700 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                strokeWidth={1.5}
              />
            </button>
          </div>
        )}

        {/* Search */}
        {sidebarOpen ? (
          <div data-stagger className="relative flex items-center rounded-full bg-neutral-200/60 px-3 py-1.5 text-xs text-neutral-600 transition-colors hover:bg-neutral-200/90 focus-within:ring-2 focus-within:ring-inset focus-within:ring-neutral-900">
            <Search className="h-3.5 w-3.5 text-neutral-400 shrink-0" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Search"
              aria-label="Search documents and groups"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              className="ml-2 w-full bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setSidebarSearch('')}
              tabIndex={isSearching ? 0 : -1}
              aria-hidden={!isSearching}
              className={cn(
                'shrink-0 p-0.5 text-neutral-400 hover:text-neutral-700 transition-opacity cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900',
                isSearching ? 'opacity-100' : 'opacity-0 pointer-events-none'
              )}
              title="Clear search"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <NavItem icon={Search} label="Search" collapsed onClick={() => setSidebarOpen(true)} />
        )}

        {/* Home: the platform dashboard */}
        <NavItem icon={Home} label="Home" active={isHome} collapsed={collapsed} onClick={goHome} />

        {/* Documents */}
        <div className="flex flex-col">
          {sidebarOpen ? (
            <SectionHeader
              label="Documents"
              open={documentsOpen}
              onToggle={() => setDocumentsOpen((v) => !v)}
              trailing={<span className="text-[10px] font-mono text-neutral-400">{displayedSidebarDocs.length}</span>}
            />
          ) : (
            <div data-stagger className="my-1 flex justify-center" title="Documents">
              <FileText className="h-4 w-4 text-neutral-400" strokeWidth={1.5} />
            </div>
          )}

          {(documentsOpen || collapsed) && (
            <>
              <div className="max-h-[24vh] overflow-y-auto space-y-0.5 px-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {displayedSidebarDocs.map((doc) => {
                  const isSelected = selectedDocId === doc.id;
                  if (collapsed) {
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        data-stagger
                        onClick={() => onSelectDoc(doc.id)}
                        title={doc.name}
                        aria-label={doc.name}
                        className={`flex h-8 w-8 items-center justify-center rounded-full mx-auto transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 ${
                          isSelected ? 'bg-neutral-200/70 text-neutral-900' : 'text-neutral-600 hover:bg-neutral-200/40 hover:text-neutral-900'
                        }`}
                      >
                        <GenericDocIcon format={doc.format} />
                      </button>
                    );
                  }
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      data-stagger
                      onClick={() => onSelectDoc(doc.id)}
                      className={`group flex w-full items-center rounded-full px-3 py-[7px] text-[13px] text-left transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 ${
                        isSelected
                          ? 'bg-neutral-200/70 text-neutral-900 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-200/40 hover:text-neutral-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate min-w-0 flex-1">
                        <GenericDocIcon format={doc.format} />
                        <span className="truncate whitespace-nowrap">{doc.name}</span>
                      </div>
                      {(doc.status === 'extracting' || doc.status === 'indexing') && (
                        <Loader2
                          aria-label={doc.status === 'extracting' ? 'Extracting text' : 'Indexing'}
                          className={`ml-2 h-3 w-3 shrink-0 animate-spin ${'text-neutral-400'}`}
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
                  <div className="px-2 py-2 text-[11px] text-neutral-400 italic">No matching documents</div>
                )}
              </div>

              {sidebarOpen && !isSearching && (
                <button
                  type="button"
                  data-stagger
                  onClick={onTriggerUpload}
                  className="mt-1 flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900"
                >
                  <Plus className="h-3 w-3" strokeWidth={1.5} />
                  <span>Upload document</span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Groups */}
        <div className="flex flex-col">
          {sidebarOpen ? (
            <SectionHeader label="Groups" open={groupsOpen} onToggle={() => setGroupsOpen((v) => !v)} />
          ) : (
            <div data-stagger className="my-1 flex justify-center" title="Groups">
              <ElegantFolderIcon color="neutral" />
            </div>
          )}

          {(groupsOpen || collapsed) && (
            <>
              <div className="max-h-[40vh] overflow-y-auto space-y-1 px-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {displayedGroups.map(({ group, containsMatchingDoc }, idx) => {
                  const isGroupActive = selectedGroupId === group.id && !selectedDocId;
                  // While searching, groups start collapsed so the results stay scannable; the
                  // user can still open one, and their normal expand state returns when search clears.
                  const isExpanded = isSearching ? !!searchExpandedIds[group.id] : !!expandedGroupIds[group.id];
                  const folderColor = FOLDER_COLORS[idx % FOLDER_COLORS.length];

                  if (collapsed) {
                    return (
                      <button
                        key={group.id}
                        type="button"
                        data-stagger
                        onClick={() => handleGroupClick(group.id)}
                        title={group.name}
                        aria-label={group.name}
                        className={`flex h-8 w-8 items-center justify-center rounded-full mx-auto transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 ${
                          isGroupActive ? 'bg-neutral-200/70 text-neutral-900' : 'text-neutral-600 hover:bg-neutral-200/40 hover:text-neutral-900'
                        }`}
                      >
                        <ElegantFolderIcon color={folderColor} isOpen={isGroupActive} />
                      </button>
                    );
                  }

                  return (
                    <div key={group.id} data-stagger className="flex flex-col">
                      <div
                        onClick={() => handleGroupClick(group.id)}
                        className={`group flex items-center justify-between gap-2 rounded-full px-2.5 py-[7px] text-[13px] cursor-pointer transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 ${
                          isGroupActive
                            ? 'text-neutral-900 font-medium hover:bg-neutral-200/40'
                            : 'text-neutral-700 hover:bg-neutral-200/40 hover:text-neutral-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate min-w-0">
                          <button
                            type="button"
                            onClick={(e) => toggleGroupExpand(group.id, e)}
                            aria-label={isExpanded ? `Collapse ${group.name}` : `Expand ${group.name}`}
                            aria-expanded={isExpanded}
                            className={`p-0.5 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                              isGroupActive ? 'text-neutral-700 hover:text-neutral-900' : 'text-neutral-400 hover:text-neutral-700'
                            }`}
                          >
                            <ChevronRight
                              className={`h-3 w-3 shrink-0 transition-transform duration-150 ${isExpanded ? 'rotate-90' : ''}`}
                              strokeWidth={2}
                            />
                          </button>
                          <ElegantFolderIcon color={folderColor} isOpen={isExpanded || isGroupActive} />
                          <div className="flex flex-col truncate min-w-0">
                            <span className="truncate whitespace-nowrap">{group.name}</span>
                            {isSearching && containsMatchingDoc && (
                              <span className="text-[10px] text-neutral-500 font-normal truncate leading-tight">
                                contains a matching document
                              </span>
                            )}
                          </div>
                        </div>
                        {group.documentCount > 0 && (
                          <span
                            className="shrink-0 text-[11px] font-normal tabular-nums text-neutral-400"
                            title={`${group.documentCount} ${group.documentCount === 1 ? 'document' : 'documents'}`}
                          >
                            {group.documentCount}
                          </span>
                        )}
                      </div>

                      {/* initial={false}: pages already open when the sidebar re-opens join the
                          sidebar cascade instead of also running their own expand. */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key="pages"
                            variants={reduceMotion ? groupPagesReducedVariants : groupPagesVariants}
                            initial="hidden"
                            animate="show"
                            exit="hidden"
                            className="overflow-hidden"
                          >
                            <div className="pt-1">
                              <div className="ml-5 space-y-0.5 pl-2.5 border-l border-neutral-300/70">
                                {GROUP_PAGES.map(({ tab, match, label, Icon }) => {
                                  const active = isGroupActive && match.includes(activeGroupTab);
                                  return (
                                    <motion.button
                                      key={tab}
                                      type="button"
                                      variants={reduceMotion ? groupPageItemReducedVariants : groupPageItemVariants}
                                      onClick={() => onSelectGroup(group.id, tab)}
                                      aria-current={active ? 'page' : undefined}
                                      className={`flex w-full items-center gap-2 rounded-full px-2.5 py-1.5 text-[12px] font-medium text-left transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 ${
                                        active
                                          ? 'bg-neutral-200/70 text-neutral-900'
                                          : 'text-neutral-500 hover:bg-neutral-200/40 hover:text-neutral-800'
                                      }`}
                                    >
                                      <Icon
                                        className={`h-3.5 w-3.5 ${active ? 'text-neutral-900' : 'text-neutral-400'}`}
                                        strokeWidth={1.5}
                                      />
                                      <span className="whitespace-nowrap">{label}</span>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {isSearching && displayedGroups.length === 0 && (
                  <div className="px-2 py-2 text-[11px] text-neutral-400 italic">No matching groups</div>
                )}
              </div>

              {onCreateGroup &&
                !isSearching &&
                (sidebarOpen ? (
                  <button
                    type="button"
                    data-stagger
                    onClick={() => setIsCreateGroupOpen(true)}
                    className="mt-1 flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900"
                  >
                    <Plus className="h-3 w-3" strokeWidth={1.5} />
                    <span>New group</span>
                  </button>
                ) : (
                  <div className="mt-1">
                    <NavItem icon={FolderPlus} label="New group" collapsed onClick={() => setIsCreateGroupOpen(true)} />
                  </div>
                ))}
            </>
          )}
        </div>
      </div>

      {/* Docked footer: help, credits and the account, the things you reach for from anywhere. */}
      <div className={cn('border-t border-neutral-200/80 p-3', collapsed ? 'flex flex-col items-center gap-1.5' : 'space-y-0.5')}>
        <Link
          to="/docs"
          data-stagger
          title={collapsed ? 'Docs' : undefined}
          aria-label={collapsed ? 'Docs' : undefined}
          className={cn(
            'flex items-center rounded-full text-[13px] text-neutral-700 hover:bg-neutral-200/40 hover:text-neutral-900 transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900',
            collapsed ? 'h-8 w-8 justify-center' : 'gap-2.5 px-3 py-[7px]'
          )}
        >
          <BookOpen className="h-4 w-4 shrink-0 text-neutral-500" strokeWidth={1.5} />
          {!collapsed && <span>Docs</span>}
        </Link>

        {/* Credits: links to billing for top-ups. */}
        {isAuthenticated && (
          <Link
            to="/billing"
            data-stagger
            title={collapsed ? `Credits: ${balanceText}` : 'Manage credits'}
            aria-label={`Credits: ${balanceText}${isLow ? ', low balance' : ''}. Manage credits`}
            className={cn(
              'group flex items-center rounded-full transition-colors duration-100 hover:bg-neutral-200/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900',
              collapsed ? 'h-8 w-8 justify-center' : 'gap-2.5 px-3 py-[7px]'
            )}
          >
            {collapsed ? (
              <Wallet className={cn('h-4 w-4', isLow ? 'text-amber-600' : 'text-neutral-500')} strokeWidth={1.5} />
            ) : (
              <>
                <Wallet className={cn('h-4 w-4 shrink-0', isLow ? 'text-amber-600' : 'text-neutral-500')} strokeWidth={1.5} />
                <span className="text-[13px] text-neutral-700 group-hover:text-neutral-900">Credits</span>
                <TextMorph
                  as="span"
                  duration={220}
                  ease="cubic-bezier(0.23, 1, 0.32, 1)"
                  className={cn(
                    'ml-auto inline-block whitespace-nowrap tabular-nums text-[13px] font-medium',
                    isLow ? 'text-amber-700' : 'text-neutral-900'
                  )}
                >
                  {balanceText}
                </TextMorph>
              </>
            )}
          </Link>
        )}

        {/* Account: who is signed in, with the sign-out menu. */}
        <div ref={accountRef} data-stagger className={cn('relative', collapsed ? 'pt-1' : 'pt-1.5')}>
          <button
            ref={avatarRef}
            type="button"
            onClick={() => {
              // Anchor the menu to the row: above it when expanded, beside the avatar when collapsed.
              const rect = avatarRef.current?.getBoundingClientRect();
              if (rect) {
                // Rects are in screen pixels; fixed offsets inside the zoomed page are scaled by the zoom.
                const z = pageZoom();
                setMenuPos(
                  collapsed
                    ? { left: (rect.right + 8) / z, bottom: (window.innerHeight - rect.bottom) / z }
                    : { left: rect.left / z, bottom: (window.innerHeight - rect.top + 6) / z }
                );
              }
              setAccountOpen((v) => !v);
            }}
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            aria-label={`Account: ${user?.name || user?.email || 'not signed in'}`}
            title={collapsed ? user?.name || user?.email || 'Account' : undefined}
            className={cn(
              'flex items-center rounded-2xl text-left transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900',
              collapsed ? 'rounded-full' : 'w-full gap-2.5 px-2 py-1.5 hover:bg-neutral-200/50',
              accountOpen && !collapsed && 'bg-neutral-200/50'
            )}
          >
            <DitherAvatar size={collapsed ? 32 : 30} />
            <span className="sr-only">{userInitial}</span>
            {!collapsed && (
              <>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] font-medium leading-tight text-neutral-900">
                    {user?.name || 'Guest'}
                  </span>
                  <span className="truncate text-[11px] leading-tight text-neutral-500">
                    {user?.email || 'Not signed in'}
                  </span>
                </span>
                <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-neutral-400" strokeWidth={1.5} />
              </>
            )}
          </button>

          {accountOpen &&
            menuPos &&
            createPortal(
              <div
                ref={menuRef}
                role="menu"
                style={{ left: menuPos.left, bottom: menuPos.bottom }}
                className="fixed z-50 w-56 rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-black/5 origin-bottom-left animate-in fade-in-0 zoom-in-95 duration-150"
              >
              <div className="px-2.5 py-2">
                <div className="text-xs font-medium text-neutral-900 truncate">{user?.name || 'Guest'}</div>
                <div className="text-[11px] text-neutral-500 truncate">{user?.email || 'Not signed in'}</div>
              </div>
              <div className="my-1 h-px bg-neutral-100" />
              {isAuthenticated ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Sign out
                </button>
              ) : (
                <Link
                  to="/login"
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  <LogIn className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Sign in
                </Link>
              )}
              </div>,
              document.body
            )}
        </div>
      </div>
      {isCreateGroupOpen && onCreateGroup && (
        <CreateGroupModal onCreate={onCreateGroup} onClose={() => setIsCreateGroupOpen(false)} />
      )}
    </aside>
  );
}
