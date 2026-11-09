import { NextResponse } from 'next/server';
import { testGroqConnection } from '@/lib/groq';
import { getSettings } from '@/lib/settings';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const settings = await getSettings();

    const apiKey = body.apiKey || settings.groqApiKey || process.env.GROQ_API_KEY || '';
    const model = body.model || settings.groqModel || 'llama-3.3-70b-versatile';

    if (!apiKey || apiKey.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please enter a Groq API key or set GROQ_API_KEY in .env.local',
        },
        { status: 400 }
      );
    }

    const result = await testGroqConnection(apiKey, model);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
