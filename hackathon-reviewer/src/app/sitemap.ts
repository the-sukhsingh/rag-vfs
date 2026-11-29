import type { MetadataRoute } from 'next';
import { getAllHackathons } from '@/lib/hackathons';
import { PUBLIC_PAGES, url } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** The public pages, plus each hackathon's own page. Project and account pages are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = PUBLIC_PAGES.map((p) => ({ url: url(p.path) }));
  try {
    const hackathons = await getAllHackathons();
    for (const h of hackathons.filter((x) => !x.id.startsWith('demo-'))) pages.push({ url: url(`/hackathons/${h.id}`) });
  } catch {
    // No database reachable: the fixed pages are still correct
  }
  return pages;
}
