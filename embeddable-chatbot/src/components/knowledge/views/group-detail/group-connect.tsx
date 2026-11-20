import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowUpRight, CornerDownLeft, Loader2 } from 'lucide-react';
import { CodeBlock, type CodeLanguage } from '@/components/docs/code-block';
import { ApiKeyItem, GroupItem } from '../../knowledge-data';
import type { ApiKeyType } from './create-api-key-modal';

interface GroupConnectProps {
  activeGroup: GroupItem;
  groupKeys: ApiKeyItem[];
  mounted: boolean;
  onCreateKey: (keyType: ApiKeyType) => void;
}

type OptionId = 'script' | 'react' | 'server' | 'curl';

interface Option {
  id: OptionId;
  label: string;
  keyType: ApiKeyType;
  fileName: string;
  language: CodeLanguage;
  hint: string;
}

const OPTIONS: Option[] = [
  {
    id: 'script',
    label: 'Script tag',
    keyType: 'publishable',
    fileName: 'index.html',
    language: 'markup',
    hint: 'Paste before </body>. A chat button appears on every page.',
  },
  {
    id: 'react',
    label: 'React',
    keyType: 'publishable',
    fileName: 'Support.tsx',
    language: 'tsx',
    hint: 'Install @docket/sdk and render the component once, near the root.',
  },
  {
    id: 'server',
    label: 'Server SDK',
    keyType: 'secret',
    fileName: 'server.ts',
    language: 'tsx',
    hint: 'Answers with citations for your own UI or backend. Streams with docket.stream().',
  },
  {
    id: 'curl',
    label: 'cURL',
    keyType: 'secret',
    fileName: 'Terminal',
    language: 'bash',
    hint: 'One request, one JSON answer. Handy for checking a key.',
  },
];

const KEY_STYLE: Record<ApiKeyType, { label: string; note: string; dot: string }> = {
  publishable: { label: 'Publishable key', note: 'Safe to put in a web page', dot: 'bg-emerald-500' },
  secret: { label: 'Secret key', note: 'Keep it on your server', dot: 'bg-amber-500' },
};

function snippetFor(id: OptionId, host: string): string {
  switch (id) {
    case 'script':
      return `<script
  src="${host}/docket-sdk.js"
  data-key="pk_live_YOUR_PUBLIC_KEY"
  async
></script>`;
    case 'react':
      return `// npm install @docket/sdk
import { DocketChat } from "@docket/sdk/react";

export function Support() {
  return (
    <DocketChat
      publishableKey="pk_live_YOUR_PUBLIC_KEY"
      apiBase="${host}"
      theme="auto"
    />
  );
}`;
    case 'server':
      return `// npm install @docket/sdk
import { createClient } from "@docket/sdk";

const docket = createClient({
  apiKey: process.env.DOCKET_SECRET_KEY!,
  apiBase: "${host}",
});

const { reply, verified, citations } = await docket.chat("What is the refund policy?");`;
    case 'curl':
      return `curl ${host}/api/v1/query \\
  -H "Authorization: Bearer $DOCKET_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "query": "What is the refund policy?" }'`;
  }
}

const TRIGGER =
  'inline-flex h-7 items-center rounded-full px-3 text-[12.5px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-[0_1px_2px_rgba(0,0,0,0.08)]';

interface TestResult {
  ok: boolean;
  reply: string;
  verified?: boolean;
  latencyMs?: number;
  citations?: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
}

