import { VirtualFileSystem } from '@core/rag-vfs-engine';

export interface VfsSession {
  vfs: VirtualFileSystem;
  fileNames: string[];
  catLines: (
    fileName: string,
    startLine: number,
    endLine: number
  ) => { text: string; lines: Array<{ line: number; text: string }> };
  grepPattern: (pattern: string) => Array<{ file: string; line: number; content: string }>;
}

// In-memory pre-warmed VFS cache for minimum latency
interface CachedVfs {
  session: VfsSession;
  hash: string;
  mountedAt: number;
}

const vfsCache = new Map<string, CachedVfs>();

/**
 * Creates or retrieves a cached in-memory VFS session for a group of documents.
 */
export function getOrCreateGroupVfsSession(
  groupId: string,
  documents: Array<{ name: string; content: string }>
): VfsSession {
  // Compute lightweight hash of document names & lengths
  const currentHash = documents.map((d) => `${d.name}:${d.content.length}`).join('|');
  const cached = vfsCache.get(groupId);

  if (cached && cached.hash === currentHash) {
    return cached.session;
  }

  const vfs = new VirtualFileSystem();
  const fileMap: Record<string, string> = {};

  for (const doc of documents) {
    const cleanName = doc.name.replace(/^[/\\]+/, '');
    fileMap[`/${cleanName}`] = doc.content;
  }

  vfs.mount('/', fileMap);

  const session: VfsSession = {
    vfs,
    fileNames: documents.map((d) => d.name.replace(/^[/\\]+/, '')),
    catLines: (fileName: string, startLine: number, endLine: number) => {
      const clean = fileName.replace(/^[/\\]+/, '');
      const path = `/${clean}`;
      try {
        const lines = vfs.readLines(path, startLine, endLine);
        return {
          text: lines.map((l) => l.text).join('\n'),
          lines,
        };
      } catch {
        return { text: '', lines: [] };
      }
    },
    grepPattern: (pattern: string) => {
      try {
        return vfs.grep(pattern);
      } catch {
        return [];
      }
    },
  };

  vfsCache.set(groupId, {
    session,
    hash: currentHash,
    mountedAt: Date.now(),
  });

  return session;
}

export function invalidateGroupVfsCache(groupId: string): void {
  vfsCache.delete(groupId);
}

