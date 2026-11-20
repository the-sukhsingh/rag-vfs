/** What a refused request tells the caller. Shared by the edge guard and the Convex limits. */

export type RefusalScope = 'ip' | 'ip_key' | 'key' | 'daily' | 'auth' | 'session' | 'user';

export interface Refusal {
  retryAfterMs: number;
  scope: RefusalScope;
  /** Requests allowed per window, when one number describes the limit. */
  limit?: number;
  windowMs?: number;
}

/** Thrown out of the query pipeline when Convex refuses a request. */
export class RateLimitError extends Error {
  constructor(readonly refusal: Refusal) {
    super('Rate limit exceeded');
    this.name = 'RateLimitError';
  }
}

/** Response headers a browser script may read (CORS hides everything else). */
export const RATE_LIMIT_EXPOSED_HEADERS = 'Retry-After, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, RateLimit-Policy';

const MESSAGES: Record<RefusalScope, string> = {
  ip: 'Too many requests from your network.',
  ip_key: 'Too many requests from your network.',
  key: 'This key is receiving too many requests.',
  daily: 'The daily request limit for this key has been reached.',
  auth: 'Too many invalid key attempts.',
  session: 'You are sending messages too quickly.',
  user: 'The daily message limit for this account has been reached.',
};

/**
 * 429 with the standard signals clients and SDKs look for: Retry-After, and the IETF
 * RateLimit-* headers (limit, remaining and the seconds until the window resets).
 */
export function rateLimitedResponse(refusal: Refusal, cors: Record<string, string> = {}): Response {
  const retryAfter = Math.max(1, Math.ceil(refusal.retryAfterMs / 1000));
  const headers: Record<string, string> = {
    ...cors,
    'Retry-After': String(retryAfter),
    'RateLimit-Remaining': '0',
    'RateLimit-Reset': String(retryAfter),
    'Cache-Control': 'no-store',
  };
  if (refusal.limit) {
    headers['RateLimit-Limit'] = String(refusal.limit);
    if (refusal.windowMs) headers['RateLimit-Policy'] = `${refusal.limit};w=${Math.round(refusal.windowMs / 1000)}`;
  }
  return Response.json(
    {
      success: false,
      error: `${MESSAGES[refusal.scope]} Please try again in ${retryAfter} second${retryAfter === 1 ? '' : 's'}.`,
      code: 'RATE_LIMITED',
      scope: refusal.scope,
      retryAfterSeconds: retryAfter,
    },
    { status: 429, headers }
  );
}
