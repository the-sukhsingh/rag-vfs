import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { DocumentsSection } from '@/components/knowledge/documents-section';
import { GroupsSection } from '@/components/knowledge/groups-section';

export const Route = createFileRoute('/knowledge')({
  component: KnowledgePage,
});

function KnowledgePage() {
  const [activeTab, setActiveTab] = useState<'documents' | 'groups'>('documents');

  return (
    <div className="space-y-6">
      {/* Top Page Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Knowledge Studio
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage source documents and configure multi-tenant bot groups.
          </p>
        </div>

        {/* Top View Selector */}
        <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-md">
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition ${
              activeTab === 'documents'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Documents
          </button>
          <button
            onClick={() => setActiveTab('groups')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition ${
              activeTab === 'groups'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Bot Groups
          </button>
        </div>
      </div>

      {/* Main Tab Panels */}
      {activeTab === 'documents' ? <DocumentsSection /> : <GroupsSection />}
    </div>
  );
}

