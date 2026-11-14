import { createFileRoute } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { DocsHeader } from '@/components/docs/docs-header';
import { DocsSidebar } from '@/components/docs/docs-sidebar';
import { DocsContentSections } from '@/components/docs/docs-content-sections';
import { DocsToc, TocHeading } from '@/components/docs/docs-toc';
import { DocsSearchModal } from '@/components/docs/docs-search-modal';
import { DOC_CATEGORIES } from '@/components/docs/docs-data';

export const Route = createFileRoute('/docs')({
  component: DocsPage,
});

// Dynamic headings based on active page
const DEFAULT_HEADINGS: Record<string, TocHeading[]> = {
  overview: [
    { id: 'overview', title: 'Overview & Architecture', level: 2 },
    { id: 'capabilities', title: 'Explore Capabilities', level: 2 },
    { id: 'snippets', title: 'Implementation Snippets', level: 2 },
    { id: 'whitelisting', title: 'Whitelisting Notice', level: 3 },
    { id: 'pipeline', title: 'Deterministic Pipeline', level: 2 },
    { id: 'api-reference', title: 'REST API Reference', level: 2 },
    { id: 'tester', title: 'Interactive API Explorer', level: 3 },
  ],
  quickstart: [
    { id: 'quickstart', title: 'Quickstart Guide', level: 2 },
    { id: 'capabilities', title: 'Key Options', level: 2 },
    { id: 'snippets', title: 'Widget Snippets', level: 2 },
    { id: 'pipeline', title: '4-Step Verification', level: 2 },
    { id: 'api-reference', title: 'REST Query Testing', level: 2 },
  ],
  'caliper-auditing': [
    { id: 'overview', title: 'Line-Level Caliper Auditing', level: 2 },
    { id: 'pipeline', title: 'Microsecond Search Engine', level: 2 },
    { id: 'snippets', title: 'POSIX Grep Examples', level: 2 },
    { id: 'tester', title: 'Live Line Verification', level: 3 },
  ],
  'posix-vfs': [
    { id: 'overview', title: 'Virtual Partition Mounts', level: 2 },
    { id: 'pipeline', title: 'In-Memory Pipeline', level: 2 },
    { id: 'whitelisting', title: 'SHA-256 Byte Sealing', level: 3 },
    { id: 'snippets', title: 'Implementation Snippets', level: 2 },
  ],
  'gemini-vectors': [
    { id: 'overview', title: 'Gemini 768d Embeddings', level: 2 },
    { id: 'pipeline', title: 'text-embedding-004 Indexing', level: 2 },
    { id: 'snippets', title: 'Vector Query Code', level: 2 },
    { id: 'tester', title: 'Live Query Assertion', level: 2 },
  ],
  'widget-embed': [
    { id: 'overview', title: 'Embeddable Script Tag', level: 2 },
    { id: 'snippets', title: 'HTML & Script Tag', level: 2 },
    { id: 'whitelisting', title: 'CORS Configuration', level: 3 },
    { id: 'pipeline', title: 'Widget Initialization', level: 2 },
  ],
  nextjs: [
    { id: 'overview', title: 'Next.js Integration', level: 2 },
    { id: 'snippets', title: 'App Router Code', level: 2 },
    { id: 'whitelisting', title: 'Domain Whitelist', level: 3 },
    { id: 'tester', title: 'Live Verification', level: 2 },
  ],
  'react-vite': [
    { id: 'overview', title: 'React & Vite Component', level: 2 },
    { id: 'snippets', title: 'useEffect Hook Pattern', level: 2 },
    { id: 'whitelisting', title: 'Client Key Security', level: 3 },
    { id: 'tester', title: 'Live Query Sandbox', level: 2 },
  ],
  'api-query': [
    { id: 'api-reference', title: 'POST /api/v1/query', level: 2 },
    { id: 'params', title: 'Request Body Schema', level: 3 },
    { id: 'tester', title: 'Interactive Tester', level: 3 },
    { id: 'snippets', title: 'cURL & Python Examples', level: 2 },
  ],
  'api-overview': [
    { id: 'api-reference', title: 'REST API Authentication', level: 2 },
    { id: 'whitelisting', title: 'CORS & Origin Validation', level: 3 },
    { id: 'params', title: 'Standard JSON Payload', level: 2 },
    { id: 'tester', title: 'Try Live Endpoint', level: 2 },
  ],
  'security-cors': [
    { id: 'whitelisting', title: 'Origin CORS Whitelisting', level: 2 },
    { id: 'params', title: 'Security Architecture', level: 2 },
    { id: 'pipeline', title: 'Request Rejection Rules', level: 3 },
    { id: 'snippets', title: 'Safe Integration Code', level: 2 },
  ],
};

function DocsPage() {
  const [activeDocId, setActiveDocId] = useState<string>('overview');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('overview');

  // Handle URL hash / search params on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (hash && DOC_CATEGORIES.flatMap((c) => c.items).some((i) => i.id === hash)) {
        setActiveDocId(hash);
      }
    }
  }, []);

  // Keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectDoc = (id: string) => {
    setActiveDocId(id);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.location.hash = id;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentHeadings =
    DEFAULT_HEADINGS[activeDocId] || DEFAULT_HEADINGS['overview'];

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 selection:bg-[#d95a2b] selection:text-white flex flex-col font-sans transition-colors">
      {/* 1. Supabase-Style Sticky Docs Header */}
      <DocsHeader
        onOpenSearch={() => setSearchOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        onSelectCategory={(categoryId) => {
          const firstItem = DOC_CATEGORIES.find((c) => c.id === categoryId)?.items[0];
          if (firstItem) handleSelectDoc(firstItem.id);
        }}
      />

      {/* 2. Mobile Drawer Navigation Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 w-72 max-w-[80vw] bg-white dark:bg-neutral-950 h-full p-4 overflow-y-auto border-r border-neutral-200 dark:border-neutral-800 shadow-2xl">
            <DocsSidebar
              activeDocId={activeDocId}
              onSelectDoc={handleSelectDoc}
              className="w-full border-r-0 py-0 pr-0"
            />
          </div>
        </div>
      )}

      {/* 3. Main 3-Column Supabase Documentation Layout */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 flex gap-8">
        {/* Left Column: Navigation Tree (Sticky) */}
        <DocsSidebar
          activeDocId={activeDocId}
          onSelectDoc={handleSelectDoc}
          className="hidden md:flex sticky top-14 h-[calc(100vh-3.5rem)]"
        />

        {/* Center Column: Main Content */}
        <main className="flex-1 max-w-4xl min-w-0 py-8 px-0 sm:px-4">
          <DocsContentSections
            activeDocId={activeDocId}
            onNavigateDoc={handleSelectDoc}
          />
        </main>

        {/* Right Column: On This Page Table of Contents (Sticky) */}
        <DocsToc
          headings={currentHeadings}
          activeHeadingId={activeHeadingId}
          onSelectHeading={(id) => {
            setActiveHeadingId(id);
            const el = document.getElementById(id);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="sticky top-14 h-[calc(100vh-3.5rem)]"
        />
      </div>

      {/* 4. Supabase-Style Quick Search Command Palette (⌘K) */}
      <DocsSearchModal
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onSelectDoc={handleSelectDoc}
      />
    </div>
  );
}
