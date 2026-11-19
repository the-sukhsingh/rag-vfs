import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';
import { publicGroup } from '@/lib/storage/public-group';
import { corsHeaders, extractToken, resolveRequestOrigin, toOrigin } from '@/lib/auth/request-origin';
import { edgeGate, getClientContext, recordAuthFailure } from '@/lib/ratelimit/guard';

/** Public branding for the embeddable widget, resolved from a publishable key (or workspace slug). */
export const Route = createFileRoute('/api/widget-config')({
  server: {
    handlers: {
      OPTIONS: async ({ request }) =>
        new Response(null, {
          status: 204,
          headers: corsHeaders(toOrigin(request.headers.get('origin'))),
        }),

      GET: async ({ request }) => {
        const cors = {
          ...corsHeaders(toOrigin(request.headers.get('origin'))),
          'Cache-Control': 'no-store',
        };

        // Public endpoint hit on every page load that embeds the widget: keep floods and key
        // guessing from reaching the database.
        const client = await getClientContext(request);
        const gated = edgeGate(client, cors);
        if (gated) return gated;

        try {
          const url = new URL(request.url);
          const key = extractToken(request, url.searchParams.get('key'));
          if (!key) {
            recordAuthFailure(client);
            return Response.json({ success: false, error: 'Missing widget key.' }, { status: 401, headers: cors });
          }
          if (key.startsWith('sk_')) {
            return Response.json(
              { success: false, error: 'Secret keys cannot be used in the browser. Use a publishable (pk_) key.' },
              { status: 401, headers: cors }
            );
          }

          const origin = resolveRequestOrigin(request, url.searchParams.get('host'));
          const validation = await knowledgeStore.validateApiKey(key, origin || undefined);
          if (!validation.valid || !validation.group) {
            recordAuthFailure(client);
            return Response.json(
              { success: false, error: validation.error || 'Invalid widget key.' },
              { status: 401, headers: cors }
            );
          }
          if (validation.keyType === 'secret') {
            return Response.json(
              { success: false, error: 'Secret keys cannot be used in the browser. Use a publishable (pk_) key.' },
              { status: 401, headers: cors }
            );
          }

          const { botName, welcomeMessage, accentColor, position, quickPrompts } = publicGroup(validation.group);
          return Response.json(
            { success: true, config: { botName, welcomeMessage, accentColor, position, quickPrompts } },
            { headers: cors }
          );
        } catch (err: any) {
          return Response.json(
            { success: false, error: err?.message || 'Internal server error' },
            { status: 500, headers: cors }
          );
        }
      },
    },
  },
});
