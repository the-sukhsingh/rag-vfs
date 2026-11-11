import { createFileRoute } from '@tanstack/react-router';
import { executeChatbotQuery } from '@/lib/chatbot-engine';

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const { workspaceId, message } = body;

          if (!message || typeof message !== 'string') {
            return Response.json(
              { success: false, error: 'Query message is required' },
              { status: 400 }
            );
          }

          const targetWs = workspaceId || 'acme-saas';
          const result = await executeChatbotQuery(targetWs, message);

          return Response.json({
            success: true,
            workspaceId: targetWs,
            reply: result.reply,
            verified: result.verified,
            score: result.score,
            citations: result.citations,
            latencyMs: result.latencyMs,
          });
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message },
            { status: 500 }
          );
        }
      },
    },
  },
});

