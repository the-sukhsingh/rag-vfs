import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { processChatbotQuery } from '@/lib/engine/query-pipeline';
import { streamReply } from '@/lib/engine/sse';
import { verifyIdentityToken } from '@/lib/auth/identity-token';
import { getRequestCountry, getRequestRegion } from '@/lib/telemetry/request-meta';
import { corsHeaders, extractToken, resolveRequestOrigin, toOrigin } from '@/lib/auth/request-origin';
import { edgeGate, getClientContext, logRefusal, recordAuthFailure } from '@/lib/ratelimit/guard';
import { hashIp } from '@/lib/ratelimit/client-ip';
import { RateLimitError, rateLimitedResponse } from '@/lib/ratelimit/respond';

/**
 * Chat endpoint for @docket/sdk. Same pipeline as /api/chat (retrieval, guardrails, citation
 * verification, billing), plus:
 *
 *  - the reply is sent as server-sent events (see src/lib/engine/sse.ts);
 *  - `sessionId` (client generated) and a verified `identityToken` (host signed) feed the
 *    per-session and per-user rate limits;
 *  - messages over MAX_MESSAGE_CHARS are refused rather than silently cut.
 *
 * Errors before the stream starts use normal HTTP statuses with a JSON body
 * `{ success: false, error, code }`, so clients can branch on status and Retry-After.
 */

const MAX_MESSAGE_CHARS = 2_000;
const SESSION_ID = /^[A-Za-z0-9_-]{8,64}$/;

function fail(status: number, code: string, error: string, headers: Record<string, string>) {
  return Response.json({ success: false, code, error }, { status, headers });
}

export const Route = createFileRoute('/api/v1/chat')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) =>
        new Response(null, { status: 204, headers: corsHeaders(toOrigin(request.headers.get('origin'))) }),

      POST: async ({ request }) => {
        const browserOrigin = toOrigin(request.headers.get('origin'));
        const cors = { ...corsHeaders(browserOrigin), 'Cache-Control': 'no-store' };

        const client = await getClientContext(request);
        const gated = edgeGate(client, cors);
        if (gated) return gated;

        let subject = 'no-key';
        try {
          const body: unknown = await request.json().catch(() => null);
          if (!body || typeof body !== 'object') return fail(400, 'BAD_REQUEST', 'Expected a JSON body.', cors);
          const { message, apiKey, history, sessionId, identityToken, stream } = body as Record<string, unknown>;

          if (typeof message !== 'string' || !message.trim()) {
            return fail(400, 'BAD_REQUEST', '"message" must be a non-empty string.', cors);
          }
          if (message.length > MAX_MESSAGE_CHARS) {
            return fail(400, 'MESSAGE_TOO_LONG', `Messages are limited to ${MAX_MESSAGE_CHARS} characters.`, cors);
          }
          if (sessionId !== undefined && (typeof sessionId !== 'string' || !SESSION_ID.test(sessionId))) {
            return fail(400, 'BAD_REQUEST', '"sessionId" must be 8-64 characters of A-Z, a-z, 0-9, _ or -.', cors);
          }
          if (identityToken !== undefined && identityToken !== null && typeof identityToken !== 'string') {
            return fail(400, 'BAD_REQUEST', '"identityToken" must be a string.', cors);
          }

          const token = extractToken(request, apiKey);
          if (!token) {
            recordAuthFailure(client);
            return fail(401, 'UNAUTHORIZED', 'Missing API key.', cors);
          }
          // A secret key in a browser request means it has leaked into front-end code.
          if (browserOrigin && token.startsWith('sk_')) {
            return fail(401, 'SECRET_KEY_IN_BROWSER', 'Secret keys must not be used in the browser. Use a publishable (pk_) key.', cors);
          }

          const origin = resolveRequestOrigin(request);
          const validation = await knowledgeStore.validateApiKey(token, origin || undefined);
          if (!validation.valid || !validation.groupId) {
            recordAuthFailure(client);
            return fail(401, 'UNAUTHORIZED', validation.error || 'Invalid API key or origin.', cors);
          }
          subject = validation.keyId ?? `group:${validation.groupId}`;
          const keyType = validation.keyType ?? 'publishable';
          const salt = process.env.CONVEX_SERVER_SECRET || 'docket';

          let userHash: string | undefined;
          if (identityToken) {
            const identity = await verifyIdentityToken(
              identityToken,
              await knowledgeStore.getIdentityKeys(validation.groupId)
            );
            // Fail closed: a host that sends a token wants it enforced, and should hear about a bad one.
            if (!identity) return fail(401, 'INVALID_IDENTITY', 'The identity token is invalid or expired.', cors);
            userHash = await hashIp(`user:${identity.userId}`, salt);
          }
          const sessionHash = typeof sessionId === 'string' ? await hashIp(`session:${sessionId}`, salt) : undefined;

          const result = await processChatbotQuery({
            adapter: knowledgeStore,
            groupId: validation.groupId,
            userQuery: message.trim(),
            userId: validation.userId || 'default-user',
            apiKeyId: validation.keyId,
            overrideSystemPrompt: validation.overrideSystemPrompt,
            additionalRules: validation.additionalRules,
            region: getRequestRegion(request.headers),
            country: getRequestCountry(request.headers),
            channel: browserOrigin ? 'sdk-widget' : 'api-request',
            client: { keyType, keyId: validation.keyId, ipHash: client.ipHash, sessionHash, userHash },
            group: validation.group,
            history,
          });

          return streamReply(result, { headers: cors, signal: request.signal, paced: stream !== false });
        } catch (err: unknown) {
          if (err instanceof RateLimitError) {
            logRefusal(err.refusal, subject);
            return rateLimitedResponse(err.refusal, cors);
          }
          return fail(500, 'INTERNAL', err instanceof Error ? err.message : 'Internal server error', cors);
        }
      },
    },
  },
});
