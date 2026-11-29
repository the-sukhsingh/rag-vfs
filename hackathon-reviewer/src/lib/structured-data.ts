/** Schema.org graph for the home page. Only facts that the site itself states. */

import { FAQ_ITEMS } from '@/components/landing/faq-data';
import { CONTACT_EMAIL, FEATURES, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL, TOP_UP_PACK, publicPlans, url } from './site';

export function homeStructuredData() {
  const orgId = `${SITE_URL}/#organization`;
  const appId = `${SITE_URL}/#application`;
  const siteId = `${SITE_URL}/#website`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_TAGLINE,
        contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: CONTACT_EMAIL }],
      },
      {
        '@type': 'WebSite',
        '@id': siteId,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        publisher: { '@id': orgId },
        inLanguage: 'en',
      },
      {
        '@type': 'WebApplication',
        '@id': appId,
        name: SITE_NAME,
        url: SITE_URL,
        description: `${SITE_TAGLINE} ${SITE_DESCRIPTION}`,
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Hackathon judging',
        operatingSystem: 'Any (runs in a web browser)',
        browserRequirements: 'Requires a modern web browser',
        audience: { '@type': 'Audience', audienceType: 'Hackathon organizers and participants' },
        featureList: FEATURES.map((f) => `${f.name}: ${f.description}`),
        publisher: { '@id': orgId },
        creator: { '@id': orgId },
        offers: publicPlans().map((p) => ({
          '@type': 'Offer',
          name: `${p.name} pass`,
          description: `${p.description} ${p.billing}.`,
          price: p.priceUsd,
          priceCurrency: 'USD',
          url: url('/pricing'),
          seller: { '@id': orgId },
        })),
        // The top-up pack is a separate purchase on top of a pass
        potentialAction: { '@type': 'RegisterAction', name: 'Run a hackathon', target: url('/login?mode=signup&role=organizer') },
        additionalProperty: [
          { '@type': 'PropertyValue', name: 'Top-up pack', value: `${TOP_UP_PACK.submissions} reviewed projects for $${TOP_UP_PACK.priceUsd}` },
          { '@type': 'PropertyValue', name: 'Participant cost', value: 'Free' },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: FAQ_ITEMS.map((q) => ({
          '@type': 'Question',
          name: q.question,
          acceptedAnswer: { '@type': 'Answer', text: q.answer },
        })),
      },
    ],
  };
}
