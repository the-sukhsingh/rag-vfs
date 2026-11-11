import { createFileRoute } from '@tanstack/react-router';
import { HeroSection } from '@/components/landing/hero';
import { HowItWorksSection } from '@/components/landing/how-it-works';
import { FeaturesSection } from '@/components/landing/features';
import { IntegrationPreviewSection } from '@/components/landing/integration-preview';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="space-y-4">
      <HeroSection />
      <HowItWorksSection />
      <FeaturesSection />
      <IntegrationPreviewSection />
    </div>
  );
}
