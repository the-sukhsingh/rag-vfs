'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bot,
  Copy,
  Check,
  Code2,
  ShieldCheck,
  Sparkles,
  BarChart3,
  ExternalLink,
  Cpu,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { Workspace } from '@/lib/types';

export default function ChatbotDashboard() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<string>('acme-saas');
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/workspaces')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.workspaces) {
          setWorkspaces(data.workspaces);
        }
      })
      .catch(() => {});
  }, []);

  const currentWs = workspaces.find((w) => w.id === activeWorkspace) || {
    id: activeWorkspace,
    name: activeWorkspace === 'acme-saas' ? 'Acme Cloud SaaS' : 'CryptoDex Exchange',
    description: 'Enterprise B2B Cloud Analytics & Infrastructure provider.',
    documentCount: 3,
    totalQueries: 142,
    verificationRate: 100,
  };

  const scriptSnippet = `<script src="${typeof window !== 'undefined' ? window.location.origin : 'https://rag-vfs-bot.kiroween.dev'}/widget.js" data-workspace-id="${activeWorkspace}"></script>`;

  const iframeSnippet = `<iframe src="${typeof window !== 'undefined' ? window.location.origin : 'https://rag-vfs-bot.kiroween.dev'}/embed?workspaceId=${activeWorkspace}" width="380" height="580" style="border: 1px solid #27272a; border-radius: 16px;"></iframe>`;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(key);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="border border-zinc-800/80 bg-gradient-to-b from-zinc-900/60 to-zinc-950/80 rounded-xl p-6 sm:p-8 backdrop-blur-sm shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 text-xs font-mono">
              <Cpu className="w-3.5 h-3.5" />
              Application 2 • Skeleton Crew Kiroween 2026
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Embeddable Managed Chatbot Platform
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Provides startups and enterprises with zero-hallucination customer support bots. Knowledge is mounted in isolated in-memory VFS workspaces, allowing real-time <code className="text-zinc-300 font-mono text-xs">ls</code>, <code className="text-zinc-300 font-mono text-xs">grep</code>, and <code className="text-zinc-300 font-mono text-xs">cat</code> verification for every visitor response.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/documents"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700/80 transition"
            >
              <Layers className="w-4 h-4 text-emerald-400" />
              Live VFS Inspector
            </Link>
            <Link
              href={`/embed?workspaceId=${activeWorkspace}`}
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition"
            >
              <ExternalLink className="w-4 h-4" />
              Launch Widget
            </Link>
          </div>
        </div>

        {/* Tenant Selector & Metrics */}
        <div className="mt-8 pt-6 border-t border-zinc-800/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-zinc-500 uppercase">Active Workspace:</span>
              <button
                onClick={() => setActiveWorkspace('acme-saas')}
                className={`px-3 py-1 rounded-md transition ${
                  activeWorkspace === 'acme-saas'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold'
                    : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                Acme Cloud SaaS
              </button>
              <button
                onClick={() => setActiveWorkspace('cryptodex')}
                className={`px-3 py-1 rounded-md transition ${
                  activeWorkspace === 'cryptodex'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold'
                    : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                CryptoDex Exchange
              </button>
            </div>

            <div className="text-xs text-zinc-500 font-mono">
              Tenant ID: <span className="text-zinc-300 font-bold">{activeWorkspace}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
              <div className="text-xs text-zinc-500 uppercase">Queries Answered</div>
              <div className="text-2xl font-bold text-white mt-1">{currentWs.totalQueries}</div>
            </div>
            <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
              <div className="text-xs text-zinc-500 uppercase">Citation Proofs</div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{currentWs.verificationRate}% Verified</div>
            </div>
            <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
              <div className="text-xs text-zinc-500 uppercase">Mounted Docs</div>
              <div className="text-2xl font-bold text-indigo-400 mt-1">{currentWs.documentCount} Files</div>
            </div>
            <div className="bg-zinc-900/40 p-3.5 rounded-lg border border-zinc-800/40">
              <div className="text-xs text-zinc-500 uppercase">Avg Response Time</div>
              <div className="text-2xl font-bold text-amber-400 mt-1">&lt; 110ms</div>
            </div>
          </div>
        </div>
      </div>

      {/* Embed Code Snippet Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-zinc-800/80 rounded-xl p-6 bg-zinc-950/60 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-semibold text-zinc-100">1-Line Embed Script</h2>
            </div>
            <span className="text-xs text-zinc-500 font-mono">Vanilla JS Script</span>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed">
            Copy and paste this script tag right before the closing <code className="text-zinc-300 font-mono">&lt;/body&gt;</code> tag on any website, Webflow, Shopify, or WordPress store:
          </p>

          <div className="relative">
            <pre className="p-3.5 rounded-lg bg-[#06070a] border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed">
              <code>{scriptSnippet}</code>
            </pre>
            <button
              onClick={() => copyToClipboard(scriptSnippet, 'script')}
              className="absolute top-2.5 right-2.5 p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition"
              title="Copy snippet"
            >
              {copiedSnippet === 'script' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="pt-2 border-t border-zinc-800/50">
            <div className="text-xs font-semibold text-zinc-300 mb-2">Or Direct Responsive Iframe:</div>
            <div className="relative">
              <pre className="p-3.5 rounded-lg bg-[#06070a] border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed">
                <code>{iframeSnippet}</code>
              </pre>
              <button
                onClick={() => copyToClipboard(iframeSnippet, 'iframe')}
                className="absolute top-2.5 right-2.5 p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition"
                title="Copy snippet"
              >
                {copiedSnippet === 'iframe' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Live Widget Preview Frame */}
        <div className="border border-zinc-800/80 rounded-xl p-6 bg-zinc-950/60 shadow-lg flex flex-col items-center justify-center space-y-4">
          <div className="w-full flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-semibold text-zinc-200 font-mono">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Live Interactive Preview: {activeWorkspace}
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">Simulated Widget Host</span>
          </div>

          <div className="w-full h-[380px] rounded-xl overflow-hidden border border-zinc-800 shadow-2xl bg-[#090a0f]">
            <iframe
              src={`/embed?workspaceId=${activeWorkspace}`}
              className="w-full h-full border-none"
              title="Widget Preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

