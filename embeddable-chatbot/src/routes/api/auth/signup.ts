import { createFileRoute } from '@tanstack/react-router';
import { knowledgeStore } from '@/lib/storage/convex-adapter';

function corsHeaders(origin: string | null = '*') {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export const Route = createFileRoute('/api/auth/signup')({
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
          const { email, password, name } = body;

          if (!email || typeof email !== 'string' || !email.includes('@')) {
            return Response.json(
              { success: false, error: 'A valid email address is required.' },
              { status: 400, headers: cors }
            );
          }

          if (!password || typeof password !== 'string' || password.length < 6) {
            return Response.json(
              { success: false, error: 'Password must be at least 6 characters long.' },
              { status: 400, headers: cors }
            );
          }

          const userName = (name && typeof name === 'string' && name.trim()) ? name.trim() : email.split('@')[0];

          const result = await knowledgeStore.createUser({
            name: userName,
            email: email.trim().toLowerCase(),
            password,
          });

          return Response.json(
            {
              success: true,
              user: result.user,
              token: result.token,
            },
            {
              status: 201,
              headers: {
                'Content-Type': 'application/json',
                ...cors,
              },
            }
          );
        } catch (err: any) {
          return Response.json(
            { success: false, error: err.message || 'Signup failed' },
            { status: 400, headers: cors }
          );
        }
      },
    },
  },
});
