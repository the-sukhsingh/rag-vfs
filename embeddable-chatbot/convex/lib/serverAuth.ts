import { ConvexError } from 'convex/values';
import { env } from '../_generated/server';

/**
 * Data functions are public Convex functions (the app server calls them over
 * HTTP), so each one requires the shared APP_SERVER_SECRET. Without it, anyone
 * holding the deployment URL could read or write any tenant's data.
 *
 * The app server authenticates the end user (session token) and passes the
 * resulting userId; functions then enforce ownership against that userId.
 */
export function assertServer(secret: string): void {
  const expected = env.APP_SERVER_SECRET;
  if (!expected) {
    throw new ConvexError('APP_SERVER_SECRET is not configured on this deployment.');
  }
  if (!timingSafeEqual(secret, expected)) {
    throw new ConvexError('Unauthorized');
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
