import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';

export function IntegrationPreviewSection() {
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  const snippets: Record<string, { title: string; code: string; language: string }> = {
    html: {
      title: 'HTML / Vanilla JS',
      language: 'html',
      code: `<!-- Add right before closing </body> -->
<script 
  src="https://rag-vfs-bot.kiroween.dev/widget.js" 
  data-workspace-id="acme-saas"
  data-accent-color="#18181b">
</script>`,
    },
    nextjs: {
      title: 'Next.js (App Router)',
      language: 'tsx',
      code: `import Script from 'next/script';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="https://rag-vfs-bot.kiroween.dev/widget.js"
          data-workspace-id="acme-saas"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}`,
    },
    react: {
      title: 'TanStack Start / React',
      language: 'tsx',
      code: `import { useEffect } from 'react';

export function ChatWidget() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://rag-vfs-bot.kiroween.dev/widget.js';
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
  };

  const copyCode = (key: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedTab(key);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  return (
    <section className="space-y-6 py-10 border-t border-border">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
          Works in any stack
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Drop the widget into your application using standard web standards.
        </p>
      </div>

      <div className="rounded-lg bg-muted/30 p-4 space-y-3">
        <Tabs defaultValue="html" className="w-full">
          <div className="flex items-center justify-between pb-2">
            <TabsList className="bg-transparent p-0 gap-1 h-8">
              <TabsTrigger
                value="html"
                className="text-xs font-mono h-7 px-3 data-[state=active]:bg-background data-[state=active]:shadow-none"
              >
                HTML / Script
              </TabsTrigger>
              <TabsTrigger
                value="nextjs"
                className="text-xs font-mono h-7 px-3 data-[state=active]:bg-background data-[state=active]:shadow-none"
              >
                Next.js
              </TabsTrigger>
              <TabsTrigger
                value="react"
                className="text-xs font-mono h-7 px-3 data-[state=active]:bg-background data-[state=active]:shadow-none"
              >
                React / TanStack
              </TabsTrigger>
            </TabsList>
          </div>

          {Object.entries(snippets).map(([key, item]) => (
            <TabsContent key={key} value={key} className="mt-0 relative">
              <pre className="p-4 rounded-md bg-zinc-950 text-zinc-200 dark:bg-black font-mono text-xs overflow-x-auto leading-relaxed">
                <code>{item.code}</code>
              </pre>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyCode(key, item.code)}
                className="absolute top-3 right-3 h-7 px-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800"
              >
                {copiedTab === key ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </Button>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

