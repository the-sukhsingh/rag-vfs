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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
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
      <Card className="border-border bg-card/60 backdrop-blur-md p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="indigo" className="gap-1.5 font-mono text-xs">
                <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                Application 2 • Skeleton Crew Kiroween 2026
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Embeddable Managed Chatbot Platform
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Provides startups and enterprises with zero-hallucination customer support bots. Knowledge is mounted in isolated in-memory VFS workspaces, allowing real-time <code className="text-foreground font-mono text-xs">ls</code>, <code className="text-foreground font-mono text-xs">grep</code>, and <code className="text-foreground font-mono text-xs">cat</code> verification for every visitor response.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/documents">
              <Button variant="outline" size="sm" className="gap-2 font-mono text-xs">
                <Layers className="w-4 h-4 text-emerald-500" />
                Live VFS Inspector
              </Button>
            </Link>
            <Link href={`/embed?workspaceId=${activeWorkspace}`} target="_blank">
              <Button size="sm" className="gap-2 font-mono text-xs">
                <ExternalLink className="w-4 h-4" />
                Launch Widget
              </Button>
            </Link>
          </div>
        </div>

        {/* Tenant Selector & Metrics */}
        <div className="mt-8 pt-6 border-t border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-muted-foreground uppercase">Active Workspace:</span>
              <Button
                variant={activeWorkspace === 'acme-saas' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveWorkspace('acme-saas')}
                className="h-7 text-xs font-mono"
              >
                Acme Cloud SaaS
              </Button>
              <Button
                variant={activeWorkspace === 'cryptodex' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveWorkspace('cryptodex')}
                className="h-7 text-xs font-mono"
              >
                CryptoDex Exchange
              </Button>
            </div>

            <div className="text-xs text-muted-foreground font-mono">
              Tenant ID: <span className="text-foreground font-bold">{activeWorkspace}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div className="bg-muted/40 p-3.5 rounded-lg border border-border">
              <div className="text-[11px] text-muted-foreground uppercase">Queries Answered</div>
              <div className="text-2xl font-bold text-foreground mt-1">{currentWs.totalQueries}</div>
            </div>
            <div className="bg-muted/40 p-3.5 rounded-lg border border-border">
              <div className="text-[11px] text-muted-foreground uppercase">Citation Proofs</div>
              <div className="text-2xl font-bold text-emerald-500 mt-1">{currentWs.verificationRate}% Verified</div>
            </div>
            <div className="bg-muted/40 p-3.5 rounded-lg border border-border">
              <div className="text-[11px] text-muted-foreground uppercase">Mounted Docs</div>
              <div className="text-2xl font-bold text-indigo-500 mt-1">{currentWs.documentCount} Files</div>
            </div>
            <div className="bg-muted/40 p-3.5 rounded-lg border border-border">
              <div className="text-[11px] text-muted-foreground uppercase">Avg Response Time</div>
              <div className="text-2xl font-bold text-amber-500 mt-1">&lt; 110ms</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Embed Code Snippet Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-semibold text-foreground">1-Line Embed Script</h2>
            </div>
            <Badge variant="secondary" className="font-mono text-xs">Vanilla JS Script</Badge>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            Copy and paste this script tag right before the closing <code className="text-foreground font-mono">&lt;/body&gt;</code> tag on any website, Webflow, Shopify, or WordPress store:
          </p>

          <div className="relative">
            <pre className="p-3.5 rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black dark:text-zinc-200 border border-border text-[11px] font-mono overflow-x-auto leading-relaxed">
              <code>{scriptSnippet}</code>
            </pre>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => copyToClipboard(scriptSnippet, 'script')}
              className="absolute top-2 right-2 h-7 px-2 text-xs"
              title="Copy snippet"
            >
              {copiedSnippet === 'script' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </Button>
          </div>

          <div className="pt-2 border-t border-border">
            <div className="text-xs font-semibold text-foreground mb-2">Or Direct Responsive Iframe:</div>
            <div className="relative">
              <pre className="p-3.5 rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black dark:text-zinc-200 border border-border text-[11px] font-mono overflow-x-auto leading-relaxed">
                <code>{iframeSnippet}</code>
              </pre>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => copyToClipboard(iframeSnippet, 'iframe')}
                className="absolute top-2 right-2 h-7 px-2 text-xs"
                title="Copy snippet"
              >
                {copiedSnippet === 'iframe' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
          </div>
        </Card>

        {/* Live Widget Preview Frame */}
        <Card className="border-border shadow-sm p-6 flex flex-col items-center justify-center space-y-4">
          <div className="w-full flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-semibold text-foreground font-mono">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Live Interactive Preview: {activeWorkspace}
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">Simulated Widget Host</span>
          </div>

          <div className="w-full h-[380px] rounded-xl overflow-hidden border border-border shadow-inner bg-background">
            <iframe
              src={`/embed?workspaceId=${activeWorkspace}`}
              className="w-full h-full border-none"
              title="Widget Preview"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

