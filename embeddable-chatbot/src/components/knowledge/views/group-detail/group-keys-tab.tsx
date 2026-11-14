import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Plus,
  Maximize2,
  ArrowUpDown,
  Key,
  Copy,
  Trash2,
  X,
  Code2,
  Terminal,
  Play,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { ApiKeyItem, GroupItem } from '../../knowledge-data';
import { toast } from 'sonner';

export interface GroupKeysTabProps {
  activeGroup: GroupItem;
  groupKeys: ApiKeyItem[];
  onAddApiKey: (groupId: string, name: string) => void;
  onDeleteKey: (keyId: string) => void;
  mounted: boolean;
}

export function GroupKeysTab({
  activeGroup,
  groupKeys,
  onAddApiKey,
  onDeleteKey,
  mounted,
}: GroupKeysTabProps) {
  const [keySearch, setKeySearch] = useState('');
  const [keySortCol, setKeySortCol] = useState<'name' | 'createdAt' | 'lastUsed' | 'requests'>('name');
  const [keySortDir, setKeySortDir] = useState<'asc' | 'desc'>('asc');
  const [isKeysModalOpen, setIsKeysModalOpen] = useState(false);
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [confirmDeleteKeyId, setConfirmDeleteKeyId] = useState<string | null>(null);
  const [apiSnippetType, setApiSnippetType] = useState<'curl' | 'js'>('curl');
  const [testQuery, setTestQuery] = useState('What is the refund policy?');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<any | null>(null);
  const deleteKeyBtnRef = useRef<HTMLDivElement>(null);

  const activeKeyPrefix = groupKeys[0]?.prefix || 'sk_live_acme_demo_9921';

  const handleRunTestQuery = async () => {
    if (!testQuery.trim()) return;
    setTestLoading(true);
    try {
      const res = await fetch('/api/v1/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: testQuery.trim(),
          groupId: activeGroup.id,
        }),
      });
      const data = await res.json();
      setTestResult(data);
      if (data.success) {
        toast.success(`Verified response returned in ${data.latencyMs}ms`);
      } else {
        toast.error(data.error || 'Query failed');
      }
    } catch (err: any) {
      toast.error(err.message || 'Network request failed');
    } finally {
      setTestLoading(false);
    }
  };

  // Click outside and escape key listener
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (confirmDeleteKeyId && deleteKeyBtnRef.current && !deleteKeyBtnRef.current.contains(target)) {
        setConfirmDeleteKeyId(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmDeleteKeyId(null);
        setIsCreateKeyOpen(false);
        setIsKeysModalOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDeleteKeyId]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isKeysModalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isKeysModalOpen]);

  // Processed keys: filter & sort
  const processedKeys = useMemo(() => {
    let result = [...groupKeys];
    if (keySearch.trim()) {
      const q = keySearch.toLowerCase();
      result = result.filter(
        (k) =>
          k.name.toLowerCase().includes(q) ||
          k.prefix.toLowerCase().includes(q) ||
          k.createdAt.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      switch (keySortCol) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'createdAt':
          cmp = a.createdAt.localeCompare(b.createdAt);
          break;
        case 'lastUsed':
          cmp = a.lastUsed.localeCompare(b.lastUsed);
          break;
        case 'requests':
          cmp = a.requests - b.requests;
          break;
      }
      return keySortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [groupKeys, keySearch, keySortCol, keySortDir]);

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-neutral-900">
              Scoped API Keys
            </h3>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
              {processedKeys.length} active
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Secret tokens for authorizing client chatbots and external agent calls for {activeGroup.name}.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* Search */}
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search keys..."
              value={keySearch}
              onChange={(e) => setKeySearch(e.target.value)}
              className="h-8 rounded-full bg-neutral-100/90 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-900 border border-neutral-200/40 w-44 sm:w-52"
            />
          </div>

          {/* Generate Key Button */}
          <button
            onClick={() => setIsCreateKeyOpen(true)}
            className="h-8 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="whitespace-nowrap">Generate Key</span>
          </button>

          {/* Maximize */}
          <button
            onClick={() => setIsKeysModalOpen(true)}
            className="h-8 w-8 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
            title="Maximize API Keys Table"
          >
            <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Inline Key Generator Form */}
      {isCreateKeyOpen && (
        <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex-1 flex items-center gap-2.5">
            <span className="text-xs text-neutral-700 font-medium whitespace-nowrap shrink-0">Key Label:</span>
            <input
              type="text"
              placeholder="e.g. Production Client Edge Token"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newKeyName.trim()) {
                  onAddApiKey(activeGroup.id, newKeyName.trim());
                  setNewKeyName('');
                  setIsCreateKeyOpen(false);
                  toast.success('Generated new API key');
                }
              }}
              autoFocus
              className="flex-1 rounded-full bg-white px-3.5 py-1.5 text-xs text-neutral-900 border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>
          <div className="flex items-center gap-2 justify-end shrink-0">
            <button
              onClick={() => {
                if (newKeyName.trim()) {
                  onAddApiKey(activeGroup.id, newKeyName.trim());
                  setNewKeyName('');
                  setIsCreateKeyOpen(false);
                  toast.success('Generated new API key');
                }
              }}
              className="h-8 inline-flex items-center rounded-full bg-neutral-900 px-4 text-xs font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Create Key
            </button>
            <button
              onClick={() => setIsCreateKeyOpen(false)}
              className="h-8 inline-flex items-center rounded-full bg-neutral-200/80 px-3.5 text-xs text-neutral-700 hover:bg-neutral-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Sleek Minimal Table Design */}
      <div className="w-full min-w-0 rounded-2xl border border-neutral-200/80 bg-white overflow-x-auto shadow-xs">
        <table className="w-full min-w-[650px] text-left text-xs">
          <thead className="bg-neutral-50 border-b border-neutral-200/70 text-neutral-500">
            <tr>
              <th
                onClick={() => {
                  if (keySortCol === 'name') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setKeySortCol('name'); setKeySortDir('asc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Key Name</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th className="py-3 px-4 font-medium text-neutral-500">Secret Prefix</th>
              <th
                onClick={() => {
                  if (keySortCol === 'createdAt') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setKeySortCol('createdAt'); setKeySortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Created</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (keySortCol === 'lastUsed') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setKeySortCol('lastUsed'); setKeySortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Last Used</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th
                onClick={() => {
                  if (keySortCol === 'requests') setKeySortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                  else { setKeySortCol('requests'); setKeySortDir('desc'); }
                }}
                className="py-3 px-4 font-medium cursor-pointer hover:text-neutral-900 select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Requests</span>
                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                </div>
              </th>
              <th className="py-3 px-4 font-medium text-neutral-500">Status</th>
              <th className="py-3 px-4 text-right font-medium text-neutral-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-neutral-800">
            {processedKeys.map((key) => (
              <tr key={key.id} className="hover:bg-neutral-50/60 transition-colors duration-100">
                <td className="py-3 px-4 font-medium text-neutral-900">
                  <div className="flex items-center gap-2">
                    <Key className="h-3.5 w-3.5 text-neutral-400" />
                    <span>{key.name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-neutral-600">
                  <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px]">
                    {key.prefix}
                  </span>
                </td>
                <td className="py-3 px-4 text-neutral-500">{key.createdAt}</td>
                <td className="py-3 px-4 text-neutral-500">{key.lastUsed}</td>
                <td className="py-3 px-4 font-mono font-medium text-neutral-800">
                  {key.requests.toLocaleString()}
                </td>
                <td className="py-3 px-4 font-mono">
                  <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                    active
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div
                    className="inline-flex items-center gap-1.5 justify-end"
                    ref={confirmDeleteKeyId === key.id ? deleteKeyBtnRef : undefined}
                  >
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(key.prefix);
                        toast.success('Key prefix copied to clipboard');
                      }}
                      className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer shrink-0"
                      title="Copy Key Prefix"
                    >
                      <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    </button>
                    {confirmDeleteKeyId === key.id ? (
                      <button
                        onClick={() => {
                          onDeleteKey(key.id);
                          setConfirmDeleteKeyId(null);
                          toast.success(`Revoked ${key.name}`);
                        }}
                        className="h-7 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 text-white px-3 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Confirm Revoke
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteKeyId(key.id)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                        title="Revoke / Delete Key"
                      >
                        <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {processedKeys.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-neutral-400 text-xs italic">
                  No API keys match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* External Website Integration & Live REST Playground */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-neutral-800" />
              <h3 className="text-xs font-semibold text-neutral-900">Third-Party Website & REST API Integration</h3>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-neutral-600">
                POST /api/v1/query
              </span>
            </div>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Call Docket from any external website, backend worker, or frontend widget. Vectors embedded with Gemini text-embedding-004 (768d).
            </p>
          </div>
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <button
              onClick={() => setApiSnippetType('curl')}
              className={`px-3 py-1 text-xs rounded-full cursor-pointer transition-colors ${
                apiSnippetType === 'curl'
                  ? 'bg-neutral-900 text-white font-medium'
                  : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
            >
              cURL
            </button>
            <button
              onClick={() => setApiSnippetType('js')}
              className={`px-3 py-1 text-xs rounded-full cursor-pointer transition-colors ${
                apiSnippetType === 'js'
                  ? 'bg-neutral-900 text-white font-medium'
                  : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
              }`}
            >
              JavaScript / TS
            </button>
          </div>
        </div>

        {/* Code Snippet Box */}
        <div className="relative rounded-xl bg-neutral-950 p-3.5 text-neutral-200 font-mono text-[11px] overflow-x-auto">
          <button
            onClick={() => {
              const snippet =
                apiSnippetType === 'curl'
                  ? `curl -X POST https://docket.ai/api/v1/query \\\n  -H "Authorization: Bearer ${activeKeyPrefix}" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "query": "What is the refund policy?",\n    "groupId": "${activeGroup.id}"\n  }'`
                  : `const res = await fetch("https://docket.ai/api/v1/query", {\n  method: "POST",\n  headers: {\n    "Authorization": "Bearer ${activeKeyPrefix}",\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify({\n    query: "What is the refund policy?",\n    groupId: "${activeGroup.id}"\n  })\n});\nconst data = await res.json();\nconsole.log(data.reply, data.citations);`;
              navigator.clipboard.writeText(snippet);
              toast.success('Code snippet copied to clipboard');
            }}
            className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-neutral-800/80 px-2 py-1 text-[10px] text-neutral-300 hover:text-white hover:bg-neutral-700 transition cursor-pointer"
          >
            <Copy className="h-3 w-3" />
            <span>Copy</span>
          </button>
          <pre className="text-emerald-400 font-mono leading-relaxed select-all">
            {apiSnippetType === 'curl'
              ? `curl -X POST https://docket.ai/api/v1/query \\
  -H "Authorization: Bearer ${activeKeyPrefix}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "query": "What is the refund policy?",
    "groupId": "${activeGroup.id}"
  }'`
              : `const res = await fetch("https://docket.ai/api/v1/query", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ${activeKeyPrefix}",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    query: "What is the refund policy?",
    groupId: "${activeGroup.id}"
  })
});
const data = await res.json();
console.log(data.reply, data.citations);`}
          </pre>
        </div>

        {/* Live Interactive API Tester */}
        <div className="rounded-xl border border-neutral-100 bg-neutral-50/70 p-3.5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-800 flex items-center gap-1.5">
              <Play className="h-3 w-3 text-neutral-700" />
              Live Request Playground
            </span>
            <span className="text-[10px] text-neutral-500 font-mono">
              Calls local endpoint /api/v1/query
            </span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              placeholder="Enter query to test third-party API endpoint..."
              className="flex-1 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRunTestQuery();
              }}
            />
            <button
              onClick={handleRunTestQuery}
              disabled={testLoading}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 transition cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {testLoading ? (
                <span>Executing...</span>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" />
                  <span>Send Request</span>
                </>
              )}
            </button>
          </div>

          {testResult && (
            <div className="rounded-lg border border-neutral-200 bg-white p-3 text-xs flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Status 200 OK ({testResult.latencyMs}ms)
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">
                  Score: {testResult.verificationScore ?? 100}%
                </span>
              </div>
              <div className="text-neutral-800 font-sans leading-relaxed text-[11px] bg-neutral-50 p-2 rounded">
                {testResult.reply}
              </div>
              {testResult.citations && testResult.citations.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {testResult.citations.map((c: any, idx: number) => (
                    <span
                      key={idx}
                      className="rounded bg-neutral-100 text-neutral-700 px-2 py-0.5 text-[10px] font-mono border border-neutral-200/60"
                    >
                      {c.file} (Lines {c.startLine}-{c.endLine})
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* FULLSCREEN MAXIMIZE MODAL */}
      {mounted && isKeysModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-neutral-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  {activeGroup.name} • Scoped API Keys
                </h3>
                <p className="text-xs text-neutral-500">
                  Full listing of active client tokens and authorization prefixes.
                </p>
              </div>
              <button
                onClick={() => setIsKeysModalOpen(false)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-auto p-6">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 sticky top-0">
                  <tr>
                    <th className="py-3 px-4 font-medium">Key Name</th>
                    <th className="py-3 px-4 font-medium">Prefix</th>
                    <th className="py-3 px-4 font-medium">Created</th>
                    <th className="py-3 px-4 font-medium">Last Used</th>
                    <th className="py-3 px-4 font-medium">Requests</th>
                    <th className="py-3 px-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-800">
                  {processedKeys.map((key) => (
                    <tr key={key.id} className="hover:bg-neutral-50/60">
                      <td className="py-3 px-4 font-medium text-neutral-900">{key.name}</td>
                      <td className="py-3 px-4 font-mono text-neutral-600">{key.prefix}</td>
                      <td className="py-3 px-4 text-neutral-500">{key.createdAt}</td>
                      <td className="py-3 px-4 text-neutral-500">{key.lastUsed}</td>
                      <td className="py-3 px-4 font-mono font-medium">{key.requests.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(key.prefix);
                            toast.success('Key prefix copied');
                          }}
                          className="h-7 inline-flex items-center rounded-full bg-neutral-100 px-3 text-xs text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Copy
                        </button>
                      </td>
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
