import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Copy,
} from 'lucide-react';
import {
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
  GroupAnalyticsMetric,
} from '../knowledge-data';
import { GenericDocIcon } from '../knowledge-icons';
import { toast } from 'sonner';

export type GroupTab =
  | 'knowledge-base'
  | 'api-keys'
  | 'analytics'
  | 'chat-history'
  | 'usage';

export interface GroupDetailViewProps {
  activeGroup: GroupItem;
  activeGroupTab: GroupTab;
  onSelectGroupTab: (tab: GroupTab) => void;
  onBackToDashboard: () => void;
  groupDocs: DocumentItem[];
  onSelectDoc: (id: string) => void;
  onDeleteDoc: (id: string) => void;
  onAttachDocClick: () => void;
  groupKeys: ApiKeyItem[];
  onAddApiKey: (groupId: string, name: string) => void;
  onDeleteKey: (keyId: string) => void;
  activeGroupAnalytics: GroupAnalyticsMetric[];
  onDeleteGroup: (groupId: string) => void;
  groupChats: ChatHistoryItem[];
  onDeleteChat: (chatId: string) => void;
  groupUsage: UsageItem[];
}

export function GroupDetailView({
  activeGroup,
  activeGroupTab,
  onSelectGroupTab,
  onBackToDashboard,
  groupDocs,
  onSelectDoc,
  onDeleteDoc,
  onAttachDocClick,
  groupKeys,
  onAddApiKey,
  onDeleteKey,
  activeGroupAnalytics,
  onDeleteGroup,
  groupChats,
  onDeleteChat,
  groupUsage,
}: GroupDetailViewProps) {
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [confirmDeleteKeyId, setConfirmDeleteKeyId] = useState<string | null>(null);
  const [confirmDeleteGroupId, setConfirmDeleteGroupId] = useState<string | null>(null);
  const [confirmResetUsage, setConfirmResetUsage] = useState(false);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Group Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToDashboard}
              className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors duration-100"
              title="Back to Platform Dashboard"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {activeGroup.name}
            </h1>
            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-mono text-neutral-600">
              /{activeGroup.slug}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1 max-w-xl pl-8">
            {activeGroup.description}
          </p>
        </div>

        {/* Sub Tab Switcher Pills */}
        <div className="flex items-center gap-1 rounded-full bg-neutral-100 p-1">
          {(
            [
              { id: 'knowledge-base', label: '1. Knowledge Base' },
              { id: 'api-keys', label: '2. API Keys' },
              { id: 'analytics', label: '3. Analytics' },
              { id: 'chat-history', label: '4. Chat History' },
              { id: 'usage', label: '5. Usage' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => onSelectGroupTab(t.id)}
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

      {/* Group Stat Cards (4 Cards scoped to this group) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Group Invocations
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {activeGroup.id === 'grp-1'
                ? '104,210'
                : activeGroup.id === 'grp-2'
                ? '48,190'
                : activeGroup.id === 'grp-3'
                ? '18,400'
                : '8,410'}
            </div>
          </div>
          <div className="text-[11px] font-mono text-neutral-500 mt-3">
            99.4% citation accuracy
          </div>
        </div>

        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Tokens Consumed
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {activeGroup.tokensFormatted}
            </div>
          </div>
          <div className="text-[11px] font-mono text-neutral-500 mt-3">
            Scoped to {activeGroup.name}
          </div>
        </div>

        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Total Spend
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {activeGroup.spendFormatted}
            </div>
          </div>
          <div className="text-[11px] font-mono text-neutral-500 mt-3">
            Billed to workspace
          </div>
        </div>

        <div className="rounded-2xl bg-neutral-50 p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Linked Documents
            </span>
            <div className="text-2xl font-semibold tracking-tight text-neutral-900 font-mono mt-1">
              {groupDocs.length} Docs
            </div>
          </div>
          <div className="text-[11px] font-mono text-neutral-500 mt-3">
            {groupDocs.length * 140} vector chunks
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------- */}
      {/* SUB-VIEW A: KNOWLEDGE BASE */}
      {/* -------------------------------------------------------- */}
      {activeGroupTab === 'knowledge-base' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Knowledge Base Documents
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Documents linked to {activeGroup.name} for retrieval grounding.
              </p>
            </div>
            <button
              onClick={onAttachDocClick}
              className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 transition-colors duration-100"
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
                  <th className="py-3 px-4 font-medium">Format</th>
                  <th className="py-3 px-4 font-medium">Size</th>
                  <th className="py-3 px-4 font-medium">Total Queries</th>
                  <th className="py-3 px-4 font-medium">Accuracy</th>
                  <th className="py-3 px-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {groupDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-neutral-100/50 transition-colors duration-100">
                    <td className="py-3 px-4 font-medium">
                      <button
                        onClick={() => onSelectDoc(doc.id)}
                        className="hover:underline flex items-center gap-2 text-neutral-900"
                      >
                        <GenericDocIcon format={doc.format} />
                        <span>{doc.name}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-500 uppercase">
                      {doc.format}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-500">
                      {doc.sizeFormatted}
                    </td>
                    <td className="py-3 px-4 font-mono">{doc.queryCount}</td>
                    <td className="py-3 px-4 font-mono">{doc.accuracy}</td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => onSelectDoc(doc.id)}
                        className="rounded-full bg-neutral-200/80 px-2.5 py-1 text-[11px] font-medium text-neutral-800 hover:bg-neutral-300/80 transition-colors duration-100"
                      >
                        View Doc
                      </button>
                      <button
                        onClick={() => {
                          onDeleteDoc(doc.id);
                          toast.success(`Removed ${doc.name} from group`);
                        }}
                        className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900 transition-colors duration-100"
                        title="Delete document"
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

      {/* -------------------------------------------------------- */}
      {/* SUB-VIEW B: API KEYS */}
      {/* -------------------------------------------------------- */}
      {activeGroupTab === 'api-keys' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Group API Keys
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Scoped tokens for authorizing client chatbots and backend requests.
              </p>
            </div>
            <button
              onClick={() => setIsCreateKeyOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 transition-colors duration-100"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Generate API Key</span>
            </button>
          </div>

          {isCreateKeyOpen && (
            <div className="rounded-2xl bg-neutral-100 p-4 flex items-center justify-between gap-4">
              <div className="flex-1 flex items-center gap-2">
                <span className="text-xs text-neutral-600 font-medium">Key Name:</span>
                <input
                  type="text"
                  placeholder="e.g. Webhook Staging Client"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="flex-1 rounded-full bg-white px-3 py-1.5 text-xs text-neutral-900 focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (newKeyName.trim()) {
                      onAddApiKey(activeGroup.id, newKeyName.trim());
                      setNewKeyName('');
                      setIsCreateKeyOpen(false);
                      toast.success('Generated new API key');
                    }
                  }}
                  className="rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors duration-100"
                >
                  Generate
                </button>
                <button
                  onClick={() => setIsCreateKeyOpen(false)}
                  className="rounded-full bg-neutral-200 px-3 py-1.5 text-xs text-neutral-700 hover:bg-neutral-300 transition-colors duration-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-neutral-50 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100/70 text-neutral-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Key Name</th>
                  <th className="py-3 px-4 font-medium">Secret Prefix</th>
                  <th className="py-3 px-4 font-medium">Created</th>
                  <th className="py-3 px-4 font-medium">Last Used</th>
                  <th className="py-3 px-4 font-medium">Requests</th>
                  <th className="py-3 px-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {groupKeys.map((key) => (
                  <tr key={key.id} className="hover:bg-neutral-100/50 transition-colors duration-100">
                    <td className="py-3 px-4 font-medium">{key.name}</td>
                    <td className="py-3 px-4 font-mono text-neutral-600">{key.prefix}</td>
                    <td className="py-3 px-4 text-neutral-500">{key.createdAt}</td>
                    <td className="py-3 px-4 text-neutral-500">{key.lastUsed}</td>
                    <td className="py-3 px-4 font-mono">{key.requests.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(key.prefix);
                          toast.success('Key prefix copied to clipboard');
                        }}
                        className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200 transition-colors duration-100"
                        title="Copy Key"
                      >
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      {confirmDeleteKeyId === key.id ? (
                        <span className="inline-flex gap-1 items-center">
                          <button
                            onClick={() => {
                              onDeleteKey(key.id);
                              setConfirmDeleteKeyId(null);
                              toast.success(`Revoked ${key.name}`);
                            }}
                            className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] text-white"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteKeyId(null)}
                            className="rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] text-neutral-700"
                          >
                            No
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteKeyId(key.id)}
                          className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 transition-colors duration-100"
                          title="Revoke / Delete Key"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* SUB-VIEW C: ANALYTICS (IN TABLE FORMAT AS REQUESTED!) */}
      {/* -------------------------------------------------------- */}
      {activeGroupTab === 'analytics' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Group Retrieval Telemetry & Query Analytics
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Performance breakdown by intent pattern and retrieval endpoint.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toast.success('Analytics report exported')}
                className="rounded-full bg-neutral-100 px-4 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors duration-100"
              >
                Export Report
              </button>
            </div>
          </div>

          {/* Analytics Table Format */}
          <div className="rounded-2xl bg-neutral-50 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100/70 text-neutral-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Query Intent</th>
                  <th className="py-3 px-4 font-medium">Endpoint</th>
                  <th className="py-3 px-4 font-medium">Requests</th>
                  <th className="py-3 px-4 font-medium">Avg Latency</th>
                  <th className="py-3 px-4 font-medium">Hit Rate</th>
                  <th className="py-3 px-4 text-right font-medium">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {activeGroupAnalytics.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-100/50 transition-colors duration-100">
                    <td className="py-3 px-4 font-medium text-neutral-900">{item.intent}</td>
                    <td className="py-3 px-4 font-mono text-neutral-500">{item.endpoint}</td>
                    <td className="py-3 px-4 font-mono">{item.requests.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono">{item.avgLatencyMs}ms</td>
                    <td className="py-3 px-4 font-mono font-medium">{item.hitRate}</td>
                    <td className="py-3 px-4 text-right font-mono text-neutral-700">
                      {item.confidence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Danger Zone: Delete Group Quick Action */}
          <div className="rounded-2xl bg-neutral-100 p-5 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-semibold text-neutral-900">
                Delete Bot Group
              </h4>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                This action will permanently delete {activeGroup.name} and revoke all {groupKeys.length} API keys.
              </p>
            </div>

            {confirmDeleteGroupId === activeGroup.id ? (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onDeleteGroup(activeGroup.id);
                    setConfirmDeleteGroupId(null);
                    toast.success(`Deleted ${activeGroup.name}`);
                  }}
                  className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 transition-colors duration-100"
                >
                  Confirm Delete
                </button>
                <button
                  onClick={() => setConfirmDeleteGroupId(null)}
                  className="rounded-full bg-neutral-200 px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-300 transition-colors duration-100"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDeleteGroupId(activeGroup.id)}
                className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 transition-colors duration-100"
              >
                Delete Group
              </button>
            )}
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* SUB-VIEW D: CHAT HISTORY (TABLE FORMAT AS REQUESTED!) */}
      {/* -------------------------------------------------------- */}
      {activeGroupTab === 'chat-history' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Group Chat Sessions & History
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Conversations processed through {activeGroup.name}.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toast.success('Exported conversation logs (JSONL)')}
                className="rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors duration-100"
              >
                Export JSONL
              </button>
              <button
                onClick={() => {
                  groupChats.forEach((c) => onDeleteChat(c.id));
                  toast.success('Cleared chat history for this group');
                }}
                className="rounded-full bg-neutral-200/80 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-300 transition-colors duration-100"
              >
                Clear All History
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-neutral-50 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100/70 text-neutral-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Session ID</th>
                  <th className="py-3 px-4 font-medium">User Prompt Preview</th>
                  <th className="py-3 px-4 font-medium">Date & Time</th>
                  <th className="py-3 px-4 font-medium">Duration</th>
                  <th className="py-3 px-4 font-medium">Tokens</th>
                  <th className="py-3 px-4 font-medium">Spend</th>
                  <th className="py-3 px-4 text-right font-medium">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {groupChats.map((chat) => (
                  <tr key={chat.id} className="hover:bg-neutral-100/50 transition-colors duration-100">
                    <td className="py-3 px-4 font-medium text-neutral-900">{chat.name}</td>
                    <td className="py-3 px-4 text-neutral-600 truncate max-w-xs font-mono text-[11px]">
                      {chat.userQuery}
                    </td>
                    <td className="py-3 px-4 text-neutral-500">{chat.date}</td>
                    <td className="py-3 px-4 font-mono">{chat.duration}</td>
                    <td className="py-3 px-4 font-mono">{chat.tokens}</td>
                    <td className="py-3 px-4 font-mono font-medium">{chat.spend}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          onDeleteChat(chat.id);
                          toast.success(`Deleted ${chat.name}`);
                        }}
                        className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900 transition-colors duration-100"
                        title="Delete chat session"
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

      {/* -------------------------------------------------------- */}
      {/* SUB-VIEW E: USAGE (TABLE FORMAT AS REQUESTED!) */}
      {/* -------------------------------------------------------- */}
      {activeGroupTab === 'usage' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Token Utilization & Model Usage
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Token consumption and billing metrics for {activeGroup.name}.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toast.success('Downloaded invoice data (CSV)')}
                className="rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-200 transition-colors duration-100"
              >
                Download CSV
              </button>
              {confirmResetUsage ? (
                <div className="flex gap-1 items-center">
                  <button
                    onClick={() => {
                      setConfirmResetUsage(false);
                      toast.success('Reset group usage counters');
                    }}
                    className="rounded-full bg-neutral-900 px-3 py-1 text-xs text-white hover:bg-neutral-800 transition-colors duration-100"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmResetUsage(false)}
                    className="rounded-full bg-neutral-200 px-3 py-1 text-xs text-neutral-700 hover:bg-neutral-300 transition-colors duration-100"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmResetUsage(true)}
                  className="rounded-full bg-neutral-200/80 px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-300 transition-colors duration-100"
                >
                  Reset Usage Logs
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-neutral-50 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100/70 text-neutral-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Model</th>
                  <th className="py-3 px-4 font-medium">Input Tokens</th>
                  <th className="py-3 px-4 font-medium">Output Tokens</th>
                  <th className="py-3 px-4 font-medium">Total Tokens</th>
                  <th className="py-3 px-4 font-medium">Total Spend</th>
                  <th className="py-3 px-4 text-right font-medium">Billing Period</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {groupUsage.map((u) => (
                  <tr key={u.id} className="hover:bg-neutral-100/50 transition-colors duration-100">
                    <td className="py-3 px-4 font-medium text-neutral-900">{u.model}</td>
                    <td className="py-3 px-4 font-mono text-neutral-600">
                      {u.inputTokens.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-600">
                      {u.outputTokens.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">
                      {u.totalTokens.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-900 font-semibold">
                      {u.spend}
                    </td>
                    <td className="py-3 px-4 text-right text-neutral-500">{u.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

