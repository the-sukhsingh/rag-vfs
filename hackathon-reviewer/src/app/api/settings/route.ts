import { NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/settings';

export async function GET() {
  try {
    const settings = await getSettings();
    const envGroqKey = process.env.GROQ_API_KEY || '';
    const hasGroqApiKey = Boolean((settings.groqApiKey && settings.groqApiKey.trim().length > 0) || envGroqKey.trim().length > 0);
    const isEnvGroqKey = Boolean((!settings.groqApiKey || settings.groqApiKey.trim().length === 0) && envGroqKey.trim().length > 0);
    const effectiveGroqKey = settings.groqApiKey || envGroqKey;

    const envGithubToken = process.env.GITHUB_TOKEN || '';
    const effectiveGithubToken = settings.githubToken || envGithubToken;
    const hasGithubToken = Boolean(effectiveGithubToken && effectiveGithubToken.trim().length > 0 && !effectiveGithubToken.includes('your_github_token_here'));
    const isEnvGithubToken = Boolean((!settings.githubToken || settings.githubToken.trim().length === 0) && envGithubToken.trim().length > 0);

    // Mask sensitive tokens partially for display
    const { geminiApiKey, ...rest } = settings;
    const effectiveGeminiKey = geminiApiKey || process.env.GEMINI_API_KEY || '';
    const masked = {
      ...rest,
      hasGeminiApiKey: effectiveGeminiKey.trim().length > 0,
      hasGithubToken,
      isEnvGithubToken,
      githubTokenMasked: effectiveGithubToken
        ? `${effectiveGithubToken.substring(0, 4)}••••••••${effectiveGithubToken.slice(-4)}`
        : '',
      hasGroqApiKey,
      isEnvGroqKey,
      groqApiKeyMasked: effectiveGroqKey
        ? `${effectiveGroqKey.substring(0, 4)}••••••••${effectiveGroqKey.slice(-4)}`
        : '',
    };
    return NextResponse.json({ success: true, settings: masked });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const updated = await saveSettings(body);
    return NextResponse.json({ success: true, settings: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
