import { knowledgeStore, StoreError } from '../storage/convex-adapter';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
}

/**
 * Resolves the signed-in user from `Authorization: Bearer <session token>`.
 * The user ID is always derived here, never taken from the request, so one
 * user can't read or change another user's data by passing a different ID.
 */
export async function requireUser(request: Request): Promise<SessionUser | Response> {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return Response.json({ success: false, error: 'Sign in required.' }, { status: 401 });
  }
  try {
    const user = await knowledgeStore.getUserByToken(token);
    if (!user) {
      return Response.json({ success: false, error: 'Session expired. Please sign in again.' }, { status: 401 });
    }
    return user as SessionUser;
  } catch {
    return Response.json({ success: false, error: 'Authentication service unavailable.' }, { status: 503 });
  }
}

/** JSON error response: store validation errors keep their message and status; anything else is a 500. */
export function errorResponse(err: unknown, headers?: HeadersInit): Response {
  if (err instanceof StoreError) {
    return Response.json({ success: false, error: err.message }, { status: err.status, headers });
  }
  console.error(err);
  return Response.json({ success: false, error: 'Something went wrong. Please try again.' }, { status: 500, headers });
}
