import { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  Layers,
  Plus,
  ShieldAlert,
  Bot,
  Key,
  Check,
  ExternalLink,
  Trash2,
  FileText,
  ArrowLeft,
  Settings,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
  const [systemPrompt, setSystemPrompt] = useState(
    'You are a verified customer support assistant. Answer accurately using cited source documents.'
  );
  const [tone, setTone] = useState<'professional' | 'friendly' | 'concise' | 'technical'>('friendly');
  const [ruleInput, setRuleInput] = useState('');
  const [rules, setRules] = useState<string[]>([
    'Always cite exact file names and line numbers for pricing.',
    'Never promise discounts beyond official tiers.',
  ]);
  const [threshold, setThreshold] = useState<number>(80);
  const [fallbackMessage, setFallbackMessage] = useState(
    'I could not find official policy on that specific topic.'
  );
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
          bannedKeywords: ['bypass', 'jailbreak'],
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
              <DialogDescription className="text-xs">
                Set up a custom bot persona, tone, zero-hallucination guardrail rules, and domain origin restrictions.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateGroup} className="space-y-4 pt-2 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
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
                <div className="space-y-1.5">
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
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">Bot Display Name</label>
                  <Input
                    placeholder="CryptoDex Verified Bot"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">Tone</label>
                  <Select value={tone} onValueChange={(val: any) => setTone(val)}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Select tone" />
                    </SelectTrigger>
                    <SelectContent className="font-sans text-xs">
                      <SelectItem value="friendly">Friendly & Helpful</SelectItem>
                      <SelectItem value="professional">Professional & Formal</SelectItem>
                      <SelectItem value="concise">Concise & Direct</SelectItem>
                      <SelectItem value="technical">Technical & Detailed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">Welcome Greeting</label>
                <Input
                  placeholder="Hello! How can I assist you with trading rules?"
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">System Prompt (Base Instructions)</label>
                <Textarea
                  rows={3}
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>

              <Separator />

              {/* Custom Behavioral Rules */}
              <div className="space-y-2">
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
                    Add Rule
                  </Button>
                </div>
                <ScrollArea className="h-24 rounded-md border border-border p-2">
                  <div className="space-y-1">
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
                </ScrollArea>
              </div>

              <Separator />

              {/* Verification Threshold Slider & Color */}
              <div className="grid grid-cols-2 gap-4 items-center">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-foreground">Verification Threshold</label>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {threshold}% match
                    </Badge>
                  </div>
                  <Slider
                    min={50}
                    max={100}
                    step={5}
                    value={[threshold]}
                    onValueChange={(val) => setThreshold(val[0])}
                  />
                </div>
                <div className="space-y-1.5">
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

              <div className="space-y-1.5">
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
                className={`cursor-pointer transition ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-950/20 shadow-sm'
                    : 'border-border bg-card/60 hover:border-border/80'
                }`}
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: g.accentColor || '#10b981' }}
                      />
                      {g.name}
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-[10px] uppercase">
                      {g.tone}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs line-clamp-1 mt-1">
                    {g.description || g.botName}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/80">
                    <span>Slug: {g.slug}</span>
                    <span className="text-emerald-400">{g.rules?.length || 0} Rules</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Right Columns: Group Personalization & Doc Mounting Checklist */}
        {selectedGroup && (
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg font-bold text-foreground">
                        {selectedGroup.name}
                      </CardTitle>
                      <Badge variant="secondary" className="font-mono text-xs">
                        {selectedGroup.slug}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs mt-1">
                      Persona: <strong className="text-foreground">{selectedGroup.botName}</strong> • Tone:{' '}
                      <strong className="text-foreground capitalize">{selectedGroup.tone}</strong>
                    </CardDescription>
                  </div>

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
              </CardHeader>

              <CardContent className="space-y-6">
                <Separator />

                {/* Document Mounting Checklist */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-500" />
                      Mounted Documents in this Group
                    </span>
                    <Badge variant="outline" className="text-xs font-mono">
                      {groupDocIds.size} of {allDocs.length} files mounted
                    </Badge>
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

                <Separator />

                {/* Behavioral Rules Preview */}
                <div className="space-y-2">
                  <div className="font-semibold text-xs uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                    Active Behavioral Rules ({selectedGroup.rules?.length || 0})
                  </div>
                  <div className="space-y-1.5 font-mono text-xs">
                    {selectedGroup.rules && selectedGroup.rules.length > 0 ? (
                      selectedGroup.rules.map((rule, idx) => (
                        <div key={idx} className="p-2.5 rounded bg-muted/40 border border-border text-foreground">
                          {idx + 1}. {rule}
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground italic text-xs">No custom rules added.</div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* API Key Generation Box */}
                <div className="space-y-3">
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
                    <div className="p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-xs font-mono flex items-center justify-between">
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
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
