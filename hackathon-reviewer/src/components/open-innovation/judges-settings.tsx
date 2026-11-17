'use client';

import { useMemo, useState } from 'react';
import { Check, ChevronDown, Loader2, Plus, Trash2 } from 'lucide-react';
import { TextMorph } from 'torph/react';
import type { Hackathon } from '@/lib/hackathon-types';
import type { JudgePersona, OpenInnovationConfig } from '@/lib/open-innovation/types';

const input =
  'w-full text-sm h-9 px-3 rounded-lg border border-border/70 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

// Hover feedback: under 150ms with a strong ease-out. Arbitrary property, since Tailwind 3 flags `ease-[…]` as ambiguous.
const EASE = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]';
const FADE = `transition-opacity duration-150 ${EASE}`;

const PRESETS = [
  { value: 70, label: 'Judges lead' },
  { value: 50, label: 'Even' },
  { value: 30, label: 'Crowd leads' },
];

/**
 * The judges-versus-votes ratio as a split bar with a handle on the boundary.
 * A transparent native range sits on top, so dragging, arrow keys and screen
 * readers all work as they do on a plain slider.
 */
function ArenaSplit({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const votes = 100 - value;
  return (
    <div className="rounded-xl border border-border/70 bg-card p-4 space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-[#1E66F5]" aria-hidden />
            AI judges
          </span>
          <TextMorph as="div" ease={{ stiffness: 320, damping: 36 }} className="text-xl font-semibold tabular-nums text-foreground">{`${value}%`}</TextMorph>
        </div>
        <div className="space-y-0.5 text-right">
          <span className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
            Crowd votes
            <span className="size-2 rounded-full bg-foreground/20" aria-hidden />
          </span>
          <TextMorph as="div" ease={{ stiffness: 320, damping: 36 }} className="text-xl font-semibold tabular-nums text-foreground">{`${votes}%`}</TextMorph>
        </div>
      </div>

      <div className="relative h-5 flex items-center">
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Share of a battle's result decided by the AI judges"
          aria-valuetext={`Judges ${value}%, votes ${votes}%`}
          className="peer absolute inset-0 z-10 w-full opacity-0 cursor-pointer"
        />
        {/* Two segments with a small gap at the handle; widths follow the value instantly while dragging */}
        <span
          aria-hidden
          className="absolute left-0 h-2 rounded-full bg-[#1E66F5]"
          style={{ width: `max(0px, calc(${value}% - 5px))` }}
        />
        <span
          aria-hidden
          className="absolute right-0 h-2 rounded-full bg-foreground/15"
          style={{ width: `max(0px, calc(${votes}% - 5px))` }}
        />
        <span
          aria-hidden
          style={{ left: `${value}%` }}
          className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 size-4 rounded-full bg-background border border-[#1E66F5] shadow-[0_1px_2px_rgba(0,0,0,0.12),0_2px_6px_rgba(30,102,245,0.25)] pointer-events-none transition-[transform,box-shadow] duration-150 ${EASE} motion-safe:peer-active:scale-110 peer-focus-visible:ring-4 peer-focus-visible:ring-[#1E66F5]/25`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-muted-foreground">
          {value === 100
            ? 'Votes are shown, but only the judges decide.'
            : value === 0
              ? 'Only the crowd decides. Judge scores are ignored.'
              : `A battle is ${value}% the judges' scores and ${votes}% the crowd's votes.`}
        </p>
        <div className="flex items-center gap-1" role="group" aria-label="Presets">
          {PRESETS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => onChange(p.value)}
              aria-pressed={value === p.value}
              className={`h-7 px-2.5 rounded-full text-xs font-medium transition-[background-color,color,transform] duration-150 ${EASE} enabled:active:scale-[0.96] ${
                value === p.value ? 'bg-[#1E66F5]/10 text-[#1E66F5]' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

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

  // The pointed-at judge is lit; otherwise the one being edited stays lit, so weight edits show on the bar
  const [hover, setHover] = useState<string | null>(null);
  const lit = config.judges.find((j) => j.id === (hover ?? open)) ?? null;
  const dim = (id: string) => lit !== null && lit.id !== id;
  // Mouse only: on touch a tap would leave the highlight stuck on
  const enter = (id: string) => (e: React.PointerEvent) => e.pointerType === 'mouse' && setHover(id);
  const leave = (e: React.PointerEvent) => e.pointerType === 'mouse' && setHover(null);
  const equal = config.judges.every((j) => Number(j.weight) === Number(config.judges[0]?.weight));
  const caption = lit
    ? `${lit.name || 'Unnamed judge'} · ${share(lit)}% of the score`
    : equal
      ? 'Every judge counts the same'
      : 'Weights are relative';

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

        <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
          {/* How the score is shared between judges. Width alone encodes weight: every segment is the same blue */}
          <div className="px-4 pt-4 pb-3.5 space-y-2.5">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="font-medium text-foreground">Score split</span>
              <span className="text-muted-foreground tabular-nums whitespace-nowrap truncate" aria-live="polite">
                {/* Names the lit judge; letters slide and the percentage rolls as weights change */}
                <TextMorph ease={{ stiffness: 320, damping: 36 }}>{caption}</TextMorph>
              </span>
            </div>
            <div
              className="flex h-2 gap-1"
              role="img"
              aria-label={config.judges.map((j) => `${j.name || 'Unnamed judge'} ${share(j)}%`).join(', ')}
              onPointerLeave={leave}
            >
              {config.judges.map((j) => (
                <span
                  key={j.id}
                  onPointerEnter={enter(j.id)}
                  className={`h-full rounded-full bg-[#1E66F5] transition-[flex-grow,opacity,transform] duration-200 ${EASE} ${dim(j.id) ? 'opacity-20' : 'opacity-100'} ${
                    lit?.id === j.id ? 'motion-safe:scale-y-[1.35]' : ''
                  }`}
                  style={{ flexGrow: Math.max(Number(j.weight) || 0, 0.001), flexBasis: 0 }}
                />
              ))}
            </div>
          </div>

        <ul className="divide-y divide-border/60 border-t border-border/60" onPointerLeave={leave}>
          {config.judges.map((j, i) => {
            const isOpen = open === j.id;
            return (
              <li key={j.id} onPointerEnter={enter(j.id)}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : j.id)}
                  onFocus={() => setHover(j.id)}
                  onBlur={() => setHover(null)}
                  aria-expanded={isOpen}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left outline-none focus-visible:bg-muted/40 transition-[background-color] duration-150 ${EASE} ${
                    lit?.id === j.id ? 'bg-muted/30' : ''
                  }`}
                >
                  <span className={`min-w-0 flex-1 ${FADE} ${dim(j.id) ? 'opacity-50' : ''}`}>
                    <span className="block text-sm font-medium text-foreground truncate">{j.name || 'Unnamed judge'}</span>
                    <span className="block text-xs text-muted-foreground truncate">{j.criteria.join(', ') || 'No criteria'}</span>
                  </span>
                  <span
                    className={`text-sm tabular-nums shrink-0 transition-[color,opacity] duration-150 ${EASE} ${lit?.id === j.id ? 'text-foreground' : 'text-muted-foreground'} ${
                      dim(j.id) ? 'opacity-50' : ''
                    }`}
                  >
                    {share(j)}%
                  </span>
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
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="arena-ratio-h">
        <div className="space-y-0.5">
          <h2 id="arena-ratio-h" className="text-sm font-semibold text-foreground">Arena result</h2>
          <p className="text-xs text-muted-foreground">How a battle is decided. Applies to matches created after saving.</p>
        </div>
        <ArenaSplit value={config.arena.judgeWeight} onChange={(v) => edit((c) => ({ ...c, arena: { judgeWeight: v } }))} />
      </section>

      {/* Appears only when there is something to save. Fixed to the viewport so it is always reachable */}
      {(dirty || justSaved || error) && (
        <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 pointer-events-none">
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
