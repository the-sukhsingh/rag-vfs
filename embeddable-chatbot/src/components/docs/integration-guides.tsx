import { CodeBlock } from '@/components/docs/code-block';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export function IntegrationGuidesSection() {
  const htmlSnippet = `<!-- 1. Place this script tag right before your closing </body> tag -->
<script 
  src="https://rag-vfs-bot.kiroween.dev/widget.js" 
  data-key="pk_live_YOUR_PUBLIC_KEY"
  data-accent-color="#18181b"
  data-position="bottom-right">
</script>`;

  const nextAppRouterSnippet = `// app/layout.tsx (Next.js 13/14/15 App Router)
import Script from 'next/script';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}

        {/* Load RAG-VFS Chatbot Widget asynchronously */}
        <Script
          src="https://rag-vfs-bot.kiroween.dev/widget.js"
          data-key={process.env.NEXT_PUBLIC_DOCKET_KEY}
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}`;

  const tanstackSnippet = `// src/components/ChatWidget.tsx (TanStack Start / React Vite)
import { useEffect } from 'react';

export function ChatWidget({ publicKey = 'pk_live_YOUR_PUBLIC_KEY' }: { publicKey?: string }) {
  useEffect(() => {
    // Check if widget script already exists
    if (document.getElementById('rag-vfs-script')) return;

    const script = document.createElement('script');
    script.id = 'rag-vfs-script';
    script.src = 'https://rag-vfs-bot.kiroween.dev/widget.js';
    script.setAttribute('data-key', publicKey);
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Optional cleanup on unmount
      window.DocketWidget?.destroy();
      script.remove();
    };
  }, [publicKey]);

  return null;
}`;

  const curlSnippet = `# Server-to-server query with your Secret Key
curl -X POST "https://rag-vfs-bot.kiroween.dev/api/chat" \\
  -H "Authorization: Bearer sk_live_demo_acme-saas" \\
  -H "Content-Type: application/json" \\
  -d '{
    "workspaceId": "acme-saas",
    "message": "What are your enterprise SLA guarantees?"
  }'`;

  const nodeSnippet = `// Node.js / Express / Backend API route
const response = await fetch('https://rag-vfs-bot.kiroween.dev/api/chat', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk_live_demo_acme-saas',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    workspaceId: 'acme-saas',
    message: 'What is your refund policy?',
  }),
});

const data = await response.json();
console.log(data.reply);       // Verified answer
console.log(data.citations);   // [{ file: 'refund.md', startLine: 1, endLine: 5, verified: true }]
console.log(data.latencyMs);   // Sub-110ms verification`;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">
          Integration Options
        </h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Choose the integration path that fits your project. Client widgets run in isolated sandboxes with zero CSS conflicts.
        </p>
      </div>

      <Tabs defaultValue="html" className="w-full">
        <TabsList className="bg-muted/40 p-1 h-9 gap-1">
          <TabsTrigger value="html" className="text-xs font-mono h-7 px-3">
            HTML / Script
          </TabsTrigger>
          <TabsTrigger value="nextjs" className="text-xs font-mono h-7 px-3">
            Next.js
          </TabsTrigger>
          <TabsTrigger value="tanstack" className="text-xs font-mono h-7 px-3">
            TanStack / Vite
          </TabsTrigger>
          <TabsTrigger value="api" className="text-xs font-mono h-7 px-3">
            REST API
          </TabsTrigger>
        </TabsList>

        {/* HTML Tab */}
        <TabsContent value="html" className="space-y-4 pt-3">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-foreground">1. HTML & Static Websites</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Compatible with plain HTML, Webflow, Shopify, WordPress, Hugo, Astro, and Squarespace. Simply insert the script before the closing <code className="text-foreground font-mono">&lt;/body&gt;</code> tag.
            </p>
          </div>
          <CodeBlock code={htmlSnippet} language="html" fileName="index.html" />

          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-semibold text-foreground">Configuration Attributes</h4>
            <div className="rounded-lg bg-muted/20 border border-border p-3 text-xs space-y-2">
              <div className="flex items-start gap-2">
                <code className="font-mono text-[11px] text-foreground shrink-0">data-workspace-id</code>
                <span className="text-muted-foreground">The slug identifier of your bot group (required).</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="font-mono text-[11px] text-foreground shrink-0">data-accent-color</code>
                <span className="text-muted-foreground">Hex color for the floating launcher button and bot headers (default: #18181b).</span>
              </div>
              <div className="flex items-start gap-2">
                <code className="font-mono text-[11px] text-foreground shrink-0">data-position</code>
                <span className="text-muted-foreground">Widget placement on screen: <code className="font-mono">bottom-right</code> or <code className="font-mono">bottom-left</code>.</span>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Next.js Tab */}
        <TabsContent value="nextjs" className="space-y-4 pt-3">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-foreground">2. Next.js Integration</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Use Next.js built-in <code className="text-foreground font-mono">next/script</code> component with <code className="text-foreground font-mono">strategy="lazyOnload"</code> to ensure zero performance impact on initial page load.
            </p>
          </div>
          <CodeBlock code={nextAppRouterSnippet} language="tsx" fileName="app/layout.tsx" />
        </TabsContent>

        {/* TanStack / Vite Tab */}
        <TabsContent value="tanstack" className="space-y-4 pt-3">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-foreground">3. TanStack Start & React Vite</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Create a lightweight wrapper component that appends the script once and cleans up when the page unmounts.
            </p>
          </div>
          <CodeBlock code={tanstackSnippet} language="tsx" fileName="src/components/ChatWidget.tsx" />
        </TabsContent>

        {/* REST API Tab */}
        <TabsContent value="api" className="space-y-4 pt-3">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-foreground">4. Server-to-Server REST API</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Query the verification engine programmatically from your backend services using your private Secret Key (<code className="text-foreground font-mono">sk_live_...</code>).
            </p>
          </div>
          <CodeBlock code={curlSnippet} language="bash" fileName="Terminal cURL" />
          <CodeBlock code={nodeSnippet} language="javascript" fileName="server.js" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

