export interface DocHeading {
  id: string;
  title: string;
}

export interface DocPageMeta {
  id: string;
  title: string;
}

export interface DocGroup {
  label: string;
  pages: DocPageMeta[];
}

/** Sidebar order. The page list below is the single source for prev/next as well. */
export const DOC_NAV: DocGroup[] = [
  {
    label: 'Get started',
    pages: [
      { id: 'introduction', title: 'Introduction' },
      { id: 'quickstart', title: 'Quickstart' },
    ],
  },
  {
    label: 'Reference',
    pages: [
      { id: 'sdk', title: 'SDK' },
      { id: 'widget', title: 'Widget' },
      { id: 'rest-api', title: 'REST API' },
    ],
  },
  {
    label: 'Concepts',
    pages: [
      { id: 'api-keys', title: 'API keys' },
      { id: 'verification', title: 'Verified answers' },
    ],
  },
  {
    label: 'Legal',
    pages: [
      { id: 'privacy', title: 'Privacy Policy' },
      { id: 'terms', title: 'Terms of Service' },
      { id: 'cookies', title: 'Cookie Policy' },
    ],
  },
];

export const DOC_PAGES: DocPageMeta[] = DOC_NAV.flatMap((g) => g.pages);

export type QuickstartTab = 'widget' | 'sdk' | 'api';

/** The open page lives in the URL (/docs?page=widget) so the server renders it and a refresh keeps it. */
export interface DocSearch {
  page?: string;
  tab?: QuickstartTab;
}

/** Search params for a page. The Introduction is the default, so it has none. */
export function docSearch(pageId: string, tab?: QuickstartTab): DocSearch {
  if (pageId === 'introduction') return {};
  // The widget is the Quickstart's default tab, so only the other two need to be in the URL.
  return pageId === 'quickstart' && (tab === 'api' || tab === 'sdk') ? { page: pageId, tab } : { page: pageId };
}

export function parseDocSearch(search: Record<string, unknown>): DocSearch {
  const known = typeof search.page === 'string' && DOC_PAGES.some((p) => p.id === search.page);
  if (!known || search.page === 'introduction') return {};
  const tab = search.tab === 'api' || search.tab === 'sdk' ? search.tab : undefined;
  return docSearch(search.page as string, tab);
}

/** Older links (#widget-embed, #api-query, ...) land on the page that replaced them. */
const ALIASES: Record<string, string> = {
  overview: 'introduction',
  'getting-started': 'introduction',
  'widget-embed': 'widget',
  nextjs: 'widget',
  'react-vite': 'widget',
  'api-reference': 'rest-api',
  'api-overview': 'rest-api',
  'api-query': 'rest-api',
  'security-cors': 'api-keys',
  security: 'api-keys',
  'caliper-auditing': 'verification',
  deterministic: 'verification',
};

/** Where an old `#hash` link should go, or null when the hash isn't one of ours. */
export function legacyHashTarget(hash: string): DocSearch | null {
  const raw = hash.replace(/^#/, '');
  if (!raw) return null;
  if (raw === 'quickstart-api') return docSearch('quickstart', 'api');
  if (raw === 'quickstart-sdk') return docSearch('quickstart', 'sdk');
  const id = ALIASES[raw] ?? raw;
  return DOC_PAGES.some((p) => p.id === id) ? docSearch(id) : null;
}