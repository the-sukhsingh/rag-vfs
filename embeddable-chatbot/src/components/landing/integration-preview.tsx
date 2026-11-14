import { useState } from 'react';
import { Check, Copy, Terminal, Code2 } from 'lucide-react';
import { toast } from 'sonner';

export function IntegrationPreviewSection() {
  const [activeTab, setActiveTab] = useState<'html' | 'nextjs' | 'react' | 'curl'>('html');
  const [copied, setCopied] = useState(false);

  const snippets: Record<
    'html' | 'nextjs' | 'react' | 'curl',
    { title: string; filename: string; code: string }
  > = {
    html: {
      title: 'HTML / Vanilla JS',
      filename: 'index.html',
      code: `<!-- Add right before closing </body> -->
<script 
  src="https://rag-vfs.internal/widget.js" 
  data-workspace-id="acme-saas"
  data-theme="light"
  data-position="bottom-right">
</script>`,
    },
    nextjs: {
      title: 'Next.js App Router',
      filename: 'app/layout.tsx',
      code: `import Script from 'next/script';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="https://rag-vfs.internal/widget.js"
          data-workspace-id="acme-saas"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}`,
    },
    react: {
      title: 'TanStack / React Component',
      filename: 'components/ChatWidget.tsx',
      code: `import { useEffect } from 'react';

export function ChatWidget() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://rag-vfs.internal/widget.js';
    script.setAttribute('data-workspace-id', 'acme-saas');
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.getElementById('rag-vfs-widget-root')?.remove();
    };
  }, []);

  return null;
}`,
    },
    curl: {
      title: 'cURL / REST API',
      filename: 'terminal',
      code: `curl -X POST https://api.ragvfs.internal/v1/query \\
  -H "Authorization: Bearer rvfs_live_98a72b4c" \\
  -H "Content-Type: application/json" \\
  -d '{
    "groupId": "grp-1",
    "query": "What is the annual plan cancellation policy?",
    "strictLineCitations": true
  }'`,
    },
  };

  const current = snippets[activeTab];

  const handleCopy = () => {
    navigator.clipboard.writeText(current.code);
    setCopied(true);
    toast.success('Copied integration snippet to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="integration" className="py-12 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-mono text-neutral-600">
            <span>Developer Integration</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-neutral-900">
            Works cleanly in any stack.
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl leading-relaxed">
            Drop the verified chatbot into your web application with standard web components or query the API directly from your backend services.
          </p>
        </div>

        <span className="font-mono text-xs text-neutral-400">Zero SDK overhead</span>
      </div>

      {/* Code Container Card */}
      <div className="rounded-3xl border border-neutral-200/80 bg-neutral-950 p-6 sm:p-8 text-neutral-200 shadow-lg space-y-4">
        {/* Tab Switcher Pills & Copy Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
          <div className="inline-flex items-center gap-1 rounded-full bg-neutral-900 p-1 border border-neutral-800 shrink-0">
            {(
              [
                { id: 'html', label: 'HTML / Script' },
                { id: 'nextjs', label: 'Next.js' },
                { id: 'react', label: 'React / TanStack' },
                { id: 'curl', label: 'cURL / REST' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`h-7 px-3 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === t.id
                    ? 'bg-neutral-800 text-white shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <span className="font-mono text-[11px] text-neutral-500">{current.filename}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="h-7 inline-flex items-center gap-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-3 text-xs font-medium transition-colors cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-neutral-400" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code View */}
        <pre className="text-xs font-mono text-neutral-300 leading-relaxed overflow-x-auto py-2">
          <code>{current.code}</code>
        </pre>
      </div>
    </section>
  );
}
