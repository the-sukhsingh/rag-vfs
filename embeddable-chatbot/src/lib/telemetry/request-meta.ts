export type TrafficRegion = 'NA' | 'EU' | 'APAC' | 'OTH';
export type QueryChannel = 'web-embed' | 'api-request' | 'sdk-widget';

const NA = new Set(['US', 'CA', 'MX']);

const EU = new Set(
  (
    'AL AD AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM UA VA XK'
  ).split(' ')
);

const APAC = new Set(
  (
    'AU NZ FJ PG CN JP KR KP TW HK MO MN IN PK BD LK NP BT MV SG MY ID TH VN PH MM KH LA BN TL'
  ).split(' ')
);

/** Country headers set by common CDNs / hosting platforms. */
const COUNTRY_HEADERS = [
  'cf-ipcountry',
  'x-vercel-ip-country',
  'cloudfront-viewer-country',
  'x-appengine-country',
  'x-country-code',
];

export function regionFromCountry(country: string | null | undefined): TrafficRegion {
  const code = (country || '').trim().toUpperCase();
  if (NA.has(code)) return 'NA';
  if (EU.has(code)) return 'EU';
  if (APAC.has(code)) return 'APAC';
  return 'OTH';
}

/**
 * ISO 3166-1 alpha-2 country of the caller from the CDN header, or undefined when absent or
 * not a real country (Cloudflare sends XX for unknown and T1 for Tor).
 */
export function getRequestCountry(headers: Headers): string | undefined {
  for (const name of COUNTRY_HEADERS) {
    const code = (headers.get(name) || '').trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && code !== 'XX') return code;
  }
  return undefined;
}

/**
 * Region of the caller, derived from the CDN country header.
 * Requests without one (local dev, no CDN) are bucketed under 'OTH' (Rest of World / Unknown).
 */
export function getRequestRegion(headers: Headers): TrafficRegion {
  for (const name of COUNTRY_HEADERS) {
    const value = headers.get(name);
    if (value) return regionFromCountry(value);
  }
  return 'OTH';
}

/** Browser calls carry an Origin header (embedded widget); everything else is a direct API call. */
export function getRequestChannel(headers: Headers): QueryChannel {
  return headers.get('origin') ? 'web-embed' : 'api-request';
}
