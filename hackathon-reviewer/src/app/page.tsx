import { cookies } from 'next/headers';
import { getAllEvaluations } from "@/lib/db";
import { DottedGuide } from "@/components/ui/dotted-guide";
import {
  HeroBackground,
  HeroSection,
  ProcessSection,
  ProofExplorerSection,
  TestimonialsSection,
  StandingsSection,
  PricingSection,
  FaqSection,
  CtaSection,
} from "@/components/landing";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const cookieStore = await cookies();
  const hackathonId = cookieStore.get('selected_hackathon_id')?.value || 'kiroween-grand-final';
  const evaluations = await getAllEvaluations(hackathonId);
  const topEvaluations = evaluations.slice(0, 3);
  const totalSubmissions = evaluations.length;

  return (
    <div className="relative flex flex-col min-h-screen font-sans selection:bg-[#1E66F5] selection:text-white w-full bg-white dark:bg-background overflow-x-hidden">
      {/* 
        ========================================================================
        1. ATMOSPHERIC HERO BACKGROUND (Full-width root canvas)
        ========================================================================
      */}
      <HeroBackground />

      {/* 
        ========================================================================
        FRAMED CONTENT CONTAINER WITH CONFIGURABLE SVG DOTTED GUIDELINES
        Clean, vector-sharp round dots framing the max-w-7xl column from hero to footer
        ========================================================================
      */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-8">
        {/* Left Vertical Configurable SVG Dotted Guide */}
        <DottedGuide
          orientation="vertical"
          dotSize={2}
          gap={8}
          fade="top"
          className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
        />

        {/* Right Vertical Configurable SVG Dotted Guide */}
        <DottedGuide
          orientation="vertical"
          dotSize={2}
          gap={8}
          fade="top"
          className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20"
        />

        {/* 
          ======================================================================
          1. HERO SECTION & ENGINES STRIP (Framed by vertical dotted guides)
          ======================================================================
        */}
        <HeroSection />

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          3. PROCESS & MOMENTUM SECTION (Redesigned 2x2 UI Artifact Previews)
          ======================================================================
        */}
        <ProcessSection />

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          4. INTERACTIVE RUBRICS & AST PROOF EXPLORER
          ======================================================================
        */}
        <ProofExplorerSection />

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          5. TESTIMONIALS MASONRY GRID (With Signature Royal Blue Hero Card)
          ======================================================================
        */}
        <TestimonialsSection />

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          6. LIVE GRAND-FINAL STANDINGS
          ======================================================================
        */}
        {topEvaluations.length > 0 && (
          <>
            <StandingsSection
              topEvaluations={topEvaluations}
              totalSubmissions={totalSubmissions}
            />
            <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />
          </>
        )}

        {/* 
          ======================================================================
          7. PRICING TIERS (Community Free · Grand-Final Enterprise · Ecosystem)
          ======================================================================
        */}
        <PricingSection />

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          8. FREQUENTLY ASKED QUESTIONS
          ======================================================================
        */}
        <FaqSection />

        {/* Configurable SVG Dotted Path Divider */}
        <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />

        {/* 
          ======================================================================
          9. BOTTOM CALL TO ACTION
          ======================================================================
        */}
        <CtaSection />
      </div>
    </div>
  );
}
