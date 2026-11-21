import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth/auth-context';
import { authFetch } from '@/lib/auth/auth-fetch';
import { WorkspaceLoading } from '@/components/knowledge/workspace-loading';
import type { DocumentItem, GroupItem } from '@/components/knowledge/knowledge-data';
import {
  analyticsFromLogs,
  apiKeyFromWire,
  chatFromLog,
  citationStatsByFile,
  documentFromWire,
  formatOf,
  formatSize,
  groupFromWire,
  usageFromLogs,
  type ApiKeyWire,
  type DocumentWire,
  type GroupWire,
  type QueryLogWire,
} from '@/components/knowledge/knowledge-mappers';
import { PureMonochrome } from '@/components/knowledge/variants/pure-monochrome';
import { GroupTab } from '@/components/knowledge/views/group-detail-view';
import type { ApiKeyType, CreateApiKeyResult } from '@/components/knowledge/views/group-detail/create-api-key-modal';
import type { AttachDocumentsResult } from '@/components/knowledge/views/group-detail/attach-documents-modal';
import type { CreateGroupResult } from '@/components/knowledge/create-group-modal';
import { KNOWLEDGE_ZOOM } from '@/lib/ui/page-zoom';

const GROUP_TABS: GroupTab[] = [
  'docs',
  'keys',
  'analytics',
  'chats',
  'settings',
  'knowledge-base',
  'api-keys',
  'chat-history',
  'usage',
];

/** The open panel lives in the URL so a refresh (or a shared link) lands on the same view. */
interface KnowledgeSearch {
  /** Selected document id. */
  doc?: string;
  /** Selected group id. */
  group?: string;
  /** Tab within the selected group; omitted for the default ('docs'). */
  tab?: GroupTab;
}

const optionalString = (v: unknown) => (typeof v === 'string' && v ? v : undefined);

export const Route = createFileRoute('/knowledge')({
  validateSearch: (search: Record<string, unknown>): KnowledgeSearch => {
    const group = optionalString(search.group);
    const tab = GROUP_TABS.find((t) => t === search.tab);
    return {
      // A group takes precedence over a document, as in the UI (only one is open at a time).
      doc: group ? undefined : optionalString(search.doc),
      group,
      tab: group ? tab : undefined,
    };
  },
  // Scale the whole page (portals and dialogs included) to 90%, rendered on the server so there is
  // no jump on load. The shell scrolls its own panes, so the document itself never scrolls.
  // Radix positions its popovers (Select, etc.) in screen pixels without knowing about CSS zoom, so
  // its positioning wrapper is un-zoomed and the popover inside it is zoomed back to 90%.
  head: () => ({
    styles: [
      {
        children: [`:root{--page-zoom:${KNOWLEDGE_ZOOM}}`, 'html{zoom:var(--page-zoom)}', 'html,body{overflow:hidden}', '[data-radix-popper-content-wrapper]{zoom:calc(1/var(--page-zoom))}', '[data-radix-popper-content-wrapper]>*{zoom:var(--page-zoom)}'].join(''),
      },
    ],
  }),
  component: KnowledgeRoute,
});

const INDEX_POLL_MS = 1500;
const INDEX_POLL_MAX_TRIES = 80; // ~2 minutes
const LOG_LIMIT = 500;

async function readJson(res: Response): Promise<any> {
  return res.json().catch(() => ({ success: false, error: `Request failed (${res.status}).` }));
}

/** Body for PATCH /api/groups from a UI group item. */
function groupSettingsBody(g: GroupItem) {
  return {
    id: g.id,
    name: g.name,
    slug: g.slug,
    description: g.description,
    botName: g.botName,
    welcomeMessage: g.welcomeMessage,
    systemPrompt: g.systemPrompt,
    tone: g.tone,
    rules: g.rules,
    bannedKeywords: g.bannedKeywords,
    verificationThreshold: g.verificationThreshold,
    fallbackMessage: g.fallbackMessage,
    deepSearch: g.deepSearch ?? false,
    accentColor: g.accentColor,
    position: g.position,
    quickPrompts: g.quickPrompts,
    allowedOrigins: g.allowedOrigins,
  };
}

