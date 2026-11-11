import { createFileRoute } from '@tanstack/react-router';
import { IntegrationGuidesSection } from '@/components/docs/integration-guides';
import { SecurityGuideSection } from '@/components/docs/security-guide';

export const Route = createFileRoute('/docs')({
  component: DocsPage,
});

function DocsPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1.5 pb-4 border-b border-border">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Developer Documentation
        </h1>
        <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
          Learn how to embed and configure the zero-hallucination RAG-VFS support bot across modern web frameworks, static sites, and backend APIs.
        </p>
      </div>

      <IntegrationGuidesSection />
      <SecurityGuideSection />
    </div>
  );
}

