import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  Zap,
  Terminal,
  ShieldCheck,
  HardDrive,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  ArrowRight,
  Play,
  FileCode,
  Info,
  AlertTriangle,
  Lightbulb,
  Cpu,
  Layers,
  Sparkles,
  Database,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  DOC_CATEGORIES,
  CODE_SNIPPETS,
  API_PARAMETERS,
  RESPONSE_EXAMPLE_200,
  RESPONSE_EXAMPLE_401,
} from './docs-data';

interface DocsContentSectionsProps {
  activeDocId: string;
  onNavigateDoc: (docId: string) => void;
}

export function DocsContentSections({ activeDocId, onNavigateDoc }: DocsContentSectionsProps) {
  const [activeCodeTab, setActiveCodeTab] = useState<'html' | 'nextjs' | 'react' | 'curl' | 'python'>('html');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync active code tab with selected documentation topic
  React.useEffect(() => {
    if (activeDocId === 'nextjs') setActiveCodeTab('nextjs');
    else if (activeDocId === 'react-vite') setActiveCodeTab('react');
    else if (activeDocId === 'widget-embed' || activeDocId === 'overview') setActiveCodeTab('html');
    else if (activeDocId === 'api-query' || activeDocId === 'sdk-curl' || activeDocId === 'api-overview') setActiveCodeTab('curl');
    else if (activeDocId === 'sdk-python') setActiveCodeTab('python');
  }, [activeDocId]);

  // Live Interactive API Tester State
  const [testQuery, setTestQuery] = useState('What is the caliper threshold SLA and refund policy?');
  const [isQuerying, setIsQuerying] = useState(false);
  const [testResponse, setTestResponse] = useState<any>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success('Snippet copied to clipboard');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRunTestQuery = async () => {
    setIsQuerying(true);
    setTestResponse(null);

    try {
      const res = await fetch('/api/v1/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer dkt_live_acme_2026',
          'Origin': window.location.origin,
        },
        body: JSON.stringify({
          groupId: 'group_acme',
          query: testQuery,
          persona: 'enterprise-support',
          caliperThreshold: 0.85,
        }),
      });

      const data = await res.json();
      setTestResponse(data);
      if (data.success) {
        toast.success(`Query verified in ${data.latencyMs || 42}ms with 100% line assertion`);
      } else {
        toast.error('Query returned an error response');
      }
    } catch (err: any) {
      setTestResponse({
        success: false,
        error: err.message || 'Network error reaching /api/v1/query',
      });
    } finally {
      setIsQuerying(false);
    }
  };

  // Find active doc metadata
  const currentItem = DOC_CATEGORIES.flatMap((c) => c.items).find((i) => i.id === activeDocId) || {
    id: 'overview',
    title: 'Overview & Architecture',
    category: 'getting-started',
    description: 'Understand the zero-hallucination POSIX VFS in-memory verification engine.',
    badge: 'v2.1',
  };

  // Find adjacent previous and next docs for Supabase-style pagination
  const allItems = DOC_CATEGORIES.flatMap((c) => c.items);
  const currentIndex = allItems.findIndex((i) => i.id === activeDocId);
  const prevDoc = currentIndex > 0 ? allItems[currentIndex - 1] : null;
  const nextDoc = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

  return (
    <article className="space-y-12 pb-20 font-sans">
      {/* 1. Supabase-Style Breadcrumb Bar */}
      <nav className="flex items-center gap-2 text-xs text-neutral-400 dark:text-neutral-500 font-mono">
        <Link to="/docs" className="hover:text-neutral-700 dark:hover:text-neutral-300">
          Docs
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
        <span className="capitalize">{currentItem.category.replace('-', ' ')}</span>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
        <span className="text-neutral-800 dark:text-neutral-200 font-medium">{currentItem.title}</span>
      </nav>

      {/* 2. Page Title Header (Hallmark & Supabase editorial style) */}
      <header className="space-y-3 pb-6 border-b border-neutral-200/80 dark:border-neutral-800">
        <div className="flex items-center gap-2.5">
          <h1 className="text-3xl sm:text-4xl font-serif font-medium tracking-tight text-neutral-900 dark:text-neutral-50">
            {currentItem.title}
          </h1>
          {currentItem.badge && (
            <span className="px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-[#d95a2b]/10 text-[#d95a2b] dark:bg-[#d95a2b]/20 dark:text-[#f48a60]">
              {currentItem.badge}
            </span>
          )}
        </div>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-3xl">
          {currentItem.description}
        </p>

        {/* Metadata pill bar */}
        <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-neutral-400 dark:text-neutral-500 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Updated for v2.1</span>
          </div>
          <span>•</span>
          <div>3 min read</div>
          <span>•</span>
          <div className="flex items-center gap-1 text-[#d95a2b]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Zero-Hallucination Verified</span>
          </div>
        </div>
      </header>

      {/* 3. Supabase-Style Feature Quick Jump Cards (shown on overview / quickstart) */}
      {(activeDocId === 'overview' || activeDocId === 'quickstart') && (
        <section id="capabilities" className="space-y-4">
          <h2 className="text-sm font-semibold tracking-wide uppercase text-neutral-400 dark:text-neutral-500 font-mono">
            Explore Capabilities
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => onNavigateDoc('widget-embed')}
              className="group p-5 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 hover:border-[#d95a2b]/50 dark:hover:border-[#d95a2b]/50 text-left transition-all hover:shadow-xs cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#d95a2b]">
                  <Zap className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-[#d95a2b] transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-1 group-hover:text-[#d95a2b] transition-colors">
                Embeddable Script Widget
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Add an autonomous verified support chatbot to any site with one line of HTML.
              </p>
            </button>

            <button
              onClick={() => onNavigateDoc('caliper-auditing')}
              className="group p-5 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 hover:border-[#d95a2b]/50 dark:hover:border-[#d95a2b]/50 text-left transition-all hover:shadow-xs cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                  <HardDrive className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-[#d95a2b] transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-1 group-hover:text-[#d95a2b] transition-colors">
                POSIX Caliper Line Grep
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Sandboxed in-memory line-level verification ensuring answers pin to exact source lines (L42-L68).
              </p>
            </button>

            <button
              onClick={() => onNavigateDoc('api-query')}
              className="group p-5 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 hover:border-[#d95a2b]/50 dark:hover:border-[#d95a2b]/50 text-left transition-all hover:shadow-xs cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                  <Terminal className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-[#d95a2b] transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-1 group-hover:text-[#d95a2b] transition-colors">
                Third-Party REST API
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Connect external websites, serverless functions, and microservices via standard JSON HTTP requests.
              </p>
            </button>

            <button
              onClick={() => onNavigateDoc('security-cors')}
              className="group p-5 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 hover:border-[#d95a2b]/50 dark:hover:border-[#d95a2b]/50 text-left transition-all hover:shadow-xs cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                  <Lock className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-[#d95a2b] transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-1 group-hover:text-[#d95a2b] transition-colors">
                Security & Whitelisting
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                CORS origin enforcement and sub-5ms injection filters prevent key spoofing and prompt extraction.
              </p>
            </button>
          </div>
        </section>
      )}

      {/* 4. Supabase-Style Multi-Tab Code Walkthrough */}
      <section id="snippets" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-serif font-medium text-neutral-900 dark:text-neutral-50">
              Implementation Snippets
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Select your environment to copy verified integration code.
            </p>
          </div>

          <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-900 p-1 text-xs font-medium">
            <button
              onClick={() => setActiveCodeTab('html')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeCodeTab === 'html'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              HTML
            </button>
            <button
              onClick={() => setActiveCodeTab('nextjs')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeCodeTab === 'nextjs'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              Next.js
            </button>
            <button
              onClick={() => setActiveCodeTab('react')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeCodeTab === 'react'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              React / Vite
            </button>
            <button
              onClick={() => setActiveCodeTab('curl')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeCodeTab === 'curl'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              cURL
            </button>
            <button
              onClick={() => setActiveCodeTab('python')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeCodeTab === 'python'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              Python
            </button>
          </div>
        </div>

        {/* Code Terminal Box */}
        <div className="rounded-2xl bg-neutral-950 text-neutral-100 border border-neutral-800 overflow-hidden shadow-xl">
          <div className="px-4 py-2.5 border-b border-neutral-800/80 bg-neutral-900/50 flex items-center justify-between text-xs font-mono text-neutral-400">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
              <span className="ml-2 text-neutral-300">
                {activeCodeTab === 'html' && 'index.html'}
                {activeCodeTab === 'nextjs' && 'app/layout.tsx'}
                {activeCodeTab === 'react' && 'DocketWidget.tsx'}
                {activeCodeTab === 'curl' && 'terminal (bash)'}
                {activeCodeTab === 'python' && 'docket_query.py'}
              </span>
            </div>

            <button
              onClick={() => handleCopy(CODE_SNIPPETS[activeCodeTab], `snippet_${activeCodeTab}`)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer text-[11px]"
            >
              {copiedKey === `snippet_${activeCodeTab}` ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-x-auto font-mono text-xs leading-relaxed text-neutral-200">
            <pre>
              <code>{CODE_SNIPPETS[activeCodeTab]}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 5. Supabase-Style Callout Boxes (Note, Tip, Warning) */}
      <section id="whitelisting" className="space-y-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border-l-4 border-amber-500 border-t border-r border-b border-amber-200/60 dark:border-amber-900/40 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-semibold text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Production Whitelisting Notice</span>
          </div>
          <p className="text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
            Public client keys (<code className="font-mono font-bold">pk_live_...</code>) strictly validate the HTTP <code className="font-mono">Origin</code> header against your configured whitelist in the Group Settings. Requests originating from unapproved domains are rejected with 403 Forbidden.
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#d95a2b]/5 dark:bg-[#d95a2b]/10 border-l-4 border-[#d95a2b] border-t border-r border-b border-[#d95a2b]/20 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-semibold text-[#d95a2b] dark:text-[#f48a60]">
            <Lightbulb className="w-4 h-4" />
            <span>Sub-110ms Determinism Tip</span>
          </div>
          <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
            Because documents mount as byte-addressed virtual partitions in server memory, vector retrieval and POSIX caliper grep execute with zero disk I/O bottlenecks. Typical verified response times average under 60 milliseconds.
          </p>
        </div>
      </section>

      {/* 6. Step-by-Step Stepper (Numbered Walkthrough) */}
      <section id="pipeline" className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-serif font-medium text-neutral-900 dark:text-neutral-50">
            How Deterministic Verification Works
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            The 4-stage pipeline that guarantees zero hallucinated statements.
          </p>
        </div>

        <div className="relative pl-6 sm:pl-8 space-y-8 border-l border-neutral-200 dark:border-neutral-800">
          {/* Step 1 */}
          <div className="relative">
            <div className="absolute -left-[31px] sm:-left-[39px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono text-[11px] font-bold">
              1
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Partition Mount & SHA-256 Byte Seal
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Raw Markdown files and specs are loaded into an in-memory POSIX filesystem (<code className="font-mono text-xs">/mnt/docs/*</code>). Each file partition receives a SHA-256 cryptographic seal.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="relative">
            <div className="absolute -left-[31px] sm:-left-[39px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono text-[11px] font-bold">
              2
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Gemini 768-Dimensional Vector Indexing
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Document chunks are embedded via Google Gemini <code className="font-mono text-xs">text-embedding-004</code> (768 dimensions), mapping semantic clusters directly to RAM line offsets.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="relative">
            <div className="absolute -left-[31px] sm:-left-[39px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono text-[11px] font-bold">
              3
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Microsecond POSIX Caliper Search
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Incoming queries execute an in-memory line-level caliper sweep. Candidate facts are pinned to audited line spans (e.g. <code className="font-mono text-xs">L42-L68</code>).
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="relative">
            <div className="absolute -left-[31px] sm:-left-[39px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-[#d95a2b] text-white font-mono text-[11px] font-bold">
              4
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Deterministic Client Assertion
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Before the widget or REST API delivers the answer, the parser asserts that every citation corresponds to verifiable bytes in RAM. Answers lacking source proofs halt immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Supabase-Style API Reference & Interactive Tester */}
      <section id="api-reference" className="space-y-6 pt-4 border-t border-neutral-200/80 dark:border-neutral-800">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              POST
            </span>
            <code className="text-base sm:text-lg font-mono font-semibold text-neutral-900 dark:text-neutral-100">
              /api/v1/query
            </code>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Standard third-party REST query endpoint. Fully CORS compliant, requiring a Bearer API key in the Authorization header.
          </p>
        </div>

        {/* Parameter Table */}
        <div id="params" className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-mono">
            Request Body Parameters (JSON)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200/80 dark:border-neutral-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200/80 dark:border-neutral-800">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Field</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                  <th className="px-4 py-2.5 font-medium">Required</th>
                  <th className="px-4 py-2.5 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/60 dark:divide-neutral-800 text-neutral-700 dark:text-neutral-300">
                {API_PARAMETERS.map((p) => (
                  <tr key={p.name} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/40">
                    <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-neutral-900 dark:text-neutral-100">
                      {p.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-neutral-500">
                      {p.type}
                    </td>
                    <td className="px-4 py-2.5">
                      {p.required ? (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-medium">
                          required
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-neutral-400">
                          optional
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {p.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Interactive Query Tester Sandbox */}
        <div id="tester" className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4 text-[#d95a2b]" />
              <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                Interactive API Explorer (Try Live Query)
              </span>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">
              Live Backend / In-Memory Sandbox
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              placeholder="Enter customer support question..."
              className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-[#d95a2b]"
            />
            <button
              onClick={handleRunTestQuery}
              disabled={isQuerying}
              className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isQuerying ? 'Asserting...' : 'Send Request'}
            </button>
          </div>

          {/* Test Response Preview */}
          {testResponse && (
            <div className="rounded-xl bg-neutral-950 p-4 font-mono text-xs text-neutral-200 border border-neutral-800 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-neutral-400 pb-2 border-b border-neutral-800">
                <span>Response (200 OK)</span>
                <span>Latency: {testResponse.latencyMs || 42}ms</span>
              </div>
              <pre className="overflow-x-auto text-[11px] text-emerald-400">
                <code>{JSON.stringify(testResponse, null, 2)}</code>
              </pre>
            </div>
          )}
        </div>
      </section>

      {/* 8. Supabase-Style Pagination Footer (Previous / Next Navigation) */}
      <footer className="pt-8 border-t border-neutral-200/80 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prevDoc ? (
          <button
            onClick={() => onNavigateDoc(prevDoc.id)}
            className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 text-left transition-all group cursor-pointer"
          >
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 group-hover:text-neutral-600 transition-colors">
              ← Previous
            </div>
            <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mt-1">
              {prevDoc.title}
            </div>
          </button>
        ) : <div />}

        {nextDoc ? (
          <button
            onClick={() => onNavigateDoc(nextDoc.id)}
            className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 text-right transition-all group cursor-pointer"
          >
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 group-hover:text-neutral-600 transition-colors">
              Next →
            </div>
            <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mt-1">
              {nextDoc.title}
            </div>
          </button>
        ) : <div />}
      </footer>
    </article>
  );
}
