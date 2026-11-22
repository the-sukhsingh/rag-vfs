import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { processChatbotQuery } from '@/lib/engine/query-pipeline';
import { serverTimingHeader } from '@/lib/engine/server-timing';
import { getRequestCountry, getRequestRegion, getRequestChannel } from '@/lib/telemetry/request-meta';
import { edgeGate, getClientContext, logRefusal, recordAuthFailure } from '@/lib/ratelimit/guard';
import { RATE_LIMIT_EXPOSED_HEADERS, RateLimitError, rateLimitedResponse } from '@/lib/ratelimit/respond';

/**
 * Helper to construct standard CORS headers for cross-origin requests
 * allowing third-party websites, mobile apps, and embeddable widgets to call Docket.
 */
function getCorsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Origin, Accept, User-Agent',
    'Access-Control-Max-Age': '86400',
    // Without this a browser script cannot read Retry-After on a 429.
    'Access-Control-Expose-Headers': RATE_LIMIT_EXPOSED_HEADERS,
  };
}

export const Route = createFileRoute('/api/v1/query')({
  server: {
    handlers: {
      // 1. Handle CORS Preflight for external web clients
      OPTIONS: async ({ request }) => {
        const origin = request.headers.get('origin');
        return new Response(null, {
          status: 204,
          headers: getCorsHeaders(origin),
        });
      },

      // 2. Health & API Specs
      GET: async ({ request }) => {
        const origin = request.headers.get('origin');
        return Response.json(
          {
            service: 'Docket Verifiable RAG API',
            version: 'v1.0.0',
            status: 'operational',
            embeddingEngine: 'Google Gemini text-embedding-004',
            dimensions: 768,
            verificationEngine: 'In-Memory POSIX VFS Assertion Harness',
            authMethods: [
              'Authorization: Bearer <key>',
              'X-API-Key: <key>',
              'Request Body { apiKey: "<key>" }',
            ],
            endpoints: {
              query: 'POST /api/v1/query',
              health: 'GET /api/v1/query',
            },
          },
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              ...getCorsHeaders(origin),
            },
          }
        );
      },

      // 3. Verifiable Query Execution for External Websites
      POST: async ({ request }) => {
        const origin = request.headers.get('origin') || request.headers.get('referer');
        const cors = getCorsHeaders(origin);

        // First line of defence, before the body is even read.
        const client = await getClientContext(request);
        const gated = edgeGate(client, cors);
        if (gated) return gated;

        let subject = 'no-key';
        try {
          // Resolve Authorization Header or X-API-Key
          const authHeader = request.headers.get('authorization');
          const xApiKey = request.headers.get('x-api-key');
          let bearerToken = authHeader?.replace(/^Bearer\s+/i, '').trim();

          const body = await request.json().catch(() => ({}));
          const {
            query,
            message,
            apiKey,
            groupId,
            workspaceId,
            stream = false,
          } = body;

          const userQuery = (query || message || '').trim();
          if (!userQuery) {
            return Response.json(
              {
                success: false,
                error: 'Bad Request: "query" string parameter is required.',
              },
              { status: 400, headers: cors }
            );
          }

          // Token resolution priority: Bearer header -> X-API-Key -> body.apiKey -> body.groupId / default
          const tokenToValidate = bearerToken || xApiKey || apiKey || groupId || workspaceId || 'acme-saas';

          // Validate key and origin domain
          const tValidate = Date.now();
          const validation = await knowledgeStore.validateApiKey(tokenToValidate, origin || undefined);
          const validateMs = Date.now() - tValidate;

          if (!validation.valid || !validation.groupId) {
            recordAuthFailure(client);
            return Response.json(
              {
                success: false,
                error: validation.error || 'Unauthorized: Invalid or revoked API key, or origin domain not permitted.',
                code: 'UNAUTHORIZED',
              },
              { status: 401, headers: cors }
            );
          }

          subject = validation.keyId ?? `group:${validation.groupId}`;

          // Execute query through verification pipeline
          const result = await processChatbotQuery({
            adapter: knowledgeStore,
            groupId: validation.groupId,
            userQuery,
            userId: validation.userId || 'default-user',
            apiKeyId: validation.keyId,
            overrideSystemPrompt: validation.overrideSystemPrompt,
            additionalRules: validation.additionalRules,
            region: getRequestRegion(request.headers),
            country: getRequestCountry(request.headers),
            channel: getRequestChannel(request.headers),
            client: { keyType: validation.keyType ?? 'publishable', keyId: validation.keyId, ipHash: client.ipHash },
            group: validation.group,
          });

          return Response.json(
            {
              success: true,
              query: userQuery,
              reply: result.reply,
              verified: result.verified,
              verificationScore: result.score,
              citations: result.citations,
              latencyMs: result.latencyMs,
              model: 'gemini-embedding-004-rag-vfs',
              meta: {
                groupId: validation.groupId,
                keyType: validation.keyType || 'publishable',
                costUSD: result.costUSD,
                remainingBalanceUSD: result.remainingBalanceUSD,
                blockedByGuardrail: !!result.blockedByGuardrail,
              },
            },
            {
              status: 200,
              headers: {
                'Content-Type': 'application/json',
                ...cors,
                ...serverTimingHeader({ validate: validateMs, ...result.timings }),
              },
            }
          );
        } catch (err: any) {
          if (err instanceof RateLimitError) {
            logRefusal(err.refusal, subject);
            return rateLimitedResponse(err.refusal, cors);
          }
          return Response.json(
            {
              success: false,
              error: err.message || 'Internal server error while processing verified query.',
            },
            { status: 500, headers: cors }
          );
        }
      },
    },
  },
});
