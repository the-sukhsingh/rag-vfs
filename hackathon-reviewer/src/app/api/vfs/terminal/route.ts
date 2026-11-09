import { NextResponse } from 'next/server';
import { getEvaluationById } from '@/lib/db';
import { parseGitHubUrl, fetchGitHubRepository } from '@/lib/github';
import { VirtualFileSystem } from '@core/rag-vfs-engine';
import { getSettings } from '@/lib/settings';

// Global cache for mounted VFS instances in memory
const globalVfsCache = (globalThis as any).__vfsCache || new Map<string, VirtualFileSystem>();
(globalThis as any).__vfsCache = globalVfsCache;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { evaluationId, command } = body || {};

    if (!command || typeof command !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Command string is required.' },
        { status: 400 }
      );
    }

    if (!evaluationId) {
      return NextResponse.json(
        { success: false, error: 'evaluationId is required.' },
        { status: 400 }
      );
    }

    let vfs = globalVfsCache.get(evaluationId);

    if (!vfs) {
      const evaluation = await getEvaluationById(evaluationId);
      if (!evaluation) {
        return NextResponse.json(
          { success: false, error: `Evaluation '${evaluationId}' not found.` },
          { status: 404 }
        );
      }

      vfs = new VirtualFileSystem();

      try {
        const parsed = parseGitHubUrl(evaluation.repoUrl);
        if (parsed) {
          const settings = await getSettings().catch(() => null);
          const fetched = await fetchGitHubRepository(parsed, {
            githubToken: settings?.githubToken,
            maxFiles: settings?.maxFilesToMount || 60,
          });
          vfs.mount('/', fetched.files);
        }
      } catch {
        // Fallback: Populate VFS from inspected file manifest excerpts
        if (evaluation.filesManifest && evaluation.filesManifest.length > 0) {
          for (const item of evaluation.filesManifest) {
            const p = item.path.startsWith('/') ? item.path : `/${item.path}`;
            vfs.writeFile(p, item.excerptSnippet || `// ${item.path}\n// Lines: ${item.lines}\n`);
          }
        } else {
          vfs.writeFile('/README.md', `# ${evaluation.name}\n${evaluation.description || ''}\n`);
        }
      }

      globalVfsCache.set(evaluationId, vfs);
    }

    const execResult = vfs.exec(command);

    return NextResponse.json({
      success: true,
      result: execResult,
      cwd: vfs.pwd(),
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err.message,
      },
      { status: 500 }
    );
  }
}
