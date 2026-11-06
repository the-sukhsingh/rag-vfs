import { NextResponse } from 'next/server';
import { getTenantWorkspace, uploadDocumentToWorkspace } from '@/lib/chatbot-engine';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspaceId') || 'acme-saas';
    const tenant = await getTenantWorkspace(workspaceId);

    const files = tenant.vfs.getAllFiles().map((f) => ({
      path: f.path,
      name: f.name,
      size: f.size,
      lines: f.lineCount,
    }));

    return NextResponse.json({ success: true, workspaceId, files });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, fileName, content } = body;

    if (!fileName || !content) {
      return NextResponse.json({ success: false, error: 'fileName and content required' }, { status: 400 });
    }

    const ws = workspaceId || 'acme-saas';
    const chunkCount = await uploadDocumentToWorkspace(ws, fileName, content);

    return NextResponse.json({ success: true, workspaceId: ws, fileName, chunkCount });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