export function GroupConnect({ activeGroup, groupKeys, mounted, onCreateKey }: GroupConnectProps) {
  const [active, setActive] = useState<OptionId>('script');
  const host = mounted ? window.location.origin : 'https://YOUR_HOST';

  const hasKey = (type: ApiKeyType) =>
    groupKeys.some((k) => (type === 'secret') === k.prefix.startsWith('sk_'));

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-neutral-900">Connect</h2>
          <p className="mt-1 text-[13px] text-neutral-500">
            Add {activeGroup.name} to your site with the SDK, or call it from your server.
          </p>
        </div>
        <Link
          to="/docs"
          search={{ page: 'sdk' }}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-900"
        >
          SDK docs
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Link>
      </div>

      <Tabs.Root value={active} onValueChange={(v) => setActive(v as OptionId)}>
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-3 sm:p-4">
          <Tabs.List aria-label="Integration" className="inline-flex flex-wrap gap-0.5 rounded-full bg-neutral-100 p-1">
            {OPTIONS.map((o) => (
              <Tabs.Trigger key={o.id} value={o.id} className={TRIGGER}>
                {o.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {OPTIONS.map((o) => {
            const key = KEY_STYLE[o.keyType];
            const missing = !hasKey(o.keyType);
            return (
              <Tabs.Content key={o.id} value={o.id} className="mt-4 focus-visible:outline-none">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <p className="text-[13px] text-neutral-600">{o.hint}</p>
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-neutral-500">
                    <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${key.dot}`} />
                    <span className="font-medium text-neutral-800">{key.label}</span>
                    <span className="text-neutral-300">·</span>
                    {key.note}
                  </span>
                </div>

                <CodeBlock className="mt-3" code={snippetFor(o.id, host)} language={o.language} fileName={o.fileName} />

                <p className="mt-2.5 text-[12px] leading-5 text-neutral-500">
                  {missing ? (
                    <>
                      This group has no {key.label.toLowerCase()} yet.{' '}
                      <button
                        type="button"
                        onClick={() => onCreateKey(o.keyType)}
                        className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2 transition-colors hover:decoration-neutral-900 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                      >
                        Create one
                      </button>
                    </>
                  ) : (
                    <>
                      Replace <code className="font-mono text-neutral-700">{o.keyType === 'secret' ? '$DOCKET_SECRET_KEY' : 'pk_live_YOUR_PUBLIC_KEY'}</code>{' '}
                      with the full key you copied when you created it. Keys are only shown once.
                    </>
                  )}
                </p>
              </Tabs.Content>
            );
          })}
        </div>
      </Tabs.Root>

      <TryIt activeGroup={activeGroup} />
    </section>
  );
}

/** Asks the group a question through the public API, the way a visitor's question arrives. */
function TryIt({ activeGroup }: { activeGroup: GroupItem }) {
  const [query, setQuery] = useState('What is the refund policy?');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  const run = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/v1/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, groupId: activeGroup.id }),
      });
      const data = await res.json().catch(() => null);
      setResult(
        data?.success
          ? {
              ok: true,
              reply: data.reply,
              verified: data.verified,
              latencyMs: data.latencyMs,
              citations: Array.isArray(data.citations) ? data.citations : [],
            }
          : { ok: false, reply: data?.error || `Request failed (${res.status})` }
      );
    } catch {
      setResult({ ok: false, reply: 'Could not reach the API.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200/80 bg-white p-3 sm:p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[13px] font-semibold text-neutral-900">Try it</h3>
        <p className="text-[12px] text-neutral-500">Asks {activeGroup.name} with no key, like the test console.</p>
      </div>

      <form onSubmit={run} className="relative mt-3">
        <label htmlFor="connect-test-query" className="sr-only">
          Test question
        </label>
        <input
          id="connect-test-query"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask a test question"
          className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pl-3.5 pr-24 text-[13px] text-neutral-900 placeholder:text-neutral-400 transition-[border-color,box-shadow,background-color] duration-150 focus:border-neutral-400 focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-neutral-900/[0.06]"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="absolute right-1.5 top-1/2 inline-flex h-7 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-neutral-900 px-2.5 text-[12px] font-medium text-white transition-[background-color,transform,opacity] duration-150 ease-out hover:bg-neutral-800 enabled:active:scale-[0.96] disabled:opacity-40"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <CornerDownLeft className="h-3.5 w-3.5" aria-hidden strokeWidth={2} />
          )}
          {loading ? 'Asking' : 'Ask'}
        </button>
      </form>

      <div aria-live="polite">
        {result && (
          <div className="mt-3 rounded-xl bg-neutral-50 px-3.5 py-3">
            <p className={`text-[13px] leading-relaxed ${result.ok ? 'text-neutral-800' : 'text-red-600'}`}>
              {result.reply}
            </p>
            {result.ok && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                <StatusBadge result={result} />
                {result.citations?.map((c, i) => (
                  <span
                    key={`${c.file}-${c.startLine}-${i}`}
                    className="rounded-full border border-neutral-200 bg-white px-2 py-0.5 font-mono text-[11px] text-neutral-600"
                  >
                    {c.file}:{c.startLine === c.endLine ? c.startLine : `${c.startLine}–${c.endLine}`}
                  </span>
                ))}
                {result.latencyMs !== undefined && (
                  <span className="ml-auto tabular-nums text-neutral-400">{result.latencyMs} ms</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


/**
 * Verified only means something when the answer cites sources. A verified reply with no
 * citations is the group's fallback message (nothing relevant was found), so it is shown as such.
 */
function StatusBadge({ result }: { result: TestResult }) {
  const cited = (result.citations?.length ?? 0) > 0;
  const state = !cited ? 'none' : result.verified ? 'verified' : 'unverified';
  const style = {
    verified: { text: 'Verified', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    unverified: { text: 'Not verified', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    none: { text: 'No sources found', pill: 'bg-neutral-100 text-neutral-600', dot: 'bg-neutral-400' },
  }[state];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${style.pill}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.text}
    </span>
  );
}