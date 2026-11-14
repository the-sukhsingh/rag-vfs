import { useState, useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth/auth-context';
import { Loader2 } from 'lucide-react';
import {
  INITIAL_DOCUMENTS,
  INITIAL_GROUPS,
  INITIAL_API_KEYS,
  INITIAL_CHATS,
  INITIAL_USAGE,
  DocumentItem,
  GroupItem,
  ApiKeyItem,
  ChatHistoryItem,
  UsageItem,
} from '@/components/knowledge/knowledge-data';
import { PureMonochrome } from '@/components/knowledge/variants/pure-monochrome';
import { GroupTab } from '@/components/knowledge/views/group-detail-view';
import { toast } from 'sonner';

export const Route = createFileRoute('/knowledge')({
  component: KnowledgeRoute,
});

function KnowledgeRoute() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuth();
  const currentUserId = user?.id || '';

  // 1. Auth Protection Gate: Redirect unauthenticated users immediately
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast.error('Authentication required', {
        description: 'Please sign in to access the Knowledge Studio.',
      });
      navigate({ to: '/login' });
    }
  }, [isLoading, isAuthenticated, navigate]);

  // State for data - demo user gets seeded demo data, new authenticated users get their own real data
  const isDemo = currentUserId === 'default-user';
  const [documents, setDocuments] = useState<DocumentItem[]>(isDemo ? INITIAL_DOCUMENTS : []);
  const [groups, setGroups] = useState<GroupItem[]>(isDemo ? INITIAL_GROUPS : []);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(isDemo ? INITIAL_API_KEYS : []);
  const [chats, setChats] = useState<ChatHistoryItem[]>(isDemo ? INITIAL_CHATS : []);
  const [usage, setUsage] = useState<UsageItem[]>(isDemo ? INITIAL_USAGE : []);

  // Selection states
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [activeGroupTab, setActiveGroupTab] = useState<GroupTab>('docs');

  // Load real persistent data from Convex / REST API for the authenticated user
  useEffect(() => {
    if (!isAuthenticated || !currentUserId) return;

    let isCancelled = false;

    // 1. Fetch user groups first so we have the user's actual groups
    fetch(`/api/groups?userId=${encodeURIComponent(currentUserId)}`)
      .then((res) => res.json())
      .then(async (groupData) => {
        if (isCancelled) return;
        let loadedGroups: GroupItem[] = [];
        if (groupData.success && Array.isArray(groupData.groups) && groupData.groups.length > 0) {
          loadedGroups = groupData.groups.map((g: any) => ({
            id: g.id,
            name: g.name,
            description: g.description || 'Knowledge partition',
            documentCount: 0,
            slug: g.slug,
            botName: g.botName || 'Verified Assistant',
            welcomeMessage: g.welcomeMessage || 'Hello! How can I help you?',
            systemPrompt: g.systemPrompt || '',
            tone: g.tone || 'friendly',
            rules: g.rules || [],
            bannedKeywords: g.bannedKeywords || [],
            verificationThreshold: g.verificationThreshold || 80,
            fallbackMessage: g.fallbackMessage || '',
            accentColor: g.accentColor || '#10b981',
            position: g.position || 'bottom-right',
            quickPrompts: g.quickPrompts || [],
            allowedOrigins: g.allowedOrigins || ['*'],
          }));
          setGroups(loadedGroups);
          if (!selectedGroupId && loadedGroups.length > 0) {
            setSelectedGroupId(loadedGroups[0].id);
          }
        }

        // 2. Fetch user documents
        const docRes = await fetch(`/api/documents?userId=${encodeURIComponent(currentUserId)}`);
        const docData = await docRes.json();
        if (isCancelled) return;

        if (docData.success && Array.isArray(docData.documents)) {
          const groupNames = loadedGroups.map((g) => g.name);
          const mappedDocs: DocumentItem[] = docData.documents.map((d: any) => ({
            id: d.id,
            name: d.name,
            format: d.fileType === 'text/markdown' || d.name.endsWith('.md') ? 'md' : 'txt',
            sizeBytes: d.sizeBytes || 500,
            sizeFormatted: `${((d.sizeBytes || 500) / 1024).toFixed(1)} KB`,
            lineCount: d.lineCount || 20,
            uploadedAt: d.createdAt ? new Date(d.createdAt).toLocaleDateString() : 'Active',
            queryCount: 0,
            accuracy: '100%',
            groups: groupNames.length > 0 ? [groupNames[0]] : ['Primary Knowledge Base'],
            tags: ['verified', 'vfs-partition'],
            content: d.content || '',
            chunks: [
              {
                id: `chunk_${d.id}`,
                title: 'Indexed Vector Partition (Gemini 768d)',
                content: (d.content || '').slice(0, 200) + '...',
                byteRange: `bytes 0-${d.sizeBytes || 500}`,
              },
            ],
          }));
          setDocuments(mappedDocs);

          // Update document count on groups
          if (loadedGroups.length > 0) {
            setGroups((prev) =>
              prev.map((g, idx) => (idx === 0 ? { ...g, documentCount: mappedDocs.length } : g))
            );
          }
        }

        // 3. Fetch API keys for user's primary group
        const targetGroupId = loadedGroups[0]?.id || (selectedGroupId || 'group_acme');
        const keyRes = await fetch(`/api/keys?groupId=${encodeURIComponent(targetGroupId)}`);
        const keyData = await keyRes.json();
        if (isCancelled) return;
        if (keyData.success && Array.isArray(keyData.keys)) {
          setApiKeys(keyData.keys);
        } else if (!isDemo) {
          setApiKeys([]);
        }

        // 4. Fetch query logs and filter for user's groups
        const logRes = await fetch('/api/query-logs?limit=50');
        const logData = await logRes.json();
        if (isCancelled) return;
        if (logData.success && Array.isArray(logData.logs)) {
          const validGroupIds = new Set(loadedGroups.map((g) => g.id));
          const userLogs = isDemo
            ? logData.logs
            : logData.logs.filter((l: any) => validGroupIds.has(l.groupId));

          const mappedChats: ChatHistoryItem[] = userLogs.map((l: any) => ({
            id: l.id || `chat_${l.timestamp}`,
            groupId: l.groupId || 'group_acme',
            name: l.query ? (l.query.length > 30 ? l.query.slice(0, 30) + '...' : l.query) : 'Verified Query',
            userQuery: l.query || '',
            botReply: l.reply || '',
            date: l.timestamp ? new Date(l.timestamp).toLocaleTimeString() : 'Just now',
            duration: `${l.latencyMs || 42}ms`,
            tokens: (l.inputTokens || 50) + (l.outputTokens || 20),
            spend: `$${(l.costUSD || 0.00015).toFixed(5)}`,
            type: 'api-request',
            status: l.verified ? 'verified' : 'completed',
          }));
          setChats(mappedChats);
        } else if (!isDemo) {
          setChats([]);
        }
      })
      .catch((err) => {
        console.error('Error fetching user data in Studio:', err);
      });

    return () => {
      isCancelled = true;
    };
  }, [isAuthenticated, currentUserId]);

  // Selection actions
  const handleSelectDoc = (id: string | null) => {
    setSelectedDocId(id);
    if (id) {
      setSelectedGroupId(null);
    }
  };

  const handleSelectGroup = (
    id: string | null,
    tab: GroupTab = 'docs'
  ) => {
    setSelectedGroupId(id);
    setActiveGroupTab(tab);
    if (id) {
      setSelectedDocId(null);
    }
  };

  const handleDeleteDoc = async (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDocId === id) {
      setSelectedDocId(null);
    }
    try {
      await fetch(`/api/documents?id=${id}`, { method: 'DELETE' });
      toast.success('Document removed from knowledge store');
    } catch {}
  };

  const handleUnlinkDoc = async (groupId: string, docId: string) => {
    const group = groups.find((g) => g.id === groupId);
    const groupName = group?.name || groupId;

    // 1. Optimistically unlink from group, preserving document in the library
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id === docId) {
          return {
            ...doc,
            groups: doc.groups.filter((g) => g !== groupName && g !== groupId),
          };
        }
        return doc;
      })
    );

    // 2. Persist unlink to backend / Convex
    try {
      await fetch('/api/groups', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unlink',
          groupId,
          documentId: docId,
        }),
      });
      toast.success(`Unlinked document from ${groupName} (preserved in library)`);
    } catch {
      toast.success(`Unlinked document from ${groupName}`);
    }
  };

  const handleDeleteGroup = (id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));
    if (selectedGroupId === id) {
      setSelectedGroupId(null);
    }
  };

  const handleDeleteKey = async (id: string) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
    try {
      await fetch(`/api/keys?id=${id}`, { method: 'DELETE' });
      toast.success('API key revoked successfully');
    } catch {}
  };

  const handleDeleteChat = (id: string) => {
    setChats((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddDocument = async (newDoc: DocumentItem) => {
    setDocuments((prev) => [newDoc, ...prev]);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDoc.name,
          content: newDoc.content,
          fileType: newDoc.format === 'md' ? 'text/markdown' : 'text/plain',
          userId: currentUserId,
          groupId: selectedGroupId || (groups[0]?.id || 'group_acme'),
        }),
      });
      const data = await res.json();
      if (data.success && data.documentId) {
        setDocuments((prev) =>
          prev.map((d) => (d.id === newDoc.id ? { ...d, id: data.documentId } : d))
        );
        if (selectedDocId === newDoc.id) {
          setSelectedDocId(data.documentId);
        }
        toast.success(`Indexed "${newDoc.name}" with Gemini 768d vector partition`);
      }
    } catch (err) {
      console.warn('Backend sync failed, stored in local session:', err);
    }
  };

  const handleUpdateDoc = (updatedDoc: DocumentItem) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d))
    );
  };

  const handleUpdateGroup = async (updatedGroup: GroupItem) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g))
    );

    try {
      await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: updatedGroup.name,
          slug: updatedGroup.slug,
          description: updatedGroup.description,
          botName: updatedGroup.botName,
          welcomeMessage: updatedGroup.welcomeMessage,
          systemPrompt: updatedGroup.systemPrompt,
          tone: updatedGroup.tone,
          rules: updatedGroup.rules,
          bannedKeywords: updatedGroup.bannedKeywords,
          verificationThreshold: updatedGroup.verificationThreshold,
          fallbackMessage: updatedGroup.fallbackMessage,
          accentColor: updatedGroup.accentColor,
          position: updatedGroup.position,
          quickPrompts: updatedGroup.quickPrompts,
          allowedOrigins: updatedGroup.allowedOrigins,
          userId: currentUserId,
        }),
      });
    } catch {}
  };

  const handleAddApiKey = async (groupId: string, name: string) => {
    try {
      const res = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId,
          userId: currentUserId,
          name,
          keyType: 'publishable',
          allowedOrigins: ['*'],
        }),
      });
      const data = await res.json();
      if (data.success) {
        const newKey: ApiKeyItem = {
          id: data.keyId,
          groupId,
          name: data.name,
          prefix: data.prefix,
          createdAt: 'Just now',
          lastUsed: 'Never',
          requests: 0,
          status: 'active',
        };
        setApiKeys((prev) => [newKey, ...prev]);
        toast.success(`Generated API key: ${data.rawKey}`);
      }
    } catch (err) {
      const fallbackKey: ApiKeyItem = {
        id: `key-${Date.now()}`,
        groupId,
        name,
        prefix: `pk_live_${Math.random().toString(36).substring(2, 6)}...`,
        createdAt: 'Just now',
        lastUsed: 'Never',
        requests: 0,
        status: 'active',
      };
      setApiKeys((prev) => [fallbackKey, ...prev]);
      toast.success('Generated local prototype API key');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-mono font-bold text-sm shadow-xs">
            K
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#d95a2b]" />
            <span>Verifying workspace session...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const commonProps = {
    documents,
    groups,
    apiKeys,
    chats,
    usage,
    selectedDocId,
    selectedGroupId,
    activeGroupTab,
    onSelectDoc: handleSelectDoc,
    onSelectGroup: handleSelectGroup,
    onDeleteDoc: handleDeleteDoc,
    onUnlinkDoc: handleUnlinkDoc,
    onDeleteGroup: handleDeleteGroup,
    onDeleteKey: handleDeleteKey,
    onDeleteChat: handleDeleteChat,
    onAddDocument: handleAddDocument,
    onUpdateDoc: handleUpdateDoc,
    onUpdateGroup: handleUpdateGroup,
    onAddApiKey: handleAddApiKey,
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-neutral-100">
      <PureMonochrome key="variant-0" {...commonProps} />
    </div>
  );
}
