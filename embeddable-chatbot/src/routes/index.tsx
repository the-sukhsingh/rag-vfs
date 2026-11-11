import { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  Copy,
  Check,
  Code2,
  Sparkles,
  ExternalLink,
  Cpu,
  Layers,
  FileText,
  CreditCard,
  Plus,
  Terminal,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export const Route = createFileRoute('/')({
  component: DashboardPage,
});

interface GroupItem {
  id: string;
  name: string;
  slug: string;
  botName: string;
  tone: string;
  rules: string[];
  accentColor: string;
}

function DashboardPage() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>('acme-saas');
  const [balanceUSD, setBalanceUSD] = useState<number>(25.0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    // Fetch Groups
    fetch('/api/groups')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.groups) {
          setGroups(data.groups);
          if (data.groups.length > 0) {
            setActiveSlug(data.groups[0].slug);
          }
        }
      })
      .catch(() => {});

    // Fetch Credits
    fetch('/api/credits')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && typeof data.balanceUSD === 'number') {
          setBalanceUSD(data.balanceUSD);
        }
      })
      .catch(() => {});
  }, []);

  const activeGroup = groups.find((g) => g.slug === activeSlug) || {
    id: 'group_acme',
    name: 'Acme Cloud SaaS',
    slug: 'acme-saas',
    botName: 'Acme Verified Assistant',
    tone: 'friendly',
    rules: [
      'Always cite exact file names and line numbers.',
      'Never offer discounts beyond official tier pricing.',
    ],
    accentColor: '#10b981',
  };

  const scriptSnippet = `<script src="${typeof window !== 'undefined' ? window.location.origin : 'https://rag-vfs-bot.kiroween.dev'}/widget.js" data-workspace-id="${activeSlug}"></script>`;

  const iframeSnippet = `<iframe src="${typeof window !== 'undefined' ? window.location.origin : 'https://rag-vfs-bot.kiroween.dev'}/embed?workspaceId=${activeSlug}" width="380" height="580" style="border: 1px solid #27272a; border-radius: 16px;"></iframe>`;

  const curlSnippet = `curl -X POST "${typeof window !== 'undefined' ? window.location.origin : 'https://rag-vfs-bot.kiroween.dev'}/api/chat" \\
  -H "Authorization: Bearer sk_live_demo_${activeSlug}" \\
  -H "Content-Type: application/json" \\
  -d '{"message": "What are your pricing plans?"}'`;

  const copyToClipboard = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <Card className="border-border bg-card/60 backdrop-blur-md p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1.5 font-mono text-xs border-indigo-500/40 text-indigo-400">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                Application 2 • Skeleton Crew Kiroween 2026
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Embeddable Managed Chatbot Platform
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Equip websites, apps, and stores with zero-hallucination customer support bots. Documents are dynamically mounted into isolated in-memory VFS sandboxes on the spot, enforcing real-time <code className="text-foreground font-mono text-xs">ls</code>, <code className="text-foreground font-mono text-xs">grep</code>, and <code className="text-foreground font-mono text-xs">cat</code> line-verification for every visitor response.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/documents">
              <Button variant="outline" size="sm" className="gap-2 font-mono text-xs">
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                Knowledge Docs
              </Button>
            </Link>
            <Link to="/groups">
              <Button variant="outline" size="sm" className="gap-2 font-mono text-xs">
                <Plus className="w-3.5 h-3.5 text-indigo-400" />
                Manage Groups
              </Button>
            </Link>
            <a
              href={`/embed?workspaceId=${activeSlug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="sm" className="gap-2 font-mono text-xs">
                <ExternalLink className="w-3.5 h-3.5" />
                Launch Widget ↗
              </Button>
            </a>
          </div>
        </div>

        {/* Telemetry KPI Cards */}
        <div className="mt-8 pt-6 border-t border-border">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div className="bg-muted/40 p-4 rounded-xl border border-border">
              <div className="text-[11px] text-muted-foreground uppercase flex items-center justify-between">
                <span>Credit Balance</span>
                <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">
                ${balanceUSD.toFixed(2)}
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                <Link to="/billing" className="text-indigo-400 hover:underline">
                  Top up credits →
                </Link>
              </div>
            </div>

            <div className="bg-muted/40 p-4 rounded-xl border border-border">
              <div className="text-[11px] text-muted-foreground uppercase flex items-center justify-between">
                <span>Citation Proofs</span>
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-foreground mt-1">100%</div>
              <div className="text-[10px] text-emerald-500 mt-0.5 font-mono">
                Verified against VFS lines
              </div>
            </div>

            <div className="bg-muted/40 p-4 rounded-xl border border-border">
              <div className="text-[11px] text-muted-foreground uppercase flex items-center justify-between">
                <span>Active Groups</span>
                <Layers className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-foreground mt-1">
                {groups.length > 0 ? groups.length : 1} Bots
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Multi-tenant isolated
              </div>
            </div>

            <div className="bg-muted/40 p-4 rounded-xl border border-border">
              <div className="text-[11px] text-muted-foreground uppercase flex items-center justify-between">
                <span>Avg Latency</span>
                <Terminal className="w-3.5 h-3.5 text-rose-400" />
              </div>
              <div className="text-2xl font-bold text-foreground mt-1">&lt; 110ms</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Pre-warmed VFS cache
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Group Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-muted-foreground uppercase text-[11px]">Select Active Group:</span>
          {groups.length > 0 ? (
            groups.map((g) => (
              <Button
                key={g.id}
                variant={activeSlug === g.slug ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveSlug(g.slug)}
                className="h-8 text-xs font-mono"
              >
                {g.name}
              </Button>
            ))
          ) : (
            <Button
              variant="default"
              size="sm"
              className="h-8 text-xs font-mono"
            >
              Acme Cloud SaaS
            </Button>
          )}
        </div>

        <div className="text-xs text-muted-foreground font-mono flex items-center gap-2">
          <span>Persona:</span>
          <Badge variant="outline" className="font-mono text-[11px] text-emerald-400 border-emerald-500/40">
            {activeGroup.botName}
          </Badge>
          <span>Tone:</span>
          <Badge variant="secondary" className="font-mono text-[11px] capitalize">
            {activeGroup.tone}
          </Badge>
        </div>
      </div>

      {/* Embed Code Snippet Generator & Preview Frame */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Embed Snippets */}
        <Card className="border-border shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-semibold text-foreground">1-Line Embed Script</h2>
            </div>
            <Badge variant="secondary" className="font-mono text-[10px]">
              Vanilla JS
            </Badge>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            Copy and paste this script right before the closing <code className="text-foreground font-mono">&lt;/body&gt;</code> tag on any website, Shopify, or Webflow store:
          </p>

          <div className="relative">
            <pre className="p-3.5 rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black dark:text-zinc-200 border border-border text-[11px] font-mono overflow-x-auto leading-relaxed">
              <code>{scriptSnippet}</code>
            </pre>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => copyToClipboard(scriptSnippet, 'script', 'Embed Script')}
              className="absolute top-2 right-2 h-7 px-2 text-xs"
              title="Copy snippet"
            >
              {copiedKey === 'script' ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>

          {/* Iframe Option */}
          <div className="pt-2 border-t border-border">
            <div className="text-xs font-semibold text-foreground mb-1.5">Direct Responsive Iframe:</div>
            <div className="relative">
              <pre className="p-3 rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black dark:text-zinc-200 border border-border text-[11px] font-mono overflow-x-auto leading-relaxed">
                <code>{iframeSnippet}</code>
              </pre>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => copyToClipboard(iframeSnippet, 'iframe', 'Iframe Snippet')}
                className="absolute top-2 right-2 h-7 px-2 text-xs"
                title="Copy snippet"
              >
                {copiedKey === 'iframe' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
          </div>

          {/* REST API cURL */}
          <div className="pt-2 border-t border-border">
            <div className="text-xs font-semibold text-foreground mb-1.5">Backend REST API (cURL):</div>
            <div className="relative">
              <pre className="p-3 rounded-lg bg-zinc-950 text-zinc-200 dark:bg-black dark:text-zinc-200 border border-border text-[11px] font-mono overflow-x-auto leading-relaxed">
                <code>{curlSnippet}</code>
              </pre>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => copyToClipboard(curlSnippet, 'curl', 'cURL Snippet')}
                className="absolute top-2 right-2 h-7 px-2 text-xs"
                title="Copy snippet"
              >
                {copiedKey === 'curl' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Right Column: Live Simulated Preview */}
        <Card className="border-border shadow-sm p-6 flex flex-col items-center justify-center space-y-4">
          <div className="w-full flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-semibold text-foreground font-mono">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Live Interactive Preview: {activeGroup.name}
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">
              Simulated Host Page
            </span>
          </div>

          <div className="w-full h-[460px] rounded-xl overflow-hidden border border-border shadow-inner bg-background">
            <iframe
              src={`/embed?workspaceId=${activeSlug}`}
              className="w-full h-full border-none"
              title="Widget Preview"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
