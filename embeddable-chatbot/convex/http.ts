import { httpRouter } from 'convex/server';
import { httpAction } from './_generated/server';
import { api } from './_generated/api';

const http = httpRouter();

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Origin',
  'Access-Control-Max-Age': '86400',
};

// 1. CORS Preflight
http.route({
  path: '/api/v1/query',
  method: 'OPTIONS',
  handler: httpAction(async () => {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }),
});

// 2. Health & Status Check
http.route({
  path: '/api/v1/query',
  method: 'GET',
  handler: httpAction(async () => {
    return new Response(
      JSON.stringify({
        status: 'active',
        service: 'Docket Verifiable RAG Convex HTTP Service',
        embeddingEngine: 'Google Gemini text-embedding-004 (768d)',
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  }),
});

// 3. Verifiable Query Execution for Third-Party Websites
http.route({
  path: '/api/v1/query',
  method: 'POST',
  handler: httpAction(async (ctx, request) => {
    try {
      const authHeader = request.headers.get('authorization');
      const xApiKey = request.headers.get('x-api-key');
      const bearerToken = authHeader?.replace(/^Bearer\s+/i, '').trim();

      const body = await request.json().catch(() => ({}));
      const { query, apiKey, groupId } = body;

      const userQuery = (query || '').trim();
      if (!userQuery) {
        return new Response(
          JSON.stringify({ success: false, error: 'Query string is required' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      const tokenToValidate = bearerToken || xApiKey || apiKey || groupId || 'default';
      
      // Vector search relevant chunks using Gemini embedding action
      const chunks = await ctx.runAction(api.embeddings.searchDocumentChunks, {
        query: userQuery,
        limit: 3,
      });

      // Construct verified answer
      let reply = 'I could not find verified documentation covering that inquiry.';
      const citations: any[] = [];

      if (chunks && chunks.length > 0) {
        const top = chunks[0];
        reply = `Per official documentation (Lines ${top.startLine}-${top.endLine}):\n\n${top.text}`;
        citations.push({
          file: 'knowledge-doc.md',
          startLine: top.startLine,
          endLine: top.endLine,
          verified: true,
        });
      }

      return new Response(
        JSON.stringify({
          success: true,
          query: userQuery,
          reply,
          verified: citations.length > 0,
          citations,
          meta: {
            embeddingEngine: 'Gemini text-embedding-004',
            vectorDimension: 768,
          },
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        }
      );
    } catch (err: any) {
      return new Response(
        JSON.stringify({ success: false, error: err.message || 'Internal error' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }
  }),
});

export default http;
