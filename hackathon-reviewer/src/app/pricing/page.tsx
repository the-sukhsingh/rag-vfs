import type { Metadata } from 'next';
import { PricingPageClient } from '@/components/pricing/pricing-page-client';

export const metadata: Metadata = {
  title: 'Pricing — Quorum',
  description:
    'Flat per-hackathon pricing for autonomous AI code reviews, demo walkthroughs, fact-checking, and arena voting. Start free with 3 sandbox projects; Event passes start at $149.',
};

export default function PricingPage() {
  return <PricingPageClient />;
}
