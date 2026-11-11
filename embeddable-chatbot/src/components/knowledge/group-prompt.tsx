import { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';

interface GroupData {
  id: string;
  name: string;
  slug: string;
  botName: string;
  tone: string;
  systemPrompt: string;
  rules: string[];
  fallbackMessage: string;
  minConfidence: number;
}

interface GroupPromptProps {
  group: GroupData;
  onUpdate: (updated: Partial<GroupData>) => void;
}

export function GroupPromptSection({ group, onUpdate }: GroupPromptProps) {
  const [botName, setBotName] = useState(group.botName || '');
  const [tone, setTone] = useState(group.tone || 'professional');
  const [systemPrompt, setSystemPrompt] = useState(group.systemPrompt || '');
  const [rules, setRules] = useState<string[]>(group.rules || []);
  const [newRule, setNewRule] = useState('');
  const [fallbackMessage, setFallbackMessage] = useState(group.fallbackMessage || '');
  const [minConfidence, setMinConfidence] = useState(group.minConfidence || 80);
  const [isSaving, setIsSaving] = useState(false);

  const handleAddRule = () => {
    if (!newRule.trim()) return;
    setRules([...rules, newRule.trim()]);
    setNewRule('');
  };

  const handleRemoveRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          id: group.id,
          botName,
          tone,
          systemPrompt,
          rules,
          fallbackMessage,
          minConfidence,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Prompt and guardrails saved.');
        onUpdate({
          botName,
          tone,
          systemPrompt,
          rules,
          fallbackMessage,
          minConfidence,
        });
      } else {
        toast.error(data.error || 'Failed to update');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Bot Name</label>
          <Input
            value={botName}
            onChange={(e) => setBotName(e.target.value)}
            placeholder="Acme Assistant"
            className="text-xs h-8"
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground block mb-1">Tone</label>
          <Select value={tone} onValueChange={setTone}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Select tone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="friendly">Friendly</SelectItem>
              <SelectItem value="technical">Technical</SelectItem>
              <SelectItem value="concise">Concise</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <label className="text-xs text-muted-foreground block mb-1">
          Custom System Prompt Instructions
        </label>
        <Textarea
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          rows={5}
          placeholder="You are an expert AI support specialist. Answer directly and concisely..."
          className="text-xs font-mono"
        />
      </div>

      {/* Behavioral Rules */}
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground block">Behavioral Guardrails</label>
        <div className="flex gap-2">
          <Input
            value={newRule}
            onChange={(e) => setNewRule(e.target.value)}
            placeholder="e.g. Never discuss unreleased features or competitor pricing"
            className="text-xs h-8 flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddRule();
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddRule}
            className="h-8 text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="space-y-1.5 pt-1">
          {rules.map((rule, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 rounded-md bg-muted/40 text-xs"
            >
              <span>{rule}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveRule(idx)}
                className="h-5 w-5 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Verification Threshold */}
      <div className="space-y-2 pt-2 border-t border-border">
        <div className="flex items-center justify-between text-xs">
          <label className="text-muted-foreground">
            Citation Verification Threshold: {minConfidence}%
          </label>
          <span className="text-[11px] text-muted-foreground font-mono">
            {minConfidence >= 80 ? 'Strict Verification' : 'Relaxed'}
          </span>
        </div>
        <Slider
          value={[minConfidence]}
          min={50}
          max={100}
          step={5}
          onValueChange={(val) => setMinConfidence(val[0])}
        />
      </div>

      <div>
        <label className="text-xs text-muted-foreground block mb-1">
          Fallback Message (when verification fails)
        </label>
        <Input
          value={fallbackMessage}
          onChange={(e) => setFallbackMessage(e.target.value)}
          placeholder="I cannot find verified policy details in our official documentation."
          className="text-xs h-8"
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button
          size="sm"
          onClick={handleSave}
          disabled={isSaving}
          className="h-8 text-xs font-medium"
        >
          {isSaving ? 'Saving...' : 'Save Guardrails'}
        </Button>
      </div>
    </div>
  );
}

