import { ConvexHttpClient } from 'convex/browser';
import { ConvexError } from 'convex/values';
import { Agent, request as undiciRequest } from 'undici';

/**
 * Keeps the TLS connection to Convex open between requests. Node's default closes an idle
 * connection after about 4 seconds, and reopening it costs a TCP and TLS handshake (roughly
 * +0.5 to 1 s per question on a slow link).
 */
const convexAgent = new Agent({ keepAliveTimeout: 5 * 60_000, keepAliveMaxTimeout: 10 * 60_000, connections: 16 });

/**
 * A `fetch` for ConvexHttpClient built on undici's low-level `request`, with the connection pool
 * above. Do not swap it back for `fetch`: reading a `fetch` response body inside the dev
 * server's runtime delayed every Convex call by about a second (measured: 1.6 to 2.9 s per
 * question with `fetch`, 0.65 to 1.1 s with `request`, same calls). Responses are small JSON,
 * so the body is read in full and handed back as a standard Response.
 */
const convexFetch = (async (input: any, init?: any): Promise<Response> => {
  const headers: Record<string, string> = { 'accept-encoding': 'identity' };
  new Headers(init?.headers).forEach((value, key) => {
    headers[key] = value;
  });
  const res = await undiciRequest(String(input), {
    method: init?.method ?? 'GET',
    headers,
    body: init?.body,
    signal: init?.signal,
    dispatcher: convexAgent,
  });
  const body = await res.body.arrayBuffer();
  const responseHeaders = new Headers();
  for (const [key, value] of Object.entries(res.headers)) {
    if (value === undefined) continue;
    responseHeaders.set(key, Array.isArray(value) ? value.join(', ') : String(value));
  }
  return new Response(body, { status: res.statusCode, headers: responseHeaders });
}) as unknown as typeof globalThis.fetch;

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
  client = new ConvexHttpClient(url, { fetch: convexFetch });
  // Open the connection now, so the first visitor doesn't pay for the handshake.
  convexFetch(`${url.replace(/\/+$/, '')}/version`).catch(() => {});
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
