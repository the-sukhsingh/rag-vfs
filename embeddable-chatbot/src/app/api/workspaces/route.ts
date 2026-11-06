import { NextResponse } from 'next/server';
import { getAllTenantWorkspaces, getTenantWorkspace } from '@/lib/chatbot-engine';

export async function GET() {
  try {
    const list = getAllTenantWorkspaces();
    return NextResponse.json({ success: true, workspaces: list });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

