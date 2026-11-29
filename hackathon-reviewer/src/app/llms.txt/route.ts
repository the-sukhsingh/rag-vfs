import { buildLlmsTxt } from '@/lib/llms';

export const dynamic = 'force-static';

/** A plain-text introduction to the product for AI agents (the llms.txt convention). */
export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
