import { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  Layers,
  Plus,
  ShieldAlert,
  Bot,
  Sliders,
  Sparkles,
  Key,
  Check,
  Copy,
  ExternalLink,
  Trash2,
  FileText,
  Palette,
  Globe,
  ArrowLeft,
  Settings,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { generateApiKey } from '@/lib/auth/key-generator';

export const Route = createFileRoute('/groups')({
  component: GroupsPage,
});

interface GroupItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  botName: string;
  welcomeMessage: string;
  systemPrompt: string;
  tone: 'professional' | 'friendly' | 'concise' | 'technical';
  rules: string[];
  bannedKeywords: string[];
  verificationThreshold: number;
  fallbackMessage: string;
  accentColor: string;
  position: 'bottom-right' | 'bottom-left';
  quickPrompts: string[];
  allowedOrigins: string[];
}

interface DocItem {
  id: string;
  name: string;
}

function GroupsPage() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<GroupItem | null>(null);
  const [allDocs, setAllDocs] = useState<DocItem[]>([]);
  const [groupDocIds, setGroupDocIds] = useState<Set<string>>(new Set());

  // Create Group Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [botName, setBotName] = useState('Acme Verified Bot');
  const [welcomeMessage, setWelcomeMessage] = useState('Hi there! How can I help you today?');
  const [systemPrompt, setSystemPrompt] = useState('You are a verified customer support assistant. Answer accurately using cited source documents.');
  const [tone, setTone] = useState<'professional' | 'friendly' | 'concise' | 'technical'>('friendly');
  const [ruleInput, setRuleInput] = useState('');
  const [rules, setRules] = useState<string[]>([
    'Always cite exact file names and line numbers for pricing.',
    'Never promise discounts beyond official tiers.',
  ]);
  const [bannedInput, setBannedInput] = useState('');
  const [bannedKeywords, setBannedKeywords] = useState<string[]>(['bypass', 'jailbreak']);
  const [threshold, setThreshold] = useState<number>(80);
  const [fallbackMessage, setFallbackMessage] = useState('I could not find official policy on that specific topic.');
  const [accentColor, setAccentColor] = useState<string>('#10b981');
  const [allowedOrigins, setAllowedOrigins] = useState<string>('*');

  // API Key Generation State
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups');
      const data = await res.json();
      if (data.success && data.groups) {
        setGroups(data.groups);
        if (data.groups.length > 0 && !selectedGroup) {
          setSelectedGroup(data.groups[0]);
          loadGroupDocs(data.groups[0].id);
        }
      }
    } catch {}
  };

  const fetchAllDocs = async () => {
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.success && data.documents) {
        setAllDocs(data.documents);
      }
    } catch {}
  };

  const loadGroupDocs = async (groupId: string) => {
    try {
      const res = await fetch(`/api/documents?groupId=${groupId}`);
      const data = await res.json();
      if (data.success && data.documents) {
        setGroupDocIds(new Set(data.documents.map((d: any) => d.id)));
      }
    } catch {}
  };

  useEffect(() => {
    fetchGroups();
    fetchAllDocs();
  }, []);

  const handleSelectGroup = (g: GroupItem) => {
    setSelectedGroup(g);
    loadGroupDocs(g.id);
  };

  const handleToggleDocLink = async (docId: string) => {
    if (!selectedGroup) return;
    const isLinked = groupDocIds.has(docId);
    const action = isLinked ? 'unlink' : 'link';

    try {
      const res = await fetch('/api/groups', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          groupId: selectedGroup.id,
          documentId: docId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setGroupDocIds((prev) => {
          const next = new Set(prev);
          if (isLinked) next.delete(docId);
          else next.add(docId);
          return next;
        });
        toast.success(isLinked ? 'Unlinked document from group.' : 'Mounted document into group VFS!');
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleAddRule = () => {
    if (!ruleInput.trim()) return;
    setRules((prev) => [...prev, ruleInput.trim()]);
    setRuleInput('');
  };

  const handleRemoveRule = (index: number) => {
    setRules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddBanned = () => {
    if (!bannedInput.trim()) return;
    setBannedKeywords((prev) => [...prev, bannedInput.trim()]);
    setBannedInput('');
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      toast.error('Name and slug are required');
      return;
    }

    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug,
          botName,
          welcomeMessage,
          systemPrompt,
          tone,
          rules,
          bannedKeywords,
          verificationThreshold: threshold,
          fallbackMessage,
          accentColor,
          position: 'bottom-right',
          quickPrompts: ['Refund policy?', 'Pricing tiers?'],
          allowedOrigins: allowedOrigins.split(',').map((s) => s.trim()),
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(`Created knowledge group "${name}"!`);
        setIsCreateOpen(false);
        fetchGroups();
      } else {
        toast.error(data.error);
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleGenerateKey = async (type: 'publishable' | 'secret') => {
    const key = await generateApiKey(type);
    setGeneratedKey(key.rawKey);
    toast.success(`Generated new ${type} key!`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Layers className="w-6 h-6 text-indigo-400" />
            Bot Groups & Personalization
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Create multi-tenant chatbot groups with custom personas, tone, behavioral guardrails, and assign knowledge docs.
          </p>
        </div>

        {/* Create Group Modal */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 font-mono text-xs">
              <Plus className="w-4 h-4" />
              Create Bot Group
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto font-sans">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <Bot className="w-5 h-5 text-indigo-400" />
                Configure New Bot Group
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleCreateGroup} className="space-y-4 pt-2 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Group Name</label>
                  <Input
                    placeholder="CryptoDex Exchange"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!slug) setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                    }}
                    className="text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Slug / ID</label>
                  <Input
                    placeholder="cryptodex"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                    className="text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Bot Display Name</label>
                  <Input
                    placeholder="CryptoDex Verified Bot"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Tone</label>
                  <select
                    value={tone}
                    onChange={(e: any) => setTone(e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs"
                  >
                    <option value="friendly">Friendly & Helpful</option>
                    <option value="professional">Professional & Formal</option>
                    <option value="concise">Concise & Direct</option>
                    <option value="technical">Technical & Detailed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Welcome Greeting</label>
                <Input
                  placeholder="Hello! How can I assist you with trading rules?"
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">System Prompt (Base Instructions)</label>
                <Textarea
                  rows={3}
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>

              {/* Custom Behavioral Rules */}
              <div className="space-y-2 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-foreground flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                    Custom Guardrail Rules ({rules.length})
                  </label>
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Never offer financial advice on meme coins."
                    value={ruleInput}
                    onChange={(e) => setRuleInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddRule())}
                    className="text-xs"
                  />
                  <Button type="button" size="sm" onClick={handleAddRule} variant="outline" className="text-xs">
                    Add
                  </Button>
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {rules.map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-1.5 rounded bg-muted/40 text-xs font-mono">
                      <span>• {r}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveRule(i)}
                        className="h-5 w-5 text-muted-foreground hover:text-rose-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Banned Keywords & Threshold */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Verification Threshold</label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={50}
                      max={100}
                      value={threshold}
                      onChange={(e) => setThreshold(parseInt(e.target.value) || 80)}
                      className="text-xs font-mono w-20"
                    />
                    <span className="text-muted-foreground text-[11px]">% match required</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Accent Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-8 h-8 rounded border border-input cursor-pointer"
                    />
                    <span className="font-mono text-xs">{accentColor}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Allowed Domain Origins (CORS Whitelist)</label>
                <Input
                  placeholder="https://example.com, https://app.example.com, *"
                  value={allowedOrigins}
                  onChange={(e) => setAllowedOrigins(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>

              <Button type="submit" className="w-full text-xs font-mono mt-4">
                Create & Save Group
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Main Grid: Left Group Selector, Right Group Details & Doc Assignment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Group Cards */}
        <div className="space-y-3">
          <div className="text-xs font-semibold text-foreground uppercase tracking-wider font-mono">
            Active Groups ({groups.length})
          </div>

          {groups.map((g) => {
            const isSelected = selectedGroup?.id === g.id;
            return (
              <Card
                key={g.id}
                onClick={() => handleSelectGroup(g)}
                className={`p-4 cursor-pointer transition space-y-2 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-950/20'
                    : 'border-border bg-card/60 hover:border-border/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-foreground flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: g.accentColor || '#10b981' }}
                    />
                    {g.name}
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px] uppercase">
                    {g.tone}
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground line-clamp-1">{g.description || g.botName}</div>

                <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-border">
                  <span>Slug: {g.slug}</span>
                  <span className="text-emerald-400">{g.rules?.length || 0} Rules</span>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Right Columns: Group Personalization & Doc Mounting Checklist */}
        {selectedGroup && (
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border shadow-sm p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-foreground">{selectedGroup.name}</h2>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {selectedGroup.slug}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Persona: <strong className="text-foreground">{selectedGroup.botName}</strong> • Tone:{' '}
                    <strong className="text-foreground capitalize">{selectedGroup.tone}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`/embed?workspaceId=${selectedGroup.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="outline" className="gap-1.5 font-mono text-xs">
                      <ExternalLink className="w-3.5 h-3.5" />
                      Test Widget ↗
                    </Button>
                  </a>
                </div>
              </div>

              {/* Document Mounting Checklist */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-500" />
                    Mounted Documents in this Group
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    {groupDocIds.size} of {allDocs.length} files mounted
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">
                  Check or uncheck documents below to mount them directly into this bot’s in-memory VFS sandbox:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {allDocs.map((doc) => {
                    const isLinked = groupDocIds.has(doc.id);
                    return (
                      <div
                        key={doc.id}
                        onClick={() => handleToggleDocLink(doc.id)}
                        className={`p-3 rounded-lg border text-xs cursor-pointer transition flex items-center justify-between ${
                          isLinked
                            ? 'border-emerald-500 bg-emerald-950/20 text-emerald-300'
                            : 'border-border bg-muted/30 text-muted-foreground hover:border-border/80 hover:text-foreground'
                        }`}
                      >
                        <div className="font-mono flex items-center gap-2">
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                              isLinked
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-muted-foreground'
                            }`}
                          >
                            {isLinked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span>{doc.name}</span>
                        </div>
                        <Badge variant={isLinked ? 'default' : 'outline'} className="text-[10px] font-mono">
                          {isLinked ? 'Mounted' : 'Available'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Behavioral Rules Preview */}
              <div className="space-y-2 pt-4 border-t border-border">
                <div className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-500" />
                  Active Behavioral Rules ({selectedGroup.rules?.length || 0})
                </div>
                <div className="space-y-1.5 font-mono text-xs">
                  {selectedGroup.rules && selectedGroup.rules.length > 0 ? (
                    selectedGroup.rules.map((rule, idx) => (
                      <div key={idx} className="p-2 rounded bg-muted/40 border border-border text-foreground">
                        {idx + 1}. {rule}
                      </div>
                    ))
                  ) : (
                    <div className="text-muted-foreground italic text-xs">No custom rules added.</div>
                  )}
                </div>
              </div>

              {/* API Key Generation Box */}
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
                    <Key className="w-4 h-4 text-indigo-400" />
                    API Credentials
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleGenerateKey('publishable')}
                      className="h-7 text-xs font-mono"
                    >
                      + Publishable Key (pk_...)
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleGenerateKey('secret')}
                      className="h-7 text-xs font-mono"
                    >
                      + Secret Key (sk_...)
                    </Button>
                  </div>
                </div>

                {generatedKey && (
                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-xs font-mono flex items-center justify-between">
                    <div>
                      <span className="text-emerald-400">Newly Generated Key: </span>
                      <code className="text-white font-bold">{generatedKey}</code>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedKey);
                        toast.success('Copied API key to clipboard!');
                      }}
                      className="h-7 px-2 text-xs"
                    >
                      Copy Key
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