function KnowledgeRoute() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate({ to: '/login' });
  }, [isLoading, isAuthenticated, navigate]);

  // Database records are the source of truth; everything shown is derived from them.
  const [groupRecords, setGroupRecords] = useState<GroupWire[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [keyRecords, setKeyRecords] = useState<ApiKeyWire[]>([]);
  const [logs, setLogs] = useState<QueryLogWire[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [hasLoaded, setHasLoaded] = useState(false);

  // Selection is derived from the URL (see KnowledgeSearch).
  const search = Route.useSearch();
  const setSearch = Route.useNavigate();
  const searchRef = useRef(search);
  searchRef.current = search;
  const selectedDocId = search.doc ?? null;
  const selectedGroupId = search.group ?? null;
  const activeGroupTab: GroupTab = search.group ? (search.tab ?? 'docs') : 'docs';

  /** Merge into the current search params. 
eplace swaps the history entry instead of adding one. */
  const updateSearch = useCallback(
    (patch: Partial<KnowledgeSearch>, replace = false) => {
      setSearch({ search: (prev) => ({ ...prev, ...patch }), replace });
    },
    [setSearch]
  );
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  const loadAll = useCallback(async () => {
    try {
      const [groupsRes, docsRes, keysRes, logsRes] = await Promise.all([
        authFetch('/api/groups').then(readJson),
        authFetch('/api/documents').then(readJson),
        authFetch('/api/keys').then(readJson),
        authFetch(`/api/query-logs?limit=${LOG_LIMIT}`).then(readJson),
      ]);
      if (!isMountedRef.current) return;
      const failed = [groupsRes, docsRes, keysRes, logsRes].find((r) => !r.success);
      if (failed) {
        setLoadError(failed.error || 'Could not load your workspace.');
        return;
      }
      setLoadError(null);
      setHasLoaded(true);
      setGroupRecords(groupsRes.groups);
      setKeyRecords(keysRes.keys);
      setLogs(logsRes.logs);
      setDocuments((prev) => {
        // Keep upload placeholders that haven't reached the server yet.
        const pending = prev.filter((d) => d.id.startsWith('upload-'));
        return [...pending, ...docsRes.documents.map((d: DocumentWire) => documentFromWire(d))];
      });
    } catch {
      if (isMountedRef.current) setLoadError('Could not reach the server. Check your connection.');
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) loadAll();
  }, [isAuthenticated, loadAll]);

  // Documents still indexing after a reload keep updating.
  const pollingRef = useRef(new Set<string>());
  const patchDoc = (id: string, patch: Partial<DocumentItem>) =>
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const pollIndexing = useCallback(async (docId: string) => {
    if (pollingRef.current.has(docId)) return;
    pollingRef.current.add(docId);
    try {
      for (let i = 0; i < INDEX_POLL_MAX_TRIES; i++) {
        await new Promise((r) => setTimeout(r, INDEX_POLL_MS));
        if (!isMountedRef.current) return;
        try {
          const res = await authFetch(`/api/documents?id=${encodeURIComponent(docId)}`);
          if (res.status === 404) return; // deleted meanwhile
          const data = await readJson(res);
          if (!data.success) continue;
          const doc = documentFromWire(data.document);
          if (doc.status !== 'indexing') {
            patchDoc(docId, { status: doc.status, chunkCount: doc.chunkCount, error: doc.error });
            return;
          }
        } catch {}
      }
    } finally {
      pollingRef.current.delete(docId);
    }
  }, []);

  useEffect(() => {
    for (const d of documents) if (d.status === 'indexing') pollIndexing(d.id);
  }, [documents, pollIndexing]);

  // ---------------------------------------------------------------------------
  // Derived view data
  // ---------------------------------------------------------------------------

  const groupNameById = useMemo(
    () => new Map(groupRecords.map((g) => [g.id, g.name])),
    [groupRecords]
  );

  const documentsView = useMemo(() => {
    const cited = citationStatsByFile(logs);
    return documents.map((d) => {
      const s = cited.get(d.name);
      return {
        ...d,
        groups: (d.groupIds ?? []).map((id) => groupNameById.get(id)).filter((n): n is string => !!n),
        queryCount: s?.queries ?? 0,
        accuracy: s && s.queries > 0 ? `${Math.round((s.verified / s.queries) * 100)}%` : '—',
      };
    });
  }, [documents, logs, groupNameById]);

  const groups = useMemo(
    () =>
      groupRecords.map((g) => {
        const groupLogs = logs.filter((l) => l.groupId === g.id);
        return groupFromWire(g, {
          documentCount: documents.filter((d) => d.groupIds?.includes(g.id)).length,
          apiKeyCount: keyRecords.filter((k) => k.groupId === g.id).length,
          tokensUsed: groupLogs.reduce((sum, l) => sum + l.inputTokens + l.outputTokens, 0),
          totalSpend: groupLogs.reduce((sum, l) => sum + l.costUSD, 0),
        });
      }),
    [groupRecords, documents, keyRecords, logs]
  );

  const apiKeys = useMemo(() => keyRecords.map((k) => apiKeyFromWire(k)), [keyRecords]);
  const chats = useMemo(() => logs.map(chatFromLog), [logs]);
  const usage = useMemo(() => usageFromLogs(logs), [logs]);
  const analytics = useMemo(() => analyticsFromLogs(logs), [logs]);

  // ---------------------------------------------------------------------------
  // Selection
  // ---------------------------------------------------------------------------

  const handleSelectDoc = (id: string | null) => {
    updateSearch(id ? { doc: id, group: undefined, tab: undefined } : { doc: undefined });
  };

  const handleSelectGroup = (id: string | null, tab: GroupTab = 'docs') => {
    updateSearch(
      id
        ? { group: id, tab: tab === 'docs' ? undefined : tab, doc: undefined }
        : { group: undefined, tab: undefined }
    );
  };

  // Once data has loaded, drop URL selections that no longer exist (deleted, or another account's).
  useEffect(() => {
    if (!hasLoaded) return;
    const patch: Partial<KnowledgeSearch> = {};
    if (search.group && !groupRecords.some((g) => g.id === search.group)) {
      patch.group = undefined;
      patch.tab = undefined;
    }
    // Upload placeholders only exist locally until the server responds.
    if (search.doc && !search.doc.startsWith('upload-') && !documents.some((d) => d.id === search.doc)) {
      patch.doc = undefined;
    }
    if (Object.keys(patch).length > 0) updateSearch(patch, true);
  }, [hasLoaded, search.group, search.doc, groupRecords, documents, updateSearch]);

  /** Runs a write; if the server rejects it, re-sync the page from the database. */
  const persist = async (request: Promise<Response>) => {
    try {
      const data = await readJson(await request);
      if (!data.success) {
        console.warn('Save failed:', data.error);
        await loadAll();
      }
      return data;
    } catch (err) {
      console.warn('Save failed:', err);
      await loadAll();
      return { success: false };
    }
  };

  // ---------------------------------------------------------------------------
  // Documents
  // ---------------------------------------------------------------------------

  const handleDeleteDoc = async (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (searchRef.current.doc === id) updateSearch({ doc: undefined });
    // Placeholders that never reached the server only need local removal.
    if (id.startsWith('upload-')) return;
    await persist(authFetch(`/api/documents?id=${encodeURIComponent(id)}`, { method: 'DELETE' }));
  };

  const handleUpdateDoc = async (updated: DocumentItem) => {
    const current = documents.find((d) => d.id === updated.id);
    if (!current) return;
    patchDoc(updated.id, { name: updated.name, tags: updated.tags });
    await persist(
      authFetch('/api/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: updated.id, name: updated.name, tags: updated.tags }),
      })
    );
  };

  const handleReindexDoc = async (id: string) => {
    patchDoc(id, { status: 'indexing', error: undefined });
    const data = await persist(
      authFetch('/api/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'reindex' }),
      })
    );
    if (data.success) pollIndexing(id);
  };

  /** Used by the alternate variants, which build the item themselves. */
  const handleAddDocument = async (newDoc: DocumentItem) => {
    setDocuments((prev) => [newDoc, ...prev]);
    const data = await persist(
      authFetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDoc.name,
          content: newDoc.content,
          fileType: newDoc.format === 'md' ? 'text/markdown' : newDoc.format === 'pdf' ? 'application/pdf' : 'text/plain',
          groupId: selectedGroupId ?? undefined,
        }),
      })
    );
    if (data.success && data.document) {
      const stored = documentFromWire(data.document);
      setDocuments((prev) => prev.map((d) => (d.id === newDoc.id ? stored : d)));
      if (searchRef.current.doc === newDoc.id) updateSearch({ doc: stored.id }, true);
    }
  };

  // Upload: show and select a placeholder immediately; the server extracts PDF
  // text and stores the document, and Convex indexes it in the background.
  const handleUploadFile = async (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    // PDFs are never linked to a group automatically. Other files go into the
    // group being viewed, if any.
    const targetGroupId = !isPdf && selectedGroupId ? selectedGroupId : undefined;

    const tempId = `upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setDocuments((prev) => [
      {
        id: tempId,
        name: file.name,
        format: formatOf(file.name, file.type),
        sizeBytes: file.size,
        sizeFormatted: formatSize(file.size),
        lineCount: 0,
        uploadedAt: 'Just now',
        queryCount: 0,
        accuracy: '—',
        groups: [],
        groupIds: targetGroupId ? [targetGroupId] : [],
        tags: [],
        content: '',
        status: 'extracting',
      },
      ...prev,
    ]);
    handleSelectDoc(tempId);

    try {
      const form = new FormData();
      form.append('file', file);
      if (targetGroupId) form.append('groupId', targetGroupId);

      const data = await readJson(await authFetch('/api/documents', { method: 'POST', body: form }));
      if (!isMountedRef.current) return;
      if (!data.success || !data.document) {
        patchDoc(tempId, { status: 'error', error: data.error || 'Upload failed.' });
        return;
      }
      const stored = documentFromWire(data.document);
      setDocuments((prev) => prev.map((d) => (d.id === tempId ? stored : d)));
      // Keep the selection on the uploaded doc even though its id changed.
      if (searchRef.current.doc === tempId) updateSearch({ doc: stored.id }, true);
    } catch (err) {
      if (!isMountedRef.current) return;
      patchDoc(tempId, {
        status: 'error',
        error: err instanceof Error ? err.message : 'Upload failed. Check your connection and try again.',
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Groups
  // ---------------------------------------------------------------------------

  const handleUnlinkDoc = async (groupId: string, docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, groupIds: (d.groupIds ?? []).filter((id) => id !== groupId) } : d))
    );
    await persist(
      authFetch('/api/groups', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unlink', groupId, documentId: docId }),
      })
    );
  };

  /** Attach existing library documents. Applied after the server confirms (it's all-or-nothing). */
  const handleAttachDocs = async (groupId: string, documentIds: string[]): Promise<AttachDocumentsResult> => {
    try {
      const data = await readJson(
        await authFetch('/api/groups', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'link', groupId, documentIds }),
        })
      );
      if (!data.success) return { ok: false, error: data.error || 'Could not attach the documents.' };
      const ids = new Set(documentIds);
      setDocuments((prev) =>
        prev.map((d) =>
          ids.has(d.id) && !(d.groupIds ?? []).includes(groupId)
            ? { ...d, groupIds: [...(d.groupIds ?? []), groupId] }
            : d
        )
      );
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not reach the server. Check your connection and try again.' };
    }
  };

  /** New group with default settings; opens it once the server has created it. */
  const handleCreateGroup = async (name: string, slug: string): Promise<CreateGroupResult> => {
    try {
      const data = await readJson(
        await authFetch('/api/groups', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, slug }),
        })
      );
      if (!data.success || !data.group) {
        return { ok: false, error: data.error || 'Could not create the group.' };
      }
      setGroupRecords((prev) => [...prev, data.group]);
      handleSelectGroup(data.group.id, 'docs');
      return { ok: true, groupId: data.group.id };
    } catch {
      return { ok: false, error: 'Could not reach the server. Check your connection and try again.' };
    }
  };

  /** Resolves true once the server has stored the settings. */
  const handleUpdateGroup = async (updated: GroupItem): Promise<boolean> => {
    const data = await persist(
      authFetch('/api/groups', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(groupSettingsBody(updated)),
      })
    );
    if (data.success && data.group) {
      setGroupRecords((prev) => prev.map((g) => (g.id === updated.id ? data.group : g)));
      return true;
    }
    return false;
  };

  const handleDeleteGroup = async (id: string) => {
    setGroupRecords((prev) => prev.filter((g) => g.id !== id));
    setKeyRecords((prev) => prev.filter((k) => k.groupId !== id));
    setLogs((prev) => prev.filter((l) => l.groupId !== id));
    setDocuments((prev) => prev.map((d) => ({ ...d, groupIds: (d.groupIds ?? []).filter((g) => g !== id) })));
    if (searchRef.current.group === id) updateSearch({ group: undefined, tab: undefined });
    await persist(authFetch(`/api/groups?id=${encodeURIComponent(id)}`, { method: 'DELETE' }));
  };

  // ---------------------------------------------------------------------------
  // Keys & chats
  // ---------------------------------------------------------------------------

  const handleAddApiKey = async (
    groupId: string,
    name: string,
    keyType: ApiKeyType = 'publishable'
  ): Promise<CreateApiKeyResult> => {
    try {
      const data = await readJson(
        await authFetch('/api/keys', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ groupId, name, keyType, allowedOrigins: ['*'] }),
        })
      );
      if (!data.success || !data.key || typeof data.rawKey !== 'string') {
        return { ok: false, error: data.error || 'Could not generate the key. Please try again.' };
      }
      // Only the masked record enters page state; the raw key goes straight to
      // the one-time reveal modal and is never stored here.
      setKeyRecords((prev) => [data.key, ...prev]);
      return { ok: true, rawKey: data.rawKey, displayKey: data.key.displayKey };
    } catch {
      return { ok: false, error: 'Could not reach the server. Check your connection and try again.' };
    }
  };

  const handleDeleteKey = async (id: string) => {
    setKeyRecords((prev) => prev.filter((k) => k.id !== id));
    await persist(authFetch(`/api/keys?id=${encodeURIComponent(id)}`, { method: 'DELETE' }));
  };

  const handleDeleteChat = async (id: string) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
    await persist(authFetch(`/api/query-logs?id=${encodeURIComponent(id)}`, { method: 'DELETE' }));
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (isLoading) return <WorkspaceLoading />;

  if (!isAuthenticated) return null;

  // The URL names a document or group, but the data to show it hasn't arrived. Keep the loading
  // screen instead of flashing the dashboard first. A failed load falls through to the page so
  // the error banner and its Retry button stay reachable.
  if ((search.doc || search.group) && !hasLoaded && !loadError) {
    return <WorkspaceLoading message="Loading your workspace" />;
  }

  return (
    <div className="relative w-full h-[calc(100dvh/var(--page-zoom,1))] overflow-hidden bg-neutral-100">
      {loadError && (
        <div
          role="alert"
          className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-full bg-neutral-900 text-white text-xs px-4 py-2 shadow-lg"
        >
          <span>{loadError}</span>
          <button onClick={loadAll} className="font-medium underline underline-offset-2 cursor-pointer">
            Retry
          </button>
        </div>
      )}
      <PureMonochrome
        key="variant-0"
        documents={documentsView}
        groups={groups}
        apiKeys={apiKeys}
        chats={chats}
        usage={usage}
        analytics={analytics}
        selectedDocId={selectedDocId}
        selectedGroupId={selectedGroupId}
        activeGroupTab={activeGroupTab}
        onSelectDoc={handleSelectDoc}
        onSelectGroup={handleSelectGroup}
        onDeleteDoc={handleDeleteDoc}
        onUnlinkDoc={handleUnlinkDoc}
        onDeleteGroup={handleDeleteGroup}
        onDeleteKey={handleDeleteKey}
        onDeleteChat={handleDeleteChat}
        onAddDocument={handleAddDocument}
        onUploadFile={handleUploadFile}
        onUpdateDoc={handleUpdateDoc}
        onReindexDoc={handleReindexDoc}
        onUpdateGroup={handleUpdateGroup}
        onAddApiKey={handleAddApiKey}
        onAttachDocs={handleAttachDocs}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  );
}
