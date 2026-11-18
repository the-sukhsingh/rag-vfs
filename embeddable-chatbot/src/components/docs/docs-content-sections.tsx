import React, { useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, ArrowLeft, ChevronRight } from 'lucide-react';
import { CodeBlock, type CodeLanguage } from './code-block';
import { DOC_CATEGORIES, CODE_SNIPPETS, API_PARAMETERS } from './docs-data';

interface DocsContentSectionsProps {
  activeDocId: string;
  onNavigateDoc: (docId: string) => void;
}

type CodeTab = 'html' | 'nextjs' | 'react' | 'curl' | 'python';

const CODE_TABS: { id: CodeTab; label: string; file: string; language: CodeLanguage }[] = [
  { id: 'html', label: 'HTML', file: 'index.html', language: 'markup' },
  { id: 'nextjs', label: 'Next.js', file: 'app/layout.tsx', language: 'tsx' },
  { id: 'react', label: 'React / Vite', file: 'DocketWidget.tsx', language: 'tsx' },
  { id: 'curl', label: 'cURL', file: 'Terminal', language: 'bash' },
  { id: 'python', label: 'Python', file: 'docket_query.py', language: 'python' },
];

const CAPABILITIES = [
  {
    id: 'widget-embed',
    title: 'Embeddable script widget',
    body: 'Add a verified support chatbot to any site with one line of HTML.',
  },
  {
    id: 'caliper-auditing',
    title: 'POSIX caliper line grep',
    body: 'In-memory, line-level verification that pins every answer to exact source lines.',
  },
  {
    id: 'api-query',
    title: 'REST API',
    body: 'Query from any website, serverless function or service with plain JSON over HTTP.',
  },
  {
    id: 'security-cors',
    title: 'Security and whitelisting',
    body: 'CORS origin checks and injection filters stop key spoofing and prompt extraction.',
  },
];

