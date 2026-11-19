import { RATE_LIMIT_EXPOSED_HEADERS } from '../ratelimit/respond';

/**
 * Helpers for resolving which website a widget request really comes from.
 *
 * The widget runs in an iframe served by this app, so the browser sends this
 * app's own origin. The loader script passes the embedding page's origin to the
 * iframe, which forwards it as `hostOrigin`. We only honor it when the request
 * itself came from this app, so it never overrides a real third-party Origin.
 */

export function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Origin, Accept',
    'Access-Control-Max-Age': '86400',
    // Without this a browser script cannot read Retry-After on a 429.
    'Access-Control-Expose-Headers': RATE_LIMIT_EXPOSED_HEADERS,
    Vary: 'Origin',
  };
}

/** Reduces an Origin or Referer value to `scheme://host[:port]`, or null if unparseable. */
export function toOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.origin : null;
  } catch {
    return null;
  }
}

/** Origin used for allow-list checks. */
export function resolveRequestOrigin(request: Request, hostOrigin?: unknown): string | null {
  const direct = toOrigin(request.headers.get('origin')) || toOrigin(request.headers.get('referer'));
  const own = toOrigin(request.url);
  const claimed = typeof hostOrigin === 'string' ? toOrigin(hostOrigin) : null;
  if (claimed && direct && own && direct === own) return claimed;
  return direct;
}

/** Extracts a credential from Authorization, X-API-Key or an explicit value. */
export function extractToken(request: Request, ...fallbacks: unknown[]): string | null {
  const bearer = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (bearer) return bearer;
  const header = request.headers.get('x-api-key')?.trim();
  if (header) return header;
  for (const f of fallbacks) {
    if (typeof f === 'string' && f.trim()) return f.trim();
  }
  return null;
}
