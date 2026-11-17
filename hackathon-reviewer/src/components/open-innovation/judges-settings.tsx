'use client';

import { useMemo, useState } from 'react';
import { Check, ChevronDown, Loader2, Plus, Trash2 } from 'lucide-react';
import type { Hackathon } from '@/lib/hackathon-types';
import type { JudgePersona, OpenInnovationConfig } from '@/lib/open-innovation/types';

const input =
  'w-full text-sm h-9 px-3 rounded-lg border border-border/70 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

/** Blue shades for the weight bar, one per judge. */
const SHADES = ['bg-[#1E66F5]', 'bg-[#1E66F5]/80', 'bg-[#1E66F5]/65', 'bg-[#1E66F5]/50', 'bg-[#1E66F5]/40', 'bg-[#1E66F5]/30', 'bg-[#1E66F5]/25', 'bg-[#1E66F5]/20'];

/** The judge panel and the arena ratio for one hackathon. */
export function JudgesSettings({ hackathon, onSaved }: { hackathon: Hackathon; onSaved?: (h: Hackathon) => void }) {
  const [baseline, setBaseline] = useState<OpenInnovationConfig>(hackathon.config);
  const [config, setConfig] = useState<OpenInnovationConfig>(hackathon.config);
  const [open, setOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = useMemo(() => JSON.stringify(config) !== JSON.stringify(baseline), [config, baseline]);
  const totalWeight = config.judges.reduce((n, j) => n + (Number(j.weight) || 0), 0);
  const share = (j: JudgePersona) => (totalWeight > 0 ? Math.round(((Number(j.weight) || 0) / totalWeight) * 100) : 0);

  const edit = (fn: (c: OpenInnovationConfig) => OpenInnovationConfig) => {
    setJustSaved(false);
    setError(null);
    setConfig(fn);
  };
  const updateJudge = (i: number, patch: Partial<JudgePersona>) =>
    edit((c) => ({ ...c, judges: c.judges.map((j, k) => (k === i ? { ...j, ...patch } : j)) }));

  const addJudge = () => {
    const taken = new Set(config.judges.map((j) => j.id));
    let n = config.judges.length + 1;
    while (taken.has(`judge-${n}`)) n++;
    const id = `judge-${n}`;
    edit((c) => ({ ...c, judges: [...c.judges, { id, name: 'New judge', focus: '', criteria: ['Overall quality'], weight: 10 }] }));
    setOpen(id);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/hackathons/${encodeURIComponent(hackathon.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setConfig(data.hackathon.config);
      setBaseline(data.hackathon.config);
      onSaved?.(data.hackathon);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
    } catch (err) {
      setError((err as Error).message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setConfig(baseline);
    setError(null);
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4" aria-labelledby="panel-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-0.5">
            <h2 id="panel-h" className="text-sm font-semibold text-foreground">AI judge panel</h2>
            <p className="text-xs text-muted-foreground max-w-lg">
              Each judge scores the same evidence on its own criteria, without seeing the others. Changes apply to reviews that start after saving.
            </p>
          </div>
          <button
            type="button"
            onClick={addJudge}
            disabled={config.judges.length >= 8}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-border/70 bg-card text-xs font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] disabled:opacity-50"
          >
            <Plus className="size-3.5" aria-hidden />
            Add judge
          </button>
        </div>

        {/* How the 100 points are shared between judges */}
        <div className="space-y-1.5">
          <div className="flex h-2 rounded-full overflow-hidden bg-muted gap-px" role="img" aria-label="Share of the score by judge">
            {config.judges.map((j, i) => (
              <div key={j.id} className={`${SHADES[i % SHADES.length]} transition-[flex-grow] duration-300`} style={{ flexGrow: Math.max(Number(j.weight) || 0, 0.001) }} title={`${j.name}: ${share(j)}%`} />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">Weights are relative. Each judge's share of the final score is shown on its row.</p>
        </div>

        <ul className="rounded-xl border border-border/70 bg-card divide-y divide-border/60 overflow-hidden">
          {config.judges.map((j, i) => {
            const isOpen = open === j.id;
            return (
              <li key={j.id}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : j.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/20 transition-colors"
                >
                  <span className={`size-2.5 rounded-full shrink-0 ${SHADES[i % SHADES.length]}`} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground truncate">{j.name || 'Unnamed judge'}</span>
                    <span className="block text-xs text-muted-foreground truncate">{j.criteria.join(', ') || 'No criteria'}</span>
                  </span>
                  <span className="text-xs font-mono tabular-nums text-muted-foreground shrink-0">{share(j)}%</span>
                  <ChevronDown className={`size-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 grid gap-3 sm:grid-cols-[minmax(0,1fr)_6rem] animate-in fade-in-0 slide-in-from-top-1 duration-200">
                    <label className="space-y-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Name</span>
                      <input className={input} value={j.name} onChange={(e) => updateJudge(i, { name: e.target.value })} />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Weight</span>
                      <input
                        className={`${input} tabular-nums`}
                        type="number"
                        min={0}
                        max={100}
                        value={j.weight}
                        onChange={(e) => updateJudge(i, { weight: Number(e.target.value) })}
                      />
                    </label>
                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="text-xs font-medium text-muted-foreground">Criteria, comma separated</span>
                      <input
                        className={input}
                        value={j.criteria.join(', ')}
                        onChange={(e) => updateJudge(i, { criteria: e.target.value.split(',').map((s) => s.trimStart()) })}
                        onBlur={(e) => updateJudge(i, { criteria: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                      />
                    </label>
                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="text-xs font-medium text-muted-foreground">Focus: what this judge cares about</span>
                      <input className={input} value={j.focus} onChange={(e) => updateJudge(i, { focus: e.target.value })} />
                    </label>
                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => edit((c) => ({ ...c, judges: c.judges.filter((_, k) => k !== i) }))}
                        disabled={config.judges.length <= 1}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-40 transition-colors"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        Remove judge
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-3" aria-labelledby="arena-ratio-h">
        <div className="space-y-0.5">
          <h2 id="arena-ratio-h" className="text-sm font-semibold text-foreground">Arena result</h2>
          <p className="text-xs text-muted-foreground">How a battle is decided. Applies to matches created after saving.</p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3 max-w-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground">
              Judges <span className="font-mono tabular-nums font-semibold">{config.arena.judgeWeight}%</span>
            </span>
            <span className="text-foreground">
              Votes <span className="font-mono tabular-nums font-semibold">{100 - config.arena.judgeWeight}%</span>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={config.arena.judgeWeight}
            onChange={(e) => edit((c) => ({ ...c, arena: { judgeWeight: Number(e.target.value) } }))}
            className="w-full accent-[#1E66F5]"
            aria-label="Judge share of the arena result"
          />
        </div>
      </section>

      {/* Appears only when there is something to save */}
      {(dirty || justSaved || error) && (
        <div className="sticky bottom-4 z-10 flex justify-center pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-border/70 bg-card/95 backdrop-blur shadow-lg pl-4 pr-2 py-2 animate-in fade-in-0 slide-in-from-bottom-2 duration-200">
            {error ? (
              <span role="alert" className="text-xs text-destructive max-w-xs truncate">{error}</span>
            ) : justSaved && !dirty ? (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <Check className="size-3.5" aria-hidden />
                Saved
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">Unsaved changes</span>
            )}
            {dirty && (
              <>
                <button type="button" onClick={discard} disabled={saving} className="h-8 px-3 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors">
                  Discard
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="h-8 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-xs font-semibold active:scale-[0.97] transition-[background-color,transform] disabled:opacity-60"
                >
                  {saving ? <Loader2 className="size-3.5 animate-spin" aria-label="Saving" /> : 'Save changes'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
