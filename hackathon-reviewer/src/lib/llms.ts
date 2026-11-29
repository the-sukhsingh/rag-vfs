/**
 * The text of /llms.txt, written for an AI agent meeting Quorum for the first time.
 * Built from the same facts as the website (see site.ts and the plan table), so the
 * prices and limits here cannot disagree with the pricing page.
 */

import { FAQ_ITEMS } from '@/components/landing/faq-data';
import { CONTACT_EMAIL, FEATURES, HOW_IT_WORKS, PUBLIC_PAGES, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL, TOP_UP_PACK, publicPlans, url } from './site';

export function buildLlmsTxt(): string {
  const plans = publicPlans();
  const money = (n: number) => (n === 0 ? 'Free' : `$${n}`);
  const lines: string[] = [];
  const add = (...l: string[]) => lines.push(...l);

  add(`# ${SITE_NAME}`, '', `> ${SITE_TAGLINE}`, '', SITE_DESCRIPTION, '');
  add(`Official website: ${SITE_URL}`, `Contact: ${CONTACT_EMAIL}`, '');

  add('## What it is', '');
  add(
    `${SITE_NAME} is a web application for running hackathons where the judging is done by AI agents that check the work. Every hackathon is open innovation: teams build anything, with no shared problem statement. A team submits a GitHub repository, a public YouTube demo video and a short pitch (a link to the running product is optional). Agents then review the project and five AI judges score it.`,
    '',
  );

  add('## The problem it solves', '');
  add(
    'Open-innovation hackathons usually mean a week of judging, and teams rarely learn why they scored what they did. Quorum has agents read the code, watch the demo and check each claim against the code, so organizers get a ranked field without that week of judging and participants see exactly how they were judged.',
    '',
  );

  add('## Who it is for', '');
  add(
    '- **Organizers**: student clubs, meetups, universities, communities and sponsors who run hackathons. They create a hackathon, set the judges, add co-organizers by email, and run judging and then an arena or a shortlist.',
    '- **Participants**: people who build projects. They enter hackathons for free, submit once, and watch the review of their project.',
    '',
  );

  add('## Main features', '');
  for (const f of FEATURES) add(`- **${f.name}**: ${f.description}`);
  add('');

  add('## How it works', '');
  HOW_IT_WORKS.forEach((s, i) => add(`${i + 1}. **${s.name}**: ${s.description}`));
  add(
    '',
    'In practice: an organizer creates a hackathon and shares its page. Participants ask to join, an organizer approves them, and they submit a repository, a public YouTube demo and a pitch. Nothing is judged automatically when a team submits: the organizer runs judging when ready, per project or for everything waiting. The project page then shows each agent working, the claims that were checked, each judge\'s score and the reasons points were lost. Organizers finish with either the arena (a bracket decided by judge scores plus public votes) or a shortlist (a ranked top N exported for their own judges).',
    '',
  );

  add('## Pages', '');
  for (const p of PUBLIC_PAGES) add(`- [${p.name}](${url(p.path)}): ${p.description}`);
  add(`- [Sign in or create an account](${url('/login')}): accounts are either organizer or participant. Needed to run or enter a hackathon.`);
  add(`- [llms.txt](${url('/llms.txt')}): this file`, `- [Sitemap](${url('/sitemap.xml')})`, '');

  add('## Pricing', '');
  add('Participants never pay. Organizers buy one pass per hackathon (one-time, not a subscription). Prices are in US dollars.', '');
  for (const p of plans) {
    add(`- **${p.name}** (${money(p.priceUsd)}, ${p.billing}): ${p.description}`);
    for (const h of p.highlights) add(`  - ${h}`);
  }
  add('', `Top-up packs add ${TOP_UP_PACK.submissions} reviewed projects for $${TOP_UP_PACK.priceUsd}. Current prices: ${url('/pricing')}`, '');

  add('## Frequently asked questions', '');
  for (const q of FAQ_ITEMS) add(`**${q.question}**`, q.answer, '');

  add('## Support and contact', '');
  add(`- Email: ${CONTACT_EMAIL} (questions, bundled pricing for student clubs and multi-event series)`);
  add('- There is no separate documentation site. This file and the pages above describe the product.', '');

  add('## Notes for agents', '');
  add(
    '- The home page shows an illustrated sample review (a project called StellarCinema) to explain the flow. It is a demonstration, not a real submission.',
    '- Public pages (home, pricing, hackathon pages with their leaderboards) can be read without signing in. Account pages, the organizer console and the JSON API are private and not meant for crawling.',
    `- Hackathon pages list their projects and leaderboards at ${url('/hackathons')}. Scores can be hidden while a hackathon is running, depending on how its organizers set it up.`,
    '',
  );

  return lines.join('\n');
}
