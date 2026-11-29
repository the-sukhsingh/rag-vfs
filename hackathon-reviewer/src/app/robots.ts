import type { MetadataRoute } from 'next';
import { PRIVATE_PATHS, SITE_URL } from '@/lib/site';

/**
 * Public marketing and product pages are open to every crawler. Accounts, the organizer
 * console, payment returns and the JSON API are not.
 *
 * The AI search and assistant agents are named so that their access is explicit. A named
 * group replaces the `*` group for that bot, so the private paths are repeated in each.
 */
const AI_AGENTS = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-User', 'PerplexityBot'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      ...AI_AGENTS.map((userAgent) => ({ userAgent, allow: '/', disallow: PRIVATE_PATHS })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
