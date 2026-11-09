import { NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/settings';

export async function GET() {
  try {
    const settings = await getSettings();
    // Mask sensitive token partially for display
    const masked = {
      ...settings,
      hasGithubToken: Boolean(settings.githubToken && settings.githubToken.trim().length > 0),
      githubTokenMasked: settings.githubToken
        ? `${settings.githubToken.substring(0, 4)}••••••••${settings.githubToken.slice(-4)}`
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
