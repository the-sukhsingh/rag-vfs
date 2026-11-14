import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Maximize2,
  ArrowUpDown,
  Trash2,
  X,
} from 'lucide-react';
import { ChatHistoryItem, GroupItem } from '../../knowledge-data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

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
  const [chatSortCol, setChatSortCol] = useState<'name' | 'date' | 'type' | 'duration' | 'tokens' | 'spend'>('date');
  const [chatSortDir, setChatSortDir] = useState<'asc' | 'desc'>('desc');
  const [isChatsModalOpen, setIsChatsModalOpen] = useState(false);
  const [confirmDeleteChatId, setConfirmDeleteChatId] = useState<string | null>(null);
  const [confirmClearChats, setConfirmClearChats] = useState(false);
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
        setIsChatsModalOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDeleteChatId, confirmClearChats]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isChatsModalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isChatsModalOpen]);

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
    result.sort((a, b) => {
      let cmp = 0;
      switch (chatSortCol) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'date':
          cmp = a.date.localeCompare(b.date);
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
        case 'duration':
          cmp = parseInt(a.duration) - parseInt(b.duration);
          break;
        case 'tokens':
          cmp = a.tokens - b.tokens;
          break;
        case 'spend':
          cmp = parseFloat(a.spend.replace('$', '')) - parseFloat(b.spend.replace('$', ''));
          break;
      }
      return chatSortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupChats, chatChannelFilter, chatSearch, chatSortCol, chatSortDir]);

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-neutral-900">
              Chat Sessions & Conversation Logs
            </h3>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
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
            onClick={() => toast.success('Exported conversation logs (JSONL)')}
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
                  toast.success('Cleared all chat history');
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

          {/* Maximize */}
          <button
            onClick={() => setIsChatsModalOpen(true)}
            className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
            title="Maximize Chats Table"
          >
            <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Sleek Minimal Table Design */}
      <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
        <table className="w-full min-w-[650px] text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
            <tr>
              <th
                onClick={() => {
                  if (chatSortCol === 'name') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setChatSortCol('name'); setChatSortDir('asc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Session ID</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th className="py-3 px-4 font-medium text-neutral-500">User Prompt Preview</th>
              <th className="py-3 px-4 font-medium text-neutral-500">Channel</th>
              <th
                onClick={() => {
                  if (chatSortCol === 'date') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setChatSortCol('date'); setChatSortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Date & Time</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (chatSortCol === 'duration') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setChatSortCol('duration'); setChatSortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Duration</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (chatSortCol === 'tokens') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setChatSortCol('tokens'); setChatSortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Tokens</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (chatSortCol === 'spend') setChatSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setChatSortCol('spend'); setChatSortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Spend</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th className="py-3 px-4 text-right font-medium text-neutral-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-neutral-800">
            {processedChats.map((chat) => (
              <tr key={chat.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                <td className="py-3 px-4 font-mono text-neutral-900 font-medium">{chat.name}</td>
                <td className="py-3 px-4 text-neutral-600 truncate max-w-xs font-mono text-[11px]">
                  {chat.userQuery}
                </td>
                <td className="py-3 px-4">
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                    {chat.type}
                  </span>
                </td>
                <td className="py-3 px-4 text-neutral-500 font-mono text-[11px]">{chat.date}</td>
                <td className="py-3 px-4 font-mono text-neutral-600">{chat.duration}</td>
                <td className="py-3 px-4 font-mono text-neutral-600">{chat.tokens.toLocaleString()}</td>
                <td className="py-3 px-4 font-mono font-semibold text-neutral-900">{chat.spend}</td>
                <td className="py-3 px-4 text-right">
                  <div
                    className="inline-flex items-center gap-1.5 justify-end"
                    ref={confirmDeleteChatId === chat.id ? deleteChatBtnRef : undefined}
                  >
                    {confirmDeleteChatId === chat.id ? (
                      <button
                        onClick={() => {
                          onDeleteChat(chat.id);
                          setConfirmDeleteChatId(null);
                          toast.success(`Deleted ${chat.name}`);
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
            ))}
            {processedChats.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-neutral-400 text-xs italic">
                  No chat sessions match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FULLSCREEN MAXIMIZE MODAL */}
      {mounted && isChatsModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Chat Conversations Full Session History
                </h3>
                <p className="text-xs text-neutral-500">
                  All user queries, channels, execution duration, tokens, and verification status.
                </p>
              </div>
              <button
                onClick={() => setIsChatsModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Session ID</th>
                    <th className="py-3 px-4 font-medium">User Prompt</th>
                    <th className="py-3 px-4 font-medium">Channel</th>
                    <th className="py-3 px-4 font-medium">Date & Time</th>
                    <th className="py-3 px-4 font-medium">Duration</th>
                    <th className="py-3 px-4 font-medium">Tokens</th>
                    <th className="py-3 px-4 text-right font-medium">Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedChats.map((c) => (
                    <tr key={c.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-mono font-medium text-neutral-900">{c.name}</td>
                      <td className="py-3 px-4 text-neutral-700 font-mono text-[11px] max-w-sm truncate">{c.userQuery}</td>
                      <td className="py-3 px-4">
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                          {c.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-neutral-500 font-mono text-[11px]">{c.date}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{c.duration}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{c.tokens.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-neutral-900">{c.spend}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
