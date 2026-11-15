import { ConvexHttpClient } from 'convex/browser';
import { ConvexError } from 'convex/values';

/**
 * Convex client for app-server code (API routes). Reads the deployment URL
 * written to .env.local by `npx convex dev`.
 */
let client: ConvexHttpClient | null = null;

export function getConvexClient(): ConvexHttpClient {
  if (client) return client;
  const url =
    (import.meta as any).env?.VITE_CONVEX_URL ?? process.env.VITE_CONVEX_URL ?? process.env.CONVEX_URL;
  if (!url) {
    throw new Error('Convex is not configured: set VITE_CONVEX_URL (run `npx convex dev`).');
  }
  client = new ConvexHttpClient(url);
  return client;
}

/** Shared secret required by every Convex data function (APP_SERVER_SECRET on the deployment). */
export function serverSecret(): string {
  const secret = process.env.CONVEX_SERVER_SECRET;
  if (!secret) {
    throw new Error('CONVEX_SERVER_SECRET is not set. Add it to .env.local (see convex/lib/serverAuth.ts).');
  }
  return secret;
}

/** User-facing message from a Convex call, or null if it was not a ConvexError. */
export function convexErrorMessage(err: unknown): string | null {
  if (err instanceof ConvexError) {
    return typeof err.data === 'string' ? err.data : (err.data?.message ?? 'Request failed.');
  }
  return null;
}
