import { useState } from 'react';
import { Copy, Check, Plus, Trash2, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface GroupData {
  id: string;
  slug: string;
  allowedOrigins?: string[];
}

interface GroupKeysProps {
  group: GroupData;
  onUpdateOrigins?: (origins: string[]) => void;
}

export function GroupKeysSection({ group, onUpdateOrigins }: GroupKeysProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [origins, setOrigins] = useState(
    (group.allowedOrigins && group.allowedOrigins.join(', ')) || 'https://example.com, localhost:3000'
  );
  const [isSavingOrigins, setIsSavingOrigins] = useState(false);

  // Generate Key Dialog state
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);

  const publishableKey = `pk_live_${group.slug}_demo99`;
  const secretKey = `sk_live_${group.slug}_sec77`;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveOrigins = async () => {
    setIsSavingOrigins(true);
    const parsedOrigins = origins
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          id: group.id,
          allowedOrigins: parsedOrigins,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Allowed domain origins updated.');
        if (onUpdateOrigins) onUpdateOrigins(parsedOrigins);
      } else {
        toast.error(data.error || 'Failed to update origins');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSavingOrigins(false);
    }
  };

  const handleGenerateKey = () => {
    if (!keyName.trim()) return;
    const randomHex = Math.random().toString(36).substring(2, 12);
    const newKey = `pk_live_${group.slug}_${randomHex}`;
    setGeneratedKey(newKey);
    toast.success(`Generated new key: ${keyName}`);
  };

  return (
    <div className="space-y-6 pt-2">
      {/* Existing API Keys */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-foreground">Active API Credentials</h3>
            <p className="text-[11px] text-muted-foreground">
              Used to authorize widget embeds and server-side chat requests.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setGeneratedKey(null);
              setKeyName('');
              setIsGenerateOpen(true);
            }}
            className="h-7 text-xs gap-1.5"
          >
            <Plus className="w-3 h-3" />
            Create Key
          </Button>
        </div>

        {/* Publishable Key */}
        <div className="p-3 rounded-lg bg-muted/30 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">Client Publishable Key</span>
            <span className="text-[10px] text-muted-foreground font-mono">public</span>
          </div>
          <div className="flex items-center justify-between gap-2 bg-background p-2 rounded border border-border">
            <code className="text-xs font-mono truncate text-muted-foreground">
              {publishableKey}
            </code>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => copyToClipboard(publishableKey, 'pk')}
              className="h-6 w-6 shrink-0"
            >
              {copiedKey === 'pk' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Safe to expose on client-side websites. Enforces domain whitelist below.
          </p>
        </div>

        {/* Secret Key */}
        <div className="p-3 rounded-lg bg-muted/30 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">Backend Secret Key</span>
            <span className="text-[10px] text-muted-foreground font-mono">private</span>
          </div>
          <div className="flex items-center justify-between gap-2 bg-background p-2 rounded border border-border">
            <code className="text-xs font-mono truncate text-muted-foreground">
              {secretKey}
            </code>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => copyToClipboard(secretKey, 'sk')}
              className="h-6 w-6 shrink-0"
            >
              {copiedKey === 'sk' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            For backend REST API requests. Keep this key strictly confidential.
          </p>
        </div>
      </div>

      {/* Allowed Domain Origins */}
      <div className="space-y-3 pt-2 border-t border-border">
        <div>
          <h3 className="text-xs font-semibold text-foreground">Domain Whitelist</h3>
          <p className="text-[11px] text-muted-foreground">
            Comma-separated origins permitted to embed the chatbot with your publishable key.
          </p>
        </div>

        <div className="flex gap-2">
          <Input
            value={origins}
            onChange={(e) => setOrigins(e.target.value)}
            placeholder="https://example.com, https://app.example.com, localhost:3000"
            className="text-xs font-mono h-8 flex-1"
          />
          <Button
            size="sm"
            onClick={handleSaveOrigins}
            disabled={isSavingOrigins}
            className="h-8 text-xs shrink-0"
          >
            {isSavingOrigins ? 'Saving...' : 'Save Whitelist'}
          </Button>
        </div>
      </div>

      {/* Create Key Dialog */}
      <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">Generate New API Key</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Key Label</label>
              <Input
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g. Production Webflow Store"
                className="text-xs h-8"
              />
            </div>

            {generatedKey && (
              <div className="p-3 rounded-md bg-muted/40 space-y-1">
                <div className="text-[11px] text-muted-foreground">Your generated token:</div>
                <div className="flex items-center justify-between font-mono text-xs p-1.5 rounded bg-background border border-border">
                  <span className="truncate">{generatedKey}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => copyToClipboard(generatedKey, 'gen')}
                    className="h-5 w-5"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsGenerateOpen(false)}
                className="text-xs h-8"
              >
                Close
              </Button>
              {!generatedKey && (
                <Button
                  size="sm"
                  onClick={handleGenerateKey}
                  disabled={!keyName.trim()}
                  className="text-xs h-8"
                >
                  Generate Token
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

