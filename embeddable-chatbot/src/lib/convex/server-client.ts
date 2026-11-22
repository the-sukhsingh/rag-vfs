import { ConvexHttpClient } from 'convex/browser';
import { ConvexError } from 'convex/values';
import { Agent, fetch as undiciFetch } from 'undici';

/**
 * Keeps the TLS connection to Convex open between requests. Node's default fetch closes an
 * idle connection after about 4 seconds, and reopening it costs a new handshake (measured
 * +300 to +500 ms per question after a short pause). With a long keep-alive the next
 * question reuses the open connection.
 */
const convexAgent = new Agent({ keepAliveTimeout: 5 * 60_000, keepAliveMaxTimeout: 10 * 60_000, connections: 16 });
const keepAliveFetch = ((input: any, init?: any) =>
  undiciFetch(input, { ...init, dispatcher: convexAgent })) as unknown as typeof globalThis.fetch;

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
  client = new ConvexHttpClient(url, { fetch: keepAliveFetch });
  // Open the connection now, so the first visitor doesn't pay for the handshake.
  keepAliveFetch(`${url.replace(/\/+$/, '')}/version`)
    .then((r) => r.text())
    .catch(() => {});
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
