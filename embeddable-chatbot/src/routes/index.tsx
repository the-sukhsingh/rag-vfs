import { createFileRoute } from '@tanstack/react-router';
import { LandingNavbar } from '@/components/landing/landing-navbar';
import { HeroSection } from '@/components/landing/hero';
import { KodorCardsSection } from '@/components/landing/kodor-cards';
import { HowItWorksSection } from '@/components/landing/how-it-works';
import { BenchmarksSection } from '@/components/landing/benchmarks-section';
import { LiveSimulatorSection } from '@/components/landing/live-simulator';
import { IntegrationPreviewSection } from '@/components/landing/integration-preview';
import { LandingFooter } from '@/components/landing/landing-footer';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 selection:bg-neutral-900 selection:text-white font-sans antialiased">
      {/* Top Floating / Minimalist Navbar */}
      <LandingNavbar />

      {/* Main Landing Sections */}
      <main className="space-y-4">
        {/* 1. Hero Canvas Card (LinkLetter + Opnest Inspired) */}
        <HeroSection />

        {/* 2. 4-Card Editorial Feature Grid (KODOR Inspired) */}
        <KodorCardsSection />

        {/* 3. Three-Step Workflow Pipeline */}
        <HowItWorksSection />

        {/* 4. Rigorous Benchmarks Comparison Table */}
        <BenchmarksSection />

        {/* 5. Live Interactive Chatbot Simulator */}
        <LiveSimulatorSection />

        {/* 6. Multi-Framework Integration Code Tabs */}
        <IntegrationPreviewSection />
      </main>

      {/* 7. Grand Multi-Column Footer with Giant Opnest-style Watermark */}
      <LandingFooter />
    </div>
  );
}
