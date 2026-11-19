import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { processChatbotQuery } from '@/lib/engine/query-pipeline';
import { getRequestCountry, getRequestRegion, getRequestChannel } from '@/lib/telemetry/request-meta';
import { corsHeaders, extractToken, resolveRequestOrigin, toOrigin } from '@/lib/auth/request-origin';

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
            return Response.json(
              { success: false, error: 'Missing API key.' },
              { status: 401, headers: cors }
            );
          }
          const validation = await knowledgeStore.validateApiKey(tokenToValidate, origin || undefined);

          if (!validation.valid || !validation.groupId) {
            return Response.json(
              {
                success: false,
                error: validation.error || 'Unauthorized: Invalid API key or domain origin.',
              },
              { status: 401, headers: cors }
            );
          }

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
            { headers: cors }
          );
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message || 'Internal server error' },
            { status: 500, headers: cors }
          );
        }
      },
    },
  },
});
