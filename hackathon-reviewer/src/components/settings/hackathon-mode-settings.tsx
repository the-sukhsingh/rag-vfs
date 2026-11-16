'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2, Plus, Trash2 } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { useHackathon } from '@/contexts/hackathon-context';
import {
  DEFAULT_OPEN_INNOVATION_CONFIG,
  type HackathonMode,
  type JudgePersona,
  type OpenInnovationConfig,
} from '@/lib/open-innovation/types';

const input =
  'w-full text-sm h-8 px-2.5 rounded-lg border border-border/70 bg-card/60 text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

/** Mode, judge panel and arena ratio for the active hackathon. Saved separately from engine settings. */
export function HackathonModeSettings() {
  const { activeHackathon, refreshHackathons } = useHackathon();
  const [mode, setMode] = useState<HackathonMode>('single-problem');
  const [config, setConfig] = useState<OpenInnovationConfig>(DEFAULT_OPEN_INNOVATION_CONFIG);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(activeHackathon.mode ?? 'single-problem');
    setConfig(activeHackathon.config ?? DEFAULT_OPEN_INNOVATION_CONFIG);
    setError(null);
    setSaved(false);
  }, [activeHackathon]);

  const totalWeight = config.judges.reduce((n, j) => n + (Number(j.weight) || 0), 0);

  const updateJudge = (i: number, patch: Partial<JudgePersona>) =>
    setConfig((c) => ({ ...c, judges: c.judges.map((j, k) => (k === i ? { ...j, ...patch } : j)) }));

  const addJudge = () =>
    setConfig((c) => ({
      ...c,
      judges: [...c.judges, { id: `judge-${c.judges.length + 1}`, name: 'New judge', focus: '', criteria: ['Overall quality'], weight: 10 }],
    }));

  const save = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/hackathons/${encodeURIComponent(activeHackathon.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, config: mode === 'open-innovation' ? config : undefined }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      await refreshHackathons();
      setSaved(true);
    } catch (err) {
      setError((err as Error).message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-foreground">Mode for {activeHackathon.name}</h3>
        <div role="radiogroup" aria-label="Hackathon mode" className="grid sm:grid-cols-2 gap-2">
          {(
            [
              ['single-problem', 'Single problem', 'Every team solves the same brief, scored on the fixed rubric.'],
              ['open-innovation', 'Open innovation', 'Teams build anything. Agents review code and demo, judges score, the arena decides.'],
            ] as const
          ).map(([value, label, help]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              onClick={() => setMode(value)}
              className={`text-left p-3 rounded-xl border transition-[border-color,background-color] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E66F5]/50 ${
                mode === value ? 'border-[#1E66F5]/60 bg-[#1E66F5]/5' : 'border-border/70 hover:bg-muted/40'
              }`}
            >
              <div className="text-sm font-medium text-foreground">{label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{help}</div>
            </button>
          ))}
        </div>
      </section>

      {mode === 'open-innovation' && (
        <>
          <section className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Judges</h3>
                <p className="text-xs text-muted-foreground">
                  Each judge scores the same evidence on its own criteria, without seeing the others. Weights are relative; the total is {totalWeight}.
                </p>
              </div>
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
                <div key={i} className="rounded-xl border border-border/70 p-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_5.5rem_auto] items-start">
                  <label className="space-y-1">
                    <span className="text-xs text-muted-foreground">Name</span>
                    <input className={input} value={j.name} onChange={(e) => updateJudge(i, { name: e.target.value })} />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs text-muted-foreground">Criteria, comma separated</span>
                    <input
                      className={input}
                      value={j.criteria.join(', ')}
                      onChange={(e) => updateJudge(i, { criteria: e.target.value.split(',').map((s) => s.trim()) })}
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
                    className="sm:mt-5 h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-40"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                  <label className="space-y-1 sm:col-span-4">
                    <span className="text-xs text-muted-foreground">Focus (what this judge cares about)</span>
                    <input className={input} value={j.focus} onChange={(e) => updateJudge(i, { focus: e.target.value })} />
                  </label>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2">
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
          </section>
        </>
      )}

      <div className="flex items-center gap-3 pt-2">
        <ColoredButton type="button" color="blue" size="sm" onClick={save} disabled={saving} className="font-semibold text-xs">
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : 'Save hackathon settings'}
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
      <p className="text-xs text-muted-foreground">Only organizers and lead judges can save these settings.</p>
    </div>
  );
}
