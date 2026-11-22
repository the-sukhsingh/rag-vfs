import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { processChatbotQuery } from '@/lib/engine/query-pipeline';
import { getRequestCountry, getRequestRegion, getRequestChannel } from '@/lib/telemetry/request-meta';
import { corsHeaders, extractToken, resolveRequestOrigin, toOrigin } from '@/lib/auth/request-origin';
import { edgeGate, getClientContext, logRefusal, recordAuthFailure } from '@/lib/ratelimit/guard';
import { RateLimitError, rateLimitedResponse } from '@/lib/ratelimit/respond';

/** Where the time went, as a standard Server-Timing header (shown in browser dev tools). */
function serverTiming(timings?: Record<string, number>): Record<string, string> {
  if (!timings) return {};
  return { 'Server-Timing': Object.entries(timings).map(([k, v]) => `${k};dur=${v}`).join(', ') };
}

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => {
        return new Response(null, {
          status: 204,
          headers: corsHeaders(toOrigin(request.headers.get('origin'))),
        });
      },
      POST: async ({ request }) => {
        const cors = corsHeaders(toOrigin(request.headers.get('origin')));

        // First line of defence, before the body is even read.
        const client = await getClientContext(request);
        const gated = edgeGate(client, cors);
        if (gated) return gated;

        let subject = 'no-key';
        try {
          const body = await request.json();
          const { message, workspaceId, apiKey, hostOrigin, history } = body;
          const origin = resolveRequestOrigin(request, hostOrigin);

          if (!message || typeof message !== 'string') {
            return Response.json(
              { success: false, error: 'Query message string is required.' },
              { status: 400, headers: cors }
            );
          }

          // Resolve credential
          const tokenToValidate = extractToken(request, apiKey, workspaceId);
          if (!tokenToValidate) {
            recordAuthFailure(client);
            return Response.json(
              { success: false, error: 'Missing API key.' },
              { status: 401, headers: cors }
            );
          }
          const validation = await knowledgeStore.validateApiKey(tokenToValidate, origin || undefined);

          if (!validation.valid || !validation.groupId) {
            recordAuthFailure(client);
            return Response.json(
              {
                success: false,
                error: validation.error || 'Unauthorized: Invalid API key or domain origin.',
              },
              { status: 401, headers: cors }
            );
          }

          subject = validation.keyId ?? `group:${validation.groupId}`;

          // Process query with full grounding and guardrails
          const result = await processChatbotQuery({
            adapter: knowledgeStore,
            groupId: validation.groupId,
            userQuery: message,
            userId: validation.userId || 'default-user',
            apiKeyId: validation.keyId,
            overrideSystemPrompt: validation.overrideSystemPrompt,
            additionalRules: validation.additionalRules,
            region: getRequestRegion(request.headers),
            country: getRequestCountry(request.headers),
            channel: getRequestChannel(request.headers),
            client: { keyType: validation.keyType ?? 'publishable', keyId: validation.keyId, ipHash: client.ipHash },
            group: validation.group,
            history,
          });

          return Response.json(
            {
              success: true,
              groupId: validation.groupId,
              reply: result.reply,
              verified: result.verified,
              score: result.score,
              citations: result.citations,
              latencyMs: result.latencyMs,
              costUSD: result.costUSD,
              remainingBalanceUSD: result.remainingBalanceUSD,
              blockedByGuardrail: result.blockedByGuardrail,
            },
            { headers: { ...cors, ...serverTiming(result.timings) } }
          );
        } catch (err: any) {
          if (err instanceof RateLimitError) {
            logRefusal(err.refusal, subject);
            return rateLimitedResponse(err.refusal, cors);
          }
          return Response.json(
            { success: false, error: err.message || 'Internal server error' },
            { status: 500, headers: cors }
          );
        }
      },
    },
  },
});
