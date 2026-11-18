import { VirtualFileSystem } from '@core/rag-vfs-engine';
import { citationName } from '../../../convex/lib/citations';

export interface VfsSession {
  vfs: VirtualFileSystem;
  /** Citation-safe names as mounted in the VFS. */
  fileNames: string[];
  /** Maps a mounted (citation-safe) name back to the document's real name for display. */
  displayName: (mountedName: string) => string;
  catLines: (
    fileName: string,
    startLine: number,
    endLine: number
  ) => { text: string; lines: Array<{ line: number; text: string }> };
}

interface MountableDocument {
  name: string;
  content: string;
  id?: string;
  updatedAt?: number;
}

// In-memory pre-warmed VFS cache for minimum latency
interface CachedVfs {
  session: VfsSession;
  hash: string;
  mountedAt: number;
}

const vfsCache = new Map<string, CachedVfs>();
/** Bounds memory when many groups are queried; least recently mounted are dropped first. */
const MAX_CACHED_GROUPS = 200;

/** Changes when a document is added, removed, renamed or edited. */
function documentsHash(documents: MountableDocument[]): string {
  return documents
    .map((d) => `${d.id ?? ''}:${d.name}:${d.updatedAt ?? ''}:${d.content.length}`)
    .sort()
    .join('|');
}

/**
 * Creates or retrieves a cached in-memory VFS session for a group of documents. Files are
 * mounted under their citation-safe names (see citationName) so citations of any upload
 * name can be verified.
 */
export function getOrCreateGroupVfsSession(groupId: string, documents: MountableDocument[]): VfsSession {
  const currentHash = documentsHash(documents);
  const cached = vfsCache.get(groupId);
  if (cached && cached.hash === currentHash) return cached.session;

  const vfs = new VirtualFileSystem();
  const fileMap: Record<string, string> = {};
  const display = new Map<string, string>();

  for (const doc of documents) {
    // Two names that sanitize to the same alias are rare; the later one wins.
    const alias = citationName(doc.name);
    fileMap[alias] = doc.content;
    display.set(alias.toLowerCase(), doc.name);
  }
  vfs.mount('/', fileMap);

  const session: VfsSession = {
    vfs,
    fileNames: Object.keys(fileMap),
    displayName: (mounted) => {
      const clean = mounted.replace(/^[/\\]+/, '');
      return display.get(clean.toLowerCase()) ?? clean;
    },
    catLines: (fileName, startLine, endLine) => {
      try {
        const result = vfs.cat(`/${citationName(fileName)}`, startLine, endLine);
        return { text: result.content, lines: result.numberedLines };
      } catch {
        return { text: '', lines: [] };
      }
    },
  };

  if (vfsCache.size >= MAX_CACHED_GROUPS && !vfsCache.has(groupId)) {
    const oldest = [...vfsCache.entries()].sort((a, b) => a[1].mountedAt - b[1].mountedAt)[0];
    if (oldest) vfsCache.delete(oldest[0]);
  }
  vfsCache.set(groupId, { session, hash: currentHash, mountedAt: Date.now() });
  return session;
}

/**
 * The group's VFS from the previous request, if any. Used for keyword retrieval before the
 * current request's documents arrive; verification always uses the fresh session.
 */
export function getCachedGroupVfsSession(groupId: string): VfsSession | null {
  return vfsCache.get(groupId)?.session ?? null;
}

export function invalidateGroupVfsCache(groupId: string): void {
  vfsCache.delete(groupId);
}
