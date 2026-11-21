import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronRight, Search, Trash2 } from 'lucide-react';
import {
  EmptyRow,
  SortTh,
  TableFrame,
  TableHead,
  TablePager,
  Th,
  applySort,
  tableClass,
  tbodyClass,
  tdClass,
  trClass,
  useCycleSort,
  usePaged,
} from '../../table-kit';
import { ChatHistoryItem, GroupItem } from '../../knowledge-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type ChatSortCol = 'name' | 'date' | 'type' | 'duration' | 'tokens' | 'spend';

export interface GroupChatsTabProps {
  activeGroup: GroupItem;
  groupChats: ChatHistoryItem[];
  onDeleteChat: (chatId: string) => void;
  mounted: boolean;
}

export function GroupChatsTab({
  activeGroup,
  groupChats,
  onDeleteChat,
  mounted,
}: GroupChatsTabProps) {
  const [chatSearch, setChatSearch] = useState('');
  const [chatChannelFilter, setChatChannelFilter] = useState<string>('all');
  const [chatSort, toggleChatSort] = useCycleSort<ChatSortCol>({ col: 'date', dir: 'desc' });
  const [confirmDeleteChatId, setConfirmDeleteChatId] = useState<string | null>(null);
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const [openStepsId, setOpenStepsId] = useState<string | null>(null);
  const deleteChatBtnRef = useRef<HTMLDivElement>(null);
  const clearChatsBtnRef = useRef<HTMLDivElement>(null);

  // Click outside and escape key listener
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (confirmDeleteChatId && deleteChatBtnRef.current && !deleteChatBtnRef.current.contains(target)) {
        setConfirmDeleteChatId(null);
      }
      if (confirmClearChats && clearChatsBtnRef.current && !clearChatsBtnRef.current.contains(target)) {
        setConfirmClearChats(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmDeleteChatId(null);
        setConfirmClearChats(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDeleteChatId, confirmClearChats]);

  // Processed chats: filter & sort
  const processedChats = useMemo(() => {
    let result = [...groupChats];
    if (chatChannelFilter !== 'all') {
      result = result.filter((c) => c.type.toLowerCase() === chatChannelFilter.toLowerCase());
    }
    if (chatSearch.trim()) {
      const q = chatSearch.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.userQuery.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q)
      );
    }
    return applySort(result, chatSort, (a, b, col) => {
      switch (col) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return a.date.localeCompare(b.date);
        case 'type':
          return a.type.localeCompare(b.type);
        case 'duration':
          return parseInt(a.duration) - parseInt(b.duration);
        case 'tokens':
          return a.tokens - b.tokens;
        case 'spend':
          return parseFloat(a.spend.replace('$', '')) - parseFloat(b.spend.replace('$', ''));
      }
    });
  }, [groupChats, chatChannelFilter, chatSearch, chatSort]);

  const paged = usePaged(processedChats, [chatSearch, chatChannelFilter, chatSort]);

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-neutral-900">
              Chat Sessions & Conversation Logs
            </h3>
            <span className="whitespace-nowrap rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
              {processedChats.length} sessions
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Conversations processed and verified through {activeGroup.name}.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          {/* Search */}
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search prompts..."
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
            />
          </div>

          {/* Channel filter - Fixed width w-[130px] prevents full-width expansion bug */}
          <Select value={chatChannelFilter} onValueChange={setChatChannelFilter}>
            <SelectTrigger className="h-8 w-[130px] rounded-full bg-neutral-100/90 border-neutral-200/40 px-3 text-xs text-neutral-700 font-medium cursor-pointer shadow-none whitespace-nowrap shrink-0">
              <SelectValue placeholder="Channel" />
            </SelectTrigger>
            <SelectContent align="end" className="rounded-xl border border-neutral-200 bg-white shadow-lg text-xs">
              <SelectItem value="all" className="rounded-lg text-xs py-1.5 cursor-pointer">All Channels</SelectItem>
              <SelectItem value="Webhook" className="rounded-lg text-xs py-1.5 cursor-pointer">Webhook</SelectItem>
              <SelectItem value="REST" className="rounded-lg text-xs py-1.5 cursor-pointer">REST API</SelectItem>
              <SelectItem value="Playground" className="rounded-lg text-xs py-1.5 cursor-pointer">Playground</SelectItem>
              <SelectItem value="Slack" className="rounded-lg text-xs py-1.5 cursor-pointer">Slack Bot</SelectItem>
            </SelectContent>
          </Select>

          {/* Export JSONL */}
          <button
            onClick={() => {}}
            className="h-8 inline-flex items-center rounded-full bg-neutral-100 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Export JSONL
          </button>

          {/* Clear All History with in-place confirm */}
          <div ref={confirmClearChats ? clearChatsBtnRef : undefined} className="shrink-0">
            {confirmClearChats ? (
              <button
                onClick={() => {
                  groupChats.forEach((c) => onDeleteChat(c.id));
                  setConfirmClearChats(false);
                }}
                className="h-8 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Confirm Clear All
              </button>
            ) : (
              <button
                onClick={() => setConfirmClearChats(true)}
                className="h-8 inline-flex items-center rounded-full bg-neutral-200/80 px-3.5 text-xs font-medium text-neutral-800 hover:bg-neutral-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Clear History
              </button>
            )}
          </div>

        </div>
      </div>

      <TableFrame label="Chat sessions" footer={<TablePager paged={paged} noun="sessions" />}>
        <table className={tableClass}>
          <TableHead>
            <SortTh label="Session" col="name" sort={chatSort} onSort={toggleChatSort} />
            <Th>Prompt</Th>
            <SortTh label="Channel" col="type" sort={chatSort} onSort={toggleChatSort} />
            <SortTh label="Date" col="date" sort={chatSort} onSort={toggleChatSort} />
            <SortTh label="Duration" col="duration" sort={chatSort} onSort={toggleChatSort} />
            <SortTh label="Tokens" col="tokens" sort={chatSort} onSort={toggleChatSort} />
            <SortTh label="Spend" col="spend" sort={chatSort} onSort={toggleChatSort} />
            <Th align="right">Actions</Th>
          </TableHead>          <tbody className={tbodyClass}>
            {paged.rows.map((chat) => (
              <React.Fragment key={chat.id}>
              <tr className={trClass}>
                <td className={`${tdClass} font-mono text-neutral-900 font-medium`}>
                  <div>{chat.name}</div>
                  {chat.toolCalls && (
                    <button
                      type="button"
                      onClick={() => setOpenStepsId(openStepsId === chat.id ? null : chat.id)}
                      aria-expanded={openStepsId === chat.id}
                      aria-controls={`steps-${chat.id}`}
                      className="mt-1 inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 font-sans text-[11px] font-medium text-neutral-600 transition-colors hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                    >
                      <ChevronRight
                        className={`h-3 w-3 transition-transform duration-150 ${openStepsId === chat.id ? 'rotate-90' : ''}`}
                        strokeWidth={2}
                        aria-hidden
                      />
                      Deep search, {chat.toolCalls.length} {chat.toolCalls.length === 1 ? 'step' : 'steps'}
                    </button>
                  )}
                </td>
                <td className={`${tdClass} text-neutral-600 truncate max-w-xs font-mono text-[11px]`}>
                  {chat.userQuery}
                </td>
                <td className={tdClass}>
                  <span className="whitespace-nowrap rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                    {chat.type}
                  </span>
                </td>
                <td className={`${tdClass} whitespace-nowrap text-neutral-500 font-mono text-[11px]`}>{chat.date}</td>
                <td className={`${tdClass} font-mono text-neutral-600`}>{chat.duration}</td>
                <td className={`${tdClass} font-mono text-neutral-600`}>{chat.tokens.toLocaleString()}</td>
                <td className={`${tdClass} font-mono font-semibold text-neutral-900`}>{chat.spend}</td>
                <td className={`${tdClass} text-right`}>
                  <div
                    className="inline-flex items-center gap-1.5 justify-end"
                    ref={confirmDeleteChatId === chat.id ? deleteChatBtnRef : undefined}
                  >
                    {confirmDeleteChatId === chat.id ? (
                      <button
                        onClick={() => {
                          onDeleteChat(chat.id);
                          setConfirmDeleteChatId(null);
                        }}
                        className="h-7 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Confirm Delete
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteChatId(chat.id)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                        title="Delete conversation"
                      >
                        <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
              {chat.toolCalls && openStepsId === chat.id && (
                <tr id={`steps-${chat.id}`} className="bg-neutral-50/70">
                  <td colSpan={8} className="px-4 py-3">
                    <ol className="space-y-1.5">
                      {chat.toolCalls.map((step, i) => (
                        <li key={i} className="flex items-baseline gap-3 font-mono text-[11px] text-neutral-600">
                          <span className="w-4 shrink-0 text-right tabular-nums text-neutral-400">{i + 1}</span>
                          <span className="shrink-0 font-semibold text-neutral-900">{step.tool}</span>
                          <span className="min-w-0 truncate">{step.input}</span>
                          <span className="ml-auto shrink-0 font-sans text-neutral-500">{step.summary}</span>
                          <span className="w-12 shrink-0 text-right tabular-nums text-neutral-400">{step.ms}ms</span>
                        </li>
                      ))}
                    </ol>
                  </td>
                </tr>
              )}
              </React.Fragment>
            ))}            {processedChats.length === 0 && <EmptyRow colSpan={8}>No chat sessions match your filter.</EmptyRow>}
          </tbody>
        </table>
      </TableFrame>
    </div>
  );
}