const PIPELINE = [
  {
    title: 'Partition mount and SHA-256 seal',
    body: (
      <>
        Raw Markdown files and specs load into an in-memory POSIX filesystem (<code>/mnt/docs/*</code>). Each file
        partition gets a SHA-256 seal.
      </>
    ),
  },
  {
    title: 'Gemini 768-dimensional indexing',
    body: (
      <>
        Chunks are embedded with Gemini <code>gemini-embedding-001</code>, mapping semantic clusters to line offsets in
        RAM.
      </>
    ),
  },
  {
    title: 'Microsecond caliper search',
    body: (
      <>
        Each query runs an in-memory line sweep. Candidate facts are pinned to audited line spans such as{' '}
        <code>L42-L68</code>.
      </>
    ),
  },
  {
    title: 'Deterministic client assertion',
    body: 'Before an answer is delivered, the parser checks that every citation matches real bytes in RAM. Answers without a source proof stop here.',
  },
];

function Section({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-5">
      <div className="space-y-1.5">
        <h2 className="font-serif text-2xl font-medium tracking-tight text-neutral-900 dark:text-neutral-50">{title}</h2>
        {description && <p className="text-[15px] leading-7 text-neutral-500 dark:text-neutral-400">{description}</p>}
      </div>
      {children}
    </section>
  );
}

// Inline code inside prose
const PROSE =
  'text-[15px] leading-7 text-neutral-600 dark:text-neutral-400 [&_code]:whitespace-nowrap [&_code]:rounded [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-neutral-900 dark:[&_code]:bg-neutral-900 dark:[&_code]:text-neutral-100';

function Note({ title, accent = false, children }: { title: string; accent?: boolean; children: ReactNode }) {
  return (
    <div className={`border-l-2 pl-4 ${accent ? 'border-[#d95829]' : 'border-neutral-300 dark:border-neutral-700'}`}>
      <p className="text-[15px] font-medium text-neutral-900 dark:text-neutral-100">{title}</p>
      <p className={`mt-1 ${PROSE}`}>{children}</p>
    </div>
  );
}

export function DocsContentSections({ activeDocId, onNavigateDoc }: DocsContentSectionsProps) {
  const [activeCodeTab, setActiveCodeTab] = useState<CodeTab>('html');

  // Sync active code tab with selected documentation topic
  React.useEffect(() => {
    if (activeDocId === 'nextjs') setActiveCodeTab('nextjs');
    else if (activeDocId === 'react-vite') setActiveCodeTab('react');
    else if (activeDocId === 'widget-embed' || activeDocId === 'overview') setActiveCodeTab('html');
    else if (activeDocId === 'api-query' || activeDocId === 'sdk-curl' || activeDocId === 'api-overview') setActiveCodeTab('curl');
    else if (activeDocId === 'sdk-python') setActiveCodeTab('python');
  }, [activeDocId]);

  // Live API tester
  const [testQuery, setTestQuery] = useState('What is the caliper threshold SLA and refund policy?');
  const [isQuerying, setIsQuerying] = useState(false);
  const [testResponse, setTestResponse] = useState<any>(null);

  const handleRunTestQuery = async () => {
    setIsQuerying(true);
    setTestResponse(null);

    try {
      const res = await fetch('/api/v1/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer dkt_live_acme_2026',
          Origin: window.location.origin,
        },
        body: JSON.stringify({
          groupId: 'group_acme',
          query: testQuery,
          persona: 'enterprise-support',
          caliperThreshold: 0.85,
        }),
      });
      setTestResponse(await res.json());
    } catch (err: any) {
      setTestResponse({
        success: false,
        error: err.message || 'Network error reaching /api/v1/query',
      });
    } finally {
      setIsQuerying(false);
    }
  };

  const currentItem = DOC_CATEGORIES.flatMap((c) => c.items).find((i) => i.id === activeDocId) || {
    id: 'overview',
    title: 'Overview & Architecture',
    category: 'getting-started',
    description: 'Understand the zero-hallucination POSIX VFS in-memory verification engine.',
    badge: 'v2.1',
  };

  const allItems = DOC_CATEGORIES.flatMap((c) => c.items);
  const currentIndex = allItems.findIndex((i) => i.id === activeDocId);
  const prevDoc = currentIndex > 0 ? allItems[currentIndex - 1] : null;
  const nextDoc = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

  const tab = CODE_TABS.find((t) => t.id === activeCodeTab) ?? CODE_TABS[0];

  return (
    <article className="space-y-14 pb-16 font-sans">
      <div className="space-y-5">
        <nav className="flex items-center gap-1.5 text-[13px] text-neutral-400 dark:text-neutral-500" aria-label="Breadcrumb">
          <Link to="/docs" className="transition-colors hover:text-neutral-900 dark:hover:text-neutral-100">
            Docs
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="capitalize">{currentItem.category.replace('-', ' ')}</span>
        </nav>

        <header className="space-y-3">
          <h1 className="font-serif text-4xl font-medium tracking-tight text-neutral-900 dark:text-neutral-50">
            {currentItem.title}
            {currentItem.badge && (
              <span className="ml-3 align-middle font-sans text-[13px] font-normal tracking-normal text-neutral-400 dark:text-neutral-500">
                {currentItem.badge}
              </span>
            )}
          </h1>
          <p className="max-w-2xl text-base leading-7 text-neutral-500 dark:text-neutral-400">{currentItem.description}</p>
        </header>
      </div>

      {(activeDocId === 'overview' || activeDocId === 'quickstart') && (
        <Section id="capabilities" title="Where to start">
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            {CAPABILITIES.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onNavigateDoc(c.id)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-6 py-4 text-left"
                >
                  <span className="space-y-0.5">
                    <span className="block text-[15px] font-medium text-neutral-900 transition-colors group-hover:text-[#d95829] dark:text-neutral-100">
                      {c.title}
                    </span>
                    <span className="block text-sm text-neutral-500 dark:text-neutral-400">{c.body}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-neutral-300 transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-[#d95829] dark:text-neutral-600" />
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="snippets" title="Implementation snippets" description="Pick your environment and copy the code.">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Environment">
          {CODE_TABS.map((t) => {
            const on = t.id === activeCodeTab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveCodeTab(t.id)}
                className={`h-8 shrink-0 cursor-pointer rounded-full px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
                  on
                    ? 'bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-900 dark:text-neutral-50'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <CodeBlock code={CODE_SNIPPETS[activeCodeTab]} language={tab.language} fileName={tab.file} />
      </Section>

      <section id="whitelisting" className="scroll-mt-24 space-y-6">
        <Note title="Whitelist your domains before going live" accent>
          Public client keys (<code>pk_live_...</code>) check the HTTP <code>Origin</code> header against the whitelist in
          your Group Settings. Requests from other domains are rejected with 403 Forbidden.
        </Note>
        <Note title="Fast because nothing touches disk">
          Documents mount as byte-addressed partitions in server memory, so vector retrieval and caliper grep skip disk
          I/O. Verified responses typically return in under 60 ms.
        </Note>
      </section>

      <Section id="pipeline" title="How verification works" description="Four stages stand between a question and an answer.">
        <ol className="space-y-6">
          {PIPELINE.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span
                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                  i === PIPELINE.length - 1
                    ? 'bg-[#d95829] text-white'
                    : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400'
                }`}
              >
                {i + 1}
              </span>
              <div className="space-y-1">
                <h3 className="text-[15px] font-medium text-neutral-900 dark:text-neutral-100">{step.title}</h3>
                <p className={PROSE}>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="api-reference" title="REST API reference">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              POST
            </span>
            <code className="font-mono text-base font-medium text-neutral-900 dark:text-neutral-100">/api/v1/query</code>
          </div>
          <p className={PROSE}>
            Query endpoint for third-party apps. CORS compliant; send your Bearer API key in the Authorization header.
          </p>
        </div>

        <div id="params" className="scroll-mt-24 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <caption className="sr-only">Request body parameters</caption>
            <thead>
              <tr className="border-b border-neutral-200 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                <th className="py-2.5 pr-4 font-medium">Field</th>
                <th className="py-2.5 pr-4 font-medium">Type</th>
                <th className="py-2.5 pr-4 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900">
              {API_PARAMETERS.map((p) => (
                <tr key={p.name} className="align-top">
                  <td className="py-3 pr-4">
                    <code className="font-mono text-[13px] font-medium text-neutral-900 dark:text-neutral-100">{p.name}</code>
                    <span className={`mt-0.5 block text-xs ${p.required ? 'text-[#b94518] dark:text-[#ff9a70]' : 'text-neutral-400'}`}>
                      {p.required ? 'required' : 'optional'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[13px] text-neutral-500">{p.type}</td>
                  <td className="py-3 text-neutral-600 dark:text-neutral-400">{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div id="tester" className="scroll-mt-24 space-y-3 pt-2">
          <h3 className="text-[15px] font-medium text-neutral-900 dark:text-neutral-100">Try it</h3>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              placeholder="Ask a support question"
              aria-label="Test query"
              className="h-10 flex-1 rounded-full bg-neutral-100/80 px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:bg-neutral-950 dark:focus:ring-neutral-100"
            />
            <button
              type="button"
              onClick={handleRunTestQuery}
              disabled={isQuerying}
              className="h-10 shrink-0 cursor-pointer rounded-full bg-neutral-900 px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
            >
              {isQuerying ? 'Sendingâ€¦' : 'Send request'}
            </button>
          </div>

          {testResponse && (
            <CodeBlock
              code={JSON.stringify(testResponse, null, 2)}
              language="json"
              fileName={`Response Â· ${testResponse.latencyMs || 42} ms`}
            />
          )}
        </div>
      </Section>

      <footer className="grid grid-cols-1 gap-3 border-t border-neutral-200 pt-8 dark:border-neutral-800 sm:grid-cols-2">
        {prevDoc ? (
          <button
            type="button"
            onClick={() => onNavigateDoc(prevDoc.id)}
            className="group cursor-pointer rounded-xl border border-neutral-200 p-4 text-left transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
          >
            <span className="flex items-center gap-1.5 text-xs text-neutral-400">
              <ArrowLeft className="h-3 w-3" /> Previous
            </span>
            <span className="mt-1 block text-[15px] font-medium text-neutral-900 dark:text-neutral-100">{prevDoc.title}</span>
          </button>
        ) : (
          <div />
        )}

        {nextDoc ? (
          <button
            type="button"
            onClick={() => onNavigateDoc(nextDoc.id)}
            className="group cursor-pointer rounded-xl border border-neutral-200 p-4 text-right transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
          >
            <span className="flex items-center justify-end gap-1.5 text-xs text-neutral-400">
              Next <ArrowRight className="h-3 w-3" />
            </span>
            <span className="mt-1 block text-[15px] font-medium text-neutral-900 dark:text-neutral-100">{nextDoc.title}</span>
          </button>
        ) : (
          <div />
        )}
      </footer>
    </article>
  );
}

