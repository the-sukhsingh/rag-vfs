import { VirtualFileSystem } from '@core/rag-vfs-engine';
import { citationName } from '../../../convex/lib/citations';

/**
 * In-memory cache of the documents answers actually use, so verification can read cited
 * lines without fetching the text from Convex every time.
 *
 * - One entry per document, keyed on its id and `updatedAt`: an edited document gets a new
 *   key and its old copy ages out. A document in several groups is cached once.
 * - Bounded by bytes (DOC_CACHE_MAX_BYTES, default 128 MB), not by entry count. A document
 *   bigger than a quarter of the budget is never cached; it is fetched when needed.
 * - Eviction keeps the documents that are asked about most: of the least recently used
 *   entries it drops the one with the fewest hits, and hit counts halve every half hour so
 *   yesterday's popular document can still make way.
 * - Entries unused for DOC_CACHE_IDLE_MS (default 15 minutes) are dropped.
 *
 * Convex holds the real copy, so anything evicted costs one fetch, never data.
 */

const MAX_BYTES = positiveEnv('DOC_CACHE_MAX_BYTES', 128 * 1024 * 1024);
const IDLE_MS = positiveEnv('DOC_CACHE_IDLE_MS', 15 * 60 * 1000);
const DECAY_MS = 30 * 60 * 1000;
/** How many of the least recently used entries compete when one must go. */
const EVICTION_SAMPLE = 8;
const MAX_GROUPS_INDEXED = 2_000;

function positiveEnv(name: string, fallback: number): number {
  const raw = typeof process !== 'undefined' ? process.env?.[name] : undefined;
  const n = raw ? Number(raw) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export interface CachedDocument {
  id: string;
  name: string;
  /** Citation-safe name, as mounted and cited. */
  alias: string;
  content: string;
  updatedAt: number;
  /** A one-file VFS of this document. Keeping it keeps its keyword index warm. */
  vfs: VirtualFileSystem;
}

interface Entry {
  doc: CachedDocument;
  bytes: number;
  hits: number;
  lastUsed: number;
}

const keyOf = (id: string, updatedAt: number) => `${id}@${updatedAt}`;

class DocumentCache {
  /** Map order is recency order: the first entry is the least recently used. */
  private entries = new Map<string, Entry>();
  /** Which documents each group used last, so keyword search can run before any fetch. */
  private groups = new Map<string, string[]>();
  private bytes = 0;
  private lastDecay = Date.now();

  get size() {
    return { entries: this.entries.size, bytes: this.bytes, maxBytes: MAX_BYTES };
  }

  get(id: string, updatedAt: number): CachedDocument | null {
    const key = keyOf(id, updatedAt);
    const entry = this.entries.get(key);
    if (!entry) return null;
    entry.hits++;
    entry.lastUsed = Date.now();
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry.doc;
  }

  /** Stores a document unless it is too big; returns it either way, ready to mount. */
  put(doc: { id: string; name: string; content: string; updatedAt: number }): CachedDocument {
    const alias = citationName(doc.name);
    const vfs = new VirtualFileSystem();
    vfs.mount('/', { [alias]: doc.content });
    const cached: CachedDocument = { ...doc, alias, vfs };

    // Text plus its line array and keyword index: roughly three times the UTF-16 size.
    const bytes = doc.content.length * 2 * 3;
    if (bytes > MAX_BYTES / 4) return cached;

    // Older versions of this document are dead weight now.
    for (const [key, entry] of this.entries) {
      if (entry.doc.id === doc.id) this.remove(key, entry);
    }
    this.entries.set(keyOf(doc.id, doc.updatedAt), { doc: cached, bytes, hits: 1, lastUsed: Date.now() });
    this.bytes += bytes;
    this.evict();
    return cached;
  }

  /** Cached documents a group used on its last question; no fetches. */
  warmDocumentsFor(groupId: string): CachedDocument[] {
    const keys = this.groups.get(groupId) ?? [];
    return keys.map((k) => this.entries.get(k)?.doc).filter((d): d is CachedDocument => Boolean(d));
  }

  /** "id@updatedAt" of the cached documents a group used last time. */
  cachedKeysFor(groupId: string): string[] {
    return (this.groups.get(groupId) ?? []).filter((k) => this.entries.has(k));
  }

  rememberGroup(groupId: string, docs: Array<{ id: string; updatedAt: number }>) {
    this.groups.delete(groupId);
    this.groups.set(groupId, docs.map((d) => keyOf(d.id, d.updatedAt)));
    if (this.groups.size > MAX_GROUPS_INDEXED) {
      const oldest = this.groups.keys().next().value;
      if (oldest !== undefined) this.groups.delete(oldest);
    }
  }

  private remove(key: string, entry: Entry) {
    this.entries.delete(key);
    this.bytes -= entry.bytes;
  }

  private evict() {
    const now = Date.now();
    if (now - this.lastDecay > DECAY_MS) {
      for (const entry of this.entries.values()) entry.hits = Math.ceil(entry.hits / 2);
      this.lastDecay = now;
    }
    for (const [key, entry] of this.entries) {
      if (now - entry.lastUsed > IDLE_MS) this.remove(key, entry);
    }
    while (this.bytes > MAX_BYTES && this.entries.size > 0) {
      let victim: [string, Entry] | null = null;
      let i = 0;
      for (const pair of this.entries) {
        if (!victim || pair[1].hits < victim[1].hits) victim = pair;
        if (++i >= EVICTION_SAMPLE) break;
      }
      if (victim) this.remove(victim[0], victim[1]);
    }
  }
}

export const documentCache = new DocumentCache();

/** Mounts the given documents into one VFS for verification. */
export function mountDocuments(docs: CachedDocument[]): VirtualFileSystem {
  const vfs = new VirtualFileSystem();
  const files: Record<string, string> = {};
  for (const d of docs) files[d.alias] = d.content;
  vfs.mount('/', files);
  return vfs;
}
