import { useState, useEffect } from 'react';
import { Plus, Check, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { GroupPromptSection } from '@/components/knowledge/group-prompt';
import { GroupKeysSection } from '@/components/knowledge/group-keys';
import { GroupMetricsSection } from '@/components/knowledge/group-metrics';
import { toast } from 'sonner';

export interface GroupItem {
  id: string;
  name: string;
  slug: string;
  botName: string;
  tone: string;
  systemPrompt: string;
  rules: string[];
  fallbackMessage: string;
  minConfidence: number;
  allowedOrigins?: string[];
  documentIds?: string[];
}

export function GroupsSection() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [allDocs, setAllDocs] = useState<Array<{ id: string; name: string }>>([]);

  // Create Group Dialog state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupSlug, setNewGroupSlug] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups');
      const data = await res.json();
      if (data.success && data.groups && data.groups.length > 0) {
        setGroups(data.groups);
        if (!selectedGroupId) {
          setSelectedGroupId(data.groups[0].id);
        }
      }
    } catch {}
  };

  const fetchDocs = async () => {
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.success && data.documents) {
        setAllDocs(data.documents);
      }
    } catch {}
  };

  useEffect(() => {
    fetchGroups();
    fetchDocs();
  }, []);

  const currentGroup = groups.find((g) => g.id === selectedGroupId) || groups[0] || {
    id: 'grp_acme',
    name: 'Acme Cloud SaaS',
    slug: 'acme-saas',
    botName: 'Acme Verified Assistant',
    tone: 'friendly',
    systemPrompt: 'You are an AI support bot grounded in verified markdown documents.',
    rules: ['Always cite line numbers.', 'Never offer discounts beyond official tier pricing.'],
    fallbackMessage: 'I cannot verify this information in our documentation.',
    minConfidence: 80,
    allowedOrigins: ['https://example.com', 'localhost:3000'],
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !newGroupSlug.trim()) return;

    setIsCreating(true);
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          name: newGroupName,
          slug: newGroupSlug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Group "${newGroupName}" created.`);
        setNewGroupName('');
        setNewGroupSlug('');
        setIsCreateOpen(false);
        fetchGroups();
      } else {
        toast.error(data.error || 'Failed to create group');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateGroupData = (updated: Partial<GroupItem>) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === currentGroup.id ? { ...g, ...updated } : g))
    );
  };

  return (
    <div className="space-y-6">
      {/* Group selector header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-base font-semibold text-foreground">Bot Workspaces</h2>
          <p className="text-xs text-muted-foreground">
            Multi-tenant isolated bot configurations with independent guardrails, keys, and metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Group switch buttons */}
          <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-md">
            {groups.map((g) => (
              <Button
                key={g.id}
                variant={g.id === currentGroup.id ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setSelectedGroupId(g.id)}
                className="h-7 text-xs px-2.5 font-medium"
              >
                {g.name}
              </Button>
            ))}
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsCreateOpen(true)}
            className="h-8 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            New Group
          </Button>
        </div>
      </div>

      {/* Scope: Attached documents */}
      <div className="p-3.5 rounded-lg bg-muted/20 space-y-2">
        <div className="text-xs font-semibold text-foreground flex items-center justify-between">
          <span>Mounted Documents Scope</span>
          <span className="text-[11px] text-muted-foreground font-mono">
            {allDocs.length} available files
          </span>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          {allDocs.map((doc) => (
            <label
              key={doc.id || doc.name}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer font-mono"
            >
              <Checkbox defaultChecked className="h-3.5 w-3.5" />
              <span>{doc.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Group Management Tabs */}
      <Tabs defaultValue="prompt" className="w-full">
        <TabsList className="bg-transparent p-0 gap-1 h-8 border-b border-border w-full justify-start rounded-none">
          <TabsTrigger
            value="prompt"
            className="text-xs h-8 px-3 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium"
          >
            Personalization & Guardrails
          </TabsTrigger>
          <TabsTrigger
            value="keys"
            className="text-xs h-8 px-3 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium"
          >
            API Credentials
          </TabsTrigger>
          <TabsTrigger
            value="metrics"
            className="text-xs h-8 px-3 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium"
          >
            Spend & Usage Metrics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="prompt">
          <GroupPromptSection
            group={currentGroup}
            onUpdate={handleUpdateGroupData}
          />
        </TabsContent>

        <TabsContent value="keys">
          <GroupKeysSection
            group={currentGroup}
            onUpdateOrigins={(origins) => handleUpdateGroupData({ allowedOrigins: origins })}
          />
        </TabsContent>

        <TabsContent value="metrics">
          <GroupMetricsSection group={currentGroup} />
        </TabsContent>
      </Tabs>

      {/* Create Group Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">Create Bot Group</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateGroup} className="space-y-3 pt-2">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Group Name</label>
              <Input
                value={newGroupName}
                onChange={(e) => {
                  setNewGroupName(e.target.value);
                  if (!newGroupSlug) {
                    setNewGroupSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'));
                  }
                }}
                placeholder="e.g. Developer Docs Support"
                className="text-xs h-8"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Slug Identifier</label>
              <Input
                value={newGroupSlug}
                onChange={(e) => setNewGroupSlug(e.target.value)}
                placeholder="developer-docs"
                className="text-xs font-mono h-8"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateOpen(false)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isCreating || !newGroupName || !newGroupSlug}
                className="text-xs h-8"
              >
                {isCreating ? 'Creating...' : 'Create Group'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

