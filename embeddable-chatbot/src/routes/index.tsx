import { createFileRoute } from '@tanstack/react-router';
import { OpnestNavbar } from '@/components/landing/opnest-navbar';
import { OpnestHero } from '@/components/landing/opnest-hero';
import { KodorFeatureSection } from '@/components/landing/kodor-feature-section';
import { OpnestFooter } from '@/components/landing/opnest-footer';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-[#f4f5f6] text-neutral-900 selection:bg-orange-500 selection:text-white font-sans antialiased flex flex-col justify-between">
      {/* 1. Opnest-style Minimal Navbar */}
      <OpnestNavbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full space-y-4">
        {/* 2. Opnest-style Hero Canvas with Orange Tactile Button & Tilted 3D AI Chatbot */}
        <OpnestHero />

        {/* 3. Kodor-style 4 Tall Vertical Editorial Feature Cards */}
        <KodorFeatureSection />
      </main>

      {/* 4. Opnest-style Multi-Column Footer with Giant Orange Watermark */}
      <OpnestFooter />
    </div>
  );
}
