import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search } from 'lucide-react';
import { ApiKeyItem, GroupItem } from '../../knowledge-data';
import { MorphCopyButton } from '@/components/ui/morph-copy-button';
import { CreateApiKeyModal, type ApiKeyType, type CreateApiKeyResult } from './create-api-key-modal';
import { ConfirmDeleteButton } from './confirm-delete-button';
import { KeysEmptyIllustration } from './keys-empty-illustration';

export interface GroupKeysTabProps {
  activeGroup: GroupItem;
  groupKeys: ApiKeyItem[];
  onAddApiKey: (groupId: string, name: string, keyType?: ApiKeyType) => Promise<CreateApiKeyResult>;
  onDeleteKey: (keyId: string) => void;
  mounted: boolean;
}

type SortCol = 'name' | 'createdAt' | 'lastUsed' | 'requests';
type SnippetKind = 'widget' | 'curl' | 'js';

const SNIPPET_TABS: Array<{ id: SnippetKind; label: string }> = [
  { id: 'widget', label: 'Website widget' },
  { id: 'curl', label: 'cURL' },
  { id: 'js', label: 'JavaScript' },
];

/** Search shows up once a list is long enough to need it. */
const SEARCH_FROM = 6;

export function GroupKeysTab({ activeGroup, groupKeys, onAddApiKey, onDeleteKey, mounted }: GroupKeysTabProps) {
  const [keySearch, setKeySearch] = useState('');
  const [sort, setSort] = useState<{ col: SortCol; dir: 'asc' | 'desc' }>({ col: 'createdAt', dir: 'desc' });
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [snippet, setSnippet] = useState<SnippetKind>('widget');
  const [testQuery, setTestQuery] = useState('What is the refund policy?');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; reply: string; latencyMs?: number } | null>(null);

  const hasKeys = groupKeys.length > 0;
  const host = mounted ? window.location.origin : 'https://YOUR_HOST';
  // Keys are never readable after creation, so snippets use placeholders.
  const snippets: Record<SnippetKind, string> = {
    widget: `<script src="${host}/widget.js" data-key="pk_live_YOUR_PUBLIC_KEY"></script>`,
    curl: `curl -X POST ${host}/api/v1/query \\
  -H "Authorization: Bearer YOUR_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "query": "What is the refund policy?", "groupId": "${activeGroup.id}" }'`,
    js: `const res = await fetch("${host}/api/v1/query", {
  method: "POST",
  headers: {
    Authorization: "Bearer YOUR_SECRET_KEY",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query: "What is the refund policy?", groupId: "${activeGroup.id}" }),
});
const { reply } = await res.json();`,
  };

  const runTest = async () => {
    const query = testQuery.trim();
    if (!query || testLoading) return;
    setTestLoading(true);
    try {
      const res = await fetch('/api/v1/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, groupId: activeGroup.id }),
      });
      const data = await res.json().catch(() => null);
      setTestResult(
        data?.success
          ? { ok: true, reply: data.reply, latencyMs: data.latencyMs }
          : { ok: false, reply: data?.error || `Request failed (${res.status})` }
      );
    } catch {
      setTestResult({ ok: false, reply: 'Could not reach the API.' });
    } finally {
      setTestLoading(false);
    }
  };

  const keys = useMemo(() => {
    const q = keySearch.trim().toLowerCase();
    const list = q
      ? groupKeys.filter((k) => k.name.toLowerCase().includes(q) || k.prefix.toLowerCase().includes(q))
      : [...groupKeys];
    list.sort((a, b) => {
      const cmp =
        sort.col === 'requests' ? a.requests - b.requests : String(a[sort.col]).localeCompare(String(b[sort.col]));
      return sort.dir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [groupKeys, keySearch, sort]);

  const toggleSort = (col: SortCol) =>
    setSort((s) => (s.col === col ? { col, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { col, dir: col === 'name' ? 'asc' : 'desc' }));

  const openCreate = () => setIsCreateKeyOpen(true);

  return (
    <div className="space-y-10 pb-16">
      {mounted && isCreateKeyOpen && (
        <CreateApiKeyModal
          groupName={activeGroup.name}
          onCreate={(name, keyType) => onAddApiKey(activeGroup.id, name, keyType)}
          onClose={() => setIsCreateKeyOpen(false)}
        />
      )}

      {/* Keys */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">API keys</h2>
            <p className="mt-1 text-[13px] text-neutral-500">
              Publishable keys run the website widget. Secret keys call the API from your servers.
            </p>
          </div>
          {hasKeys && (
            <div className="flex items-center gap-2">
              {groupKeys.length >= SEARCH_FROM && (
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="search"
                    aria-label="Search keys"
                    placeholder="Search"
                    value={keySearch}
                    onChange={(e) => setKeySearch(e.target.value)}
                    className="h-9 w-44 rounded-lg border border-neutral-200 bg-white pl-8 pr-3 text-[13px] text-neutral-900 placeholder:text-neutral-400 transition-[border-color,box-shadow] duration-150 focus:border-neutral-400 focus:outline-none focus:ring-[3px] focus:ring-neutral-900/[0.06]"
                  />
                </div>
              )}
              <CreateButton onClick={openCreate} />
            </div>
          )}
        </div>

        {hasKeys ? (
          <div className="overflow-x-auto rounded-xl border border-neutral-200/80 bg-white">
            <table className="w-full min-w-[620px] text-left text-[13px]">
              <thead className="border-b border-neutral-200/70 text-[12px] text-neutral-500">
                <tr>
                  <SortHeader label="Name" col="name" sort={sort} onSort={toggleSort} />
                  <th className="px-4 py-2.5 font-medium">Key</th>
                  <SortHeader label="Created" col="createdAt" sort={sort} onSort={toggleSort} />
                  <SortHeader label="Last used" col="lastUsed" sort={sort} onSort={toggleSort} />
                  <SortHeader label="Requests" col="requests" sort={sort} onSort={toggleSort} align="right" />
                  <th className="w-12 px-2 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {keys.map((key) => (
                  <tr key={key.id} className="transition-colors duration-100 hover:bg-neutral-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-neutral-900">{key.name}</span>
                        <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-600">
                          {key.prefix.startsWith('sk_') ? 'Secret' : 'Publishable'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-neutral-600">{key.prefix}</td>
                    <td className="px-4 py-3 text-neutral-500">{key.createdAt}</td>
                    <td className="px-4 py-3 text-neutral-500">{key.lastUsed}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-neutral-800">
                      {key.requests.toLocaleString()}
                    </td>
                    <td className="px-2 py-2 text-right">
                      <ConfirmDeleteButton itemName={key.name} onConfirm={() => onDeleteKey(key.id)} />
                    </td>
                  </tr>
                ))}
                {keys.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[13px] text-neutral-500">
                      No keys match “{keySearch}”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-neutral-200/80 bg-white px-6 pb-10 pt-6 text-center">
            <div className="w-full max-w-[520px]">
              <KeysEmptyIllustration />
            </div>
            <h3 className="mt-7 text-[15px] font-semibold text-neutral-900">Create your first key</h3>
            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-neutral-500 text-balance">
              A key connects {activeGroup.name} to your website or your backend. You'll see it once, so copy it when
              it's created.
            </p>
            <div className="mt-5">
              <CreateButton onClick={openCreate} />
            </div>
          </div>
        )}
      </section>

      {/* Connect */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-900">Connect</h2>
          <p className="mt-1 text-[13px] text-neutral-500">
            Paste the widget before your page's closing body tag, or call the API with a secret key.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-neutral-200/80 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-neutral-200/70 px-3 py-2">
            <div role="tablist" aria-label="Snippet" className="flex gap-1">
              {SNIPPET_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={snippet === t.id}
                  onClick={() => setSnippet(t.id)}
                  className={`rounded-md px-2.5 py-1 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                    snippet === t.id ? 'bg-neutral-100 font-medium text-neutral-900' : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <MorphCopyButton textToCopy={snippets[snippet]} size="xs" variant="ghost" />
          </div>
          <pre className="overflow-x-auto bg-neutral-950 px-4 py-3.5 font-mono text-[12px] leading-relaxed text-neutral-200">
            {snippets[snippet]}
          </pre>

          {/* Try it */}
          <div className="space-y-3 border-t border-neutral-200/70 p-3">
            <div className="flex gap-2">
              <label htmlFor="keys-test-query" className="sr-only">
                Test question
              </label>
              <input
                id="keys-test-query"
                type="text"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') runTest();
                }}
                placeholder="Ask a test question"
                className="h-9 min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 text-[13px] text-neutral-900 placeholder:text-neutral-400 transition-[border-color,box-shadow] duration-150 focus:border-neutral-400 focus:outline-none focus:ring-[3px] focus:ring-neutral-900/[0.06]"
              />
              <button
                type="button"
                onClick={runTest}
                disabled={testLoading || !testQuery.trim()}
                className="h-9 shrink-0 rounded-lg border border-neutral-200 bg-white px-3.5 text-[13px] font-medium text-neutral-900 transition-[background-color,transform] duration-150 ease-out hover:bg-neutral-50 enabled:active:scale-[0.96] disabled:opacity-50"
              >
                {testLoading ? 'Sending…' : 'Send test'}
              </button>
            </div>
            {testResult && (
              <div className="rounded-lg bg-neutral-50 px-3 py-2.5 text-[13px] leading-relaxed" aria-live="polite">
                <p className={testResult.ok ? 'text-neutral-800' : 'text-red-600'}>{testResult.reply}</p>
                {testResult.ok && testResult.latencyMs !== undefined && (
                  <p className="mt-1 text-[12px] text-neutral-500">Answered in {testResult.latencyMs} ms</p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function CreateButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-neutral-900 pl-3 pr-3.5 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-neutral-800 active:scale-[0.96]"
    >
      <Plus className="h-4 w-4" strokeWidth={2} />
      Create key
    </button>
  );
}

function SortHeader({
  label,
  col,
  sort,
  onSort,
  align = 'left',
}: {
  label: string;
  col: SortCol;
  sort: { col: SortCol; dir: 'asc' | 'desc' };
  onSort: (col: SortCol) => void;
  align?: 'left' | 'right';
}) {
  const active = sort.col === col;
  const Arrow = sort.dir === 'asc' ? ArrowUp : ArrowDown;
  return (
    <th
      className={`px-4 py-2.5 font-medium ${align === 'right' ? 'text-right' : ''}`}
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        onClick={() => onSort(col)}
        className={`inline-flex items-center gap-1 transition-colors duration-150 hover:text-neutral-900 ${
          active ? 'text-neutral-900' : ''
        } ${align === 'right' ? 'flex-row-reverse' : ''}`}
      >
        {label}
        <Arrow className={`h-3 w-3 ${active ? 'opacity-70' : 'opacity-0'}`} aria-hidden="true" />
      </button>
    </th>
  );
}
