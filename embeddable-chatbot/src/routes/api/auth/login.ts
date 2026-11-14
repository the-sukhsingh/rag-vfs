import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export const Route = createFileRoute('/api/auth/login')({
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
        const origin = request.headers.get('origin');
        const cors = corsHeaders(origin);

        try {
          const body = await request.json().catch(() => ({}));
          const { email, password } = body;

          if (!email || !password) {
            return Response.json(
              { success: false, error: 'Email and password are required.' },
              { status: 400, headers: cors }
            );
          }

          const result = await knowledgeStore.verifyUserLogin({
            email: email.trim().toLowerCase(),
            password,
          });

          if (!result) {
            return Response.json(
              { success: false, error: 'Invalid email or password.' },
              { status: 401, headers: cors }
            );
          }

          return Response.json(
            {
              success: true,
              user: result.user,
              token: result.token,
            },
            {
              status: 200,
              headers: {
                'Content-Type': 'application/json',
                ...cors,
              },
            }
          );
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message || 'Login failed' },
            { status: 500, headers: cors }
          );
        }
      },
    },
  },
});
