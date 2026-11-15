import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { processChatbotQuery } from '@/lib/engine/query-pipeline';
import { getRequestRegion, getRequestChannel } from '@/lib/telemetry/request-meta';

function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Origin, Accept',
  };
}

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => {
        const origin = request.headers.get('origin');
        return new Response(null, {
          status: 204,
          headers: corsHeaders(origin),
        });
      },
      POST: async ({ request }) => {
        const origin = request.headers.get('origin') || request.headers.get('referer');
        const cors = corsHeaders(origin);

        try {
          const authHeader = request.headers.get('authorization');
          let bearerToken = authHeader?.replace(/^Bearer\s+/i, '');

          const body = await request.json();
          const { message, workspaceId, apiKey } = body;

          if (!message || typeof message !== 'string') {
            return Response.json(
              { success: false, error: 'Query message string is required.' },
              { status: 400, headers: cors }
            );
          }

          // Resolve credential
          const tokenToValidate = bearerToken || apiKey || workspaceId || 'acme-saas';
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
            channel: getRequestChannel(request.headers),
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
