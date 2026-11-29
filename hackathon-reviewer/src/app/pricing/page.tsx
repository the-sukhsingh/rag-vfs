import type { Metadata } from 'next';
import { PricingPageClient } from '@/components/pricing/pricing-page-client';

export const metadata: Metadata = {
  title: 'Pricing — Quorum',
  description:
    'Flat per-hackathon pricing for autonomous AI code reviews, demo walkthroughs, fact-checking, and arena voting. Set up a hackathon for free and upgrade to start judging; Starter passes start at $49.',
};

export default function PricingPage() {
  return <PricingPageClient />;
}
