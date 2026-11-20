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
];

export const DOC_PAGES: DocPageMeta[] = DOC_NAV.flatMap((g) => g.pages);

export type QuickstartTab = 'widget' | 'api';

/** The open page lives in the URL (/docs?page=widget) so the server renders it and a refresh keeps it. */
export interface DocSearch {
  page?: string;
  tab?: QuickstartTab;
}

/** Search params for a page. The Introduction is the default, so it has none. */
export function docSearch(pageId: string, tab?: QuickstartTab): DocSearch {
  if (pageId === 'introduction') return {};
  return pageId === 'quickstart' && tab === 'api' ? { page: pageId, tab } : { page: pageId };
}

export function parseDocSearch(search: Record<string, unknown>): DocSearch {
  const known = typeof search.page === 'string' && DOC_PAGES.some((p) => p.id === search.page);
  if (!known || search.page === 'introduction') return {};
  return docSearch(search.page as string, search.tab === 'api' ? 'api' : undefined);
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
  const id = ALIASES[raw] ?? raw;
  return DOC_PAGES.some((p) => p.id === id) ? docSearch(id) : null;
}