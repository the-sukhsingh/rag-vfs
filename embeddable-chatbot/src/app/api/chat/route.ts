import { NextResponse } from 'next/server';
import { executeChatbotQuery } from '@/lib/chatbot-engine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, message } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ success: false, error: 'Query message is required' }, { status: 400 });
    }

    const targetWs = workspaceId || 'acme-saas';
    const result = await executeChatbotQuery(targetWs, message);

    return NextResponse.json({
      success: true,
      workspaceId: targetWs,
      reply: result.reply,
      verified: result.verified,
      score: result.score,
      citations: result.citations,
      latencyMs: result.latencyMs,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

