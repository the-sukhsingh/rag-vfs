import { NextResponse } from 'next/server';
import { getTenantWorkspace } from '@/lib/chatbot-engine';
import { createAgentToolHandlers } from '@core/rag-vfs-engine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspaceId, action, params } = body;
    const ws = workspaceId || 'acme-saas';
    const tenant = await getTenantWorkspace(ws);
    const tools = createAgentToolHandlers({ vfs: tenant.vfs, vectorStore: tenant.vectorStore });

    let result;
    if (action === 'ls') {
      result = await tools.vfs_ls(params || { path: '/' });
    } else if (action === 'cat') {
      result = await tools.vfs_cat(params);
    } else if (action === 'grep') {
      result = await tools.vfs_grep(params);
    } else if (action === 'search') {
      result = await tools.rag_search(params);
    } else {
      return NextResponse.json({ success: false, error: `Unknown action: ${action}` }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

