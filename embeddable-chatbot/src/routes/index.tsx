import { createFileRoute } from '@tanstack/react-router';
import { LinkletterNavbar } from '@/components/landing/linkletter-navbar';
import { LinkletterHero } from '@/components/landing/linkletter-hero';
import { DocketWorkflowSection } from '@/components/landing/docket-workflow-section';
import { DocketFlowSection } from '@/components/landing/docket-flow-section';
import { KodorFeatureSection } from '@/components/landing/kodor-feature-section';
import { DocketFaqSection } from '@/components/landing/docket-faq-section';
import { OpnestFooter } from '@/components/landing/opnest-footer';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 selection:bg-[#d95a2b] selection:text-white font-sans antialiased flex flex-col justify-between">
      {/* 1. Docket Minimal Navbar */}
      <LinkletterNavbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full space-y-0">
        {/* 2. Hero Section (Editorial Serif + Terracotta Underline + 3D Tilted Chatbot Device) */}
        <LinkletterHero />

        {/* 3. Hairline Workflow Section (3-Step Isometric Line Figures) */}
        <DocketWorkflowSection />

        {/* 4. Flowchart: how a question travels from your docs to a verified answer */}
        <DocketFlowSection />

        {/* 5. Kodor 4-Card Feature Section */}
        <KodorFeatureSection />

        {/* 6. Docket Technical FAQ Section (Split Editorial Ledger) */}
        <DocketFaqSection />
      </main>

      {/* 7. Multi-Column Footer with Giant Watermark */}
      <OpnestFooter />
    </div>
  );
}

