import { createFileRoute } from '@tanstack/react-router';
import { LinkletterNavbar } from '@/components/landing/linkletter-navbar';
import { LinkletterHero } from '@/components/landing/linkletter-hero';
import { KodorFeatureSection } from '@/components/landing/kodor-feature-section';
import { OpnestFooter } from '@/components/landing/opnest-footer';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 selection:bg-[#d95a2b] selection:text-white font-sans antialiased flex flex-col justify-between">
      {/* 1. LinkLetter Minimal Navbar */}
      <LinkletterNavbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full space-y-0">
        {/* 2. LinkLetter Hero Section (Editorial Serif + Terracotta Underline + Paper Envelope & Blobs) */}
        <LinkletterHero />

        {/* 3. Kodor 4-Card Feature Section */}
        <KodorFeatureSection />
      </main>

      {/* 4. Multi-Column Footer with Giant Watermark */}
      <OpnestFooter />
    </div>
  );
}
