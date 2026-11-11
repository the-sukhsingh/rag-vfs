import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { processChatbotQuery } from '@/lib/engine/query-pipeline';

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const origin = request.headers.get('origin') || request.headers.get('referer');
          const authHeader = request.headers.get('authorization');
          let bearerToken = authHeader?.replace(/^Bearer\s+/i, '');

          const body = await request.json();
          const { message, workspaceId, apiKey } = body;

          if (!message || typeof message !== 'string') {
            return Response.json(
              { success: false, error: 'Query message string is required.' },
              { status: 400 }
            );
          }

          // Resolve credential
          const tokenToValidate = bearerToken || apiKey || workspaceId || 'acme-saas';
          const validation = await knowledgeStore.validateApiKey(tokenToValidate, origin);

          if (!validation.valid || !validation.groupId) {
            return Response.json(
              {
                success: false,
                error: validation.error || 'Unauthorized: Invalid API key or domain origin.',
              },
              { status: 401 }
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
          });

          return Response.json({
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
          });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message || 'Internal server error' },
            { status: 500 }
          );
        }
      },
    },
  },
});
