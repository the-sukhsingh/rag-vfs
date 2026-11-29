import { DottedGuide } from "@/components/ui/dotted-guide";
import { JsonLd } from "@/components/seo/json-ld";
import { homeStructuredData } from "@/lib/structured-data";
import {
  HeroBackground,
  HeroSection,
  ProcessSection,
  RolesSection,
  ProofExplorerSection,
  PricingSection,
  FaqSection,
  CtaSection,
} from "@/components/landing";

function Divider() {
  return <DottedGuide orientation="horizontal" dotSize={2} gap={8} className="text-neutral-400 dark:text-border" />;
}

export default async function LandingPage() {
  return (
    <div className="relative flex flex-col min-h-screen font-sans selection:bg-[#1E66F5] selection:text-white w-full bg-white dark:bg-background overflow-x-hidden">
      <JsonLd data={homeStructuredData()} />
      <HeroBackground />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-8">
        <DottedGuide orientation="vertical" dotSize={2} gap={8} fade="top" className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border z-20" />
        <DottedGuide orientation="vertical" dotSize={2} gap={8} fade="top" className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border z-20" />

        <HeroSection />
        <Divider />
        <ProcessSection />
        <Divider />
        <RolesSection />
        <Divider />
        <ProofExplorerSection />
        <Divider />
        <PricingSection />
        <Divider />
        <FaqSection />
        <Divider />
        <CtaSection />
      </div>
    </div>
  );
}
