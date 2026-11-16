'use client';

import { useState } from 'react';
import { Check, Loader2, Plus, Trash2 } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import type { Hackathon } from '@/lib/hackathon-types';
import type { JudgePersona, OpenInnovationConfig } from '@/lib/open-innovation/types';

const input =
  'w-full text-sm h-8 px-2.5 rounded-lg border border-border/70 bg-card/60 text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

/** The judge panel and the arena ratio for one hackathon. */
export function JudgesSettings({ hackathon, onSaved }: { hackathon: Hackathon; onSaved?: (h: Hackathon) => void }) {
  const [config, setConfig] = useState<OpenInnovationConfig>(hackathon.config);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalWeight = config.judges.reduce((n, j) => n + (Number(j.weight) || 0), 0);

  const updateJudge = (i: number, patch: Partial<JudgePersona>) => {
    setSaved(false);
    setConfig((c) => ({ ...c, judges: c.judges.map((j, k) => (k === i ? { ...j, ...patch } : j)) }));
  };

  const addJudge = () => {
    const taken = new Set(config.judges.map((j) => j.id));
    let n = config.judges.length + 1;
    while (taken.has(`judge-${n}`)) n++;
    setConfig((c) => ({
      ...c,
      judges: [...c.judges, { id: `judge-${n}`, name: 'New judge', focus: '', criteria: ['Overall quality'], weight: 10 }],
    }));
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/hackathons/${encodeURIComponent(hackathon.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setConfig(data.hackathon.config);
      onSaved?.(data.hackathon);
      setSaved(true);
    } catch (err) {
      setError((err as Error).message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <p className="text-xs text-muted-foreground max-w-xl">
            Each judge scores the same evidence on its own criteria, without seeing the others. Weights are relative (total {totalWeight}).
            Changes apply to reviews that start after saving.
          </p>
          <button
            type="button"
            onClick={addJudge}
            disabled={config.judges.length >= 8}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border/70 text-xs font-medium text-foreground hover:bg-muted/60 disabled:opacity-50 shrink-0"
          >
            <Plus className="size-3.5" aria-hidden />
            Add judge
          </button>
        </div>
        <div className="space-y-2">
          {config.judges.map((j, i) => (
            <div key={j.id} className="rounded-xl border border-border/70 p-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_5.5rem_2rem] items-end">
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">Name</span>
                <input className={input} value={j.name} onChange={(e) => updateJudge(i, { name: e.target.value })} />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">Criteria, comma separated</span>
                <input
                  className={input}
                  value={j.criteria.join(', ')}
                  onChange={(e) => updateJudge(i, { criteria: e.target.value.split(',').map((s) => s.trimStart()) })}
                  onBlur={(e) => updateJudge(i, { criteria: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">Weight</span>
                <input
                  className={`${input} tabular-nums`}
                  type="number"
                  min={0}
                  max={100}
                  value={j.weight}
                  onChange={(e) => updateJudge(i, { weight: Number(e.target.value) })}
                />
              </label>
              <button
                type="button"
                onClick={() => setConfig((c) => ({ ...c, judges: c.judges.filter((_, k) => k !== i) }))}
                disabled={config.judges.length <= 1}
                aria-label={`Remove ${j.name}`}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-40"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
              <label className="space-y-1 sm:col-span-4">
                <span className="text-xs text-muted-foreground">Focus: what this judge cares about</span>
                <input className={input} value={j.focus} onChange={(e) => updateJudge(i, { focus: e.target.value })} />
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-foreground">Arena result</h3>
        <label className="block space-y-2 max-w-md">
          <span className="text-xs text-muted-foreground">
            Judges {config.arena.judgeWeight}%, votes {100 - config.arena.judgeWeight}%. Applies to matches created after saving.
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={config.arena.judgeWeight}
            onChange={(e) => setConfig((c) => ({ ...c, arena: { judgeWeight: Number(e.target.value) } }))}
            className="w-full accent-[#1E66F5]"
            aria-label="Judge share of the arena result"
          />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <ColoredButton type="button" color="blue" size="sm" onClick={save} disabled={saving} className="font-semibold text-xs">
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : 'Save judges'}
        </ColoredButton>
        {saved && (
          <span className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
            <Check className="size-3.5" aria-hidden />
            Saved
          </span>
        )}
        {error && (
          <span role="alert" className="text-xs text-destructive">
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
