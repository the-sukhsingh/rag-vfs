/**
 * Public facts about the product, in one place, for the structured data, /llms.txt,
 * /robots.txt and the sitemap. Every sentence here is taken from copy that is already
 * on the website or from the plan table in lib/open-innovation/plans.ts.
 */

import { PLANS, TOP_UP_PACK } from './open-innovation/plans';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://quorum.sukhjitsingh.tech').replace(/\/+$/, '');
export const SITE_NAME = 'Quorum';
export const SITE_TAGLINE = 'Hackathons judged by agents that read the code, watch the demo and check every claim.';
export const SITE_DESCRIPTION =
  'Agents read the code, watch the demo and check every claim, so organizers get a ranked field and participants see exactly how they were judged.';
export const CONTACT_EMAIL = 'judges@kiroween.dev';

export const url = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** The features the landing page describes, as short statements. */
export const FEATURES: { name: string; description: string }[] = [
  {
    name: 'Five AI judges',
    description: 'Product, engineering, investor, design and innovation judges score the same evidence, blind to each other. Organizers can change the criteria and weights.',
  },
  {
    name: 'Code is read, never run',
    description: 'The repository is shallow-cloned with git hooks and LFS turned off, read as text and never executed.',
  },
  {
    name: 'Demo video review',
    description: 'Gemini watches the public YouTube demo video and lists the screens shown and the claims made.',
  },
  {
    name: 'Claims checked against the code',
    description: 'Every claim in the demo is matched to lines in the code. If a cited line does not exist in the repository, the claim is downgraded, and judges give no credit for unsupported claims.',
  },
  {
    name: 'Live site check',
    description: 'If a team submits a link to its running product, the agents visit it once and the judges see what it shows.',
  },
  {
    name: 'Arena',
    description: 'Close projects face off in a bracket. Judge scores and public votes decide each match, 70/30 by default. Each signed-in person gets one vote per match, and nobody can vote in a match their own project is in.',
  },
  {
    name: 'Shortlist mode',
    description: 'Organizers who do not want an arena can use the AI scores to rank the field, pick a top N, and export it for their own judges.',
  },
  {
    name: 'Team organizing',
    description: 'Organizers create a hackathon, shape the judges, run judging when they are ready, and add co-organizers by email.',
  },
  {
    name: 'Transparent reviews',
    description: 'Participants watch each agent work on their review live and see exactly how they were judged.',
  },
];

export const HOW_IT_WORKS: { name: string; description: string }[] = [
  { name: 'Read', description: 'The repo is cloned and read, never run, while Gemini watches the demo.' },
  { name: 'Fact-check', description: 'Every claim in the demo is matched to lines that exist in the code.' },
  { name: 'Judge', description: 'Five AI judges score the same evidence, blind to each other.' },
  { name: 'Arena', description: 'Close projects face off, and judges plus public votes decide.' },
];

export interface PublicPlan {
  id: string;
  name: string;
  priceUsd: number;
  billing: string;
  description: string;
  highlights: string[];
}

export const publicPlans = (): PublicPlan[] =>
  Object.values(PLANS).map((p) => ({
    id: p.id,
    name: p.name,
    priceUsd: p.priceUsd,
    billing: p.billingLabel,
    description: p.description,
    highlights: p.features,
  }));

export { TOP_UP_PACK };

/** Pages that are public marketing or product pages. Everything else needs an account. */
export const PUBLIC_PAGES: { path: string; name: string; description: string }[] = [
  { path: '/', name: 'Home', description: 'What Quorum does and how a project gets judged.' },
  { path: '/pricing', name: 'Pricing', description: 'One flat pass per hackathon, from a free sandbox to the Scale pass, with top-up packs.' },
  { path: '/hackathons', name: 'Hackathons', description: 'Open hackathons and their public leaderboards.' },
];

/** Paths crawlers should stay out of: accounts, the organizer console, payment returns and the JSON API. */
export const PRIVATE_PATHS = ['/api/', '/login', '/me', '/organize', '/checkout'];
