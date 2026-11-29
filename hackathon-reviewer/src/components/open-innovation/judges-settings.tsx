'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Morph } from '@/components/ui/morph';
import { SaveBar } from './save-bar';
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
          <Morph as="div" className="text-xl font-semibold tabular-nums text-foreground">{`${value}%`}</Morph>
        </div>
        <div className="space-y-0.5 text-right">
          <span className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
            Crowd votes
            <span className="size-2 rounded-full bg-foreground/20" aria-hidden />
          </span>
          <Morph as="div" className="text-xl font-semibold tabular-nums text-foreground">{`${votes}%`}</Morph>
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
                value === p.value ? 'bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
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

const MODES: { value: OpenInnovationConfig['mode']; label: string; help: string }[] = [
  { value: 'arena', label: 'Arena', help: 'Judged projects face off in a public bracket. Judge scores and crowd votes decide each match.' },
  { value: 'shortlist', label: 'Shortlist', help: 'No arena. AI scores rank the projects, you pick a top N and your own judges choose the winners.' },
];

/** The judge panel and the arena ratio for one hackathon. */
export function JudgesSettings({ hackathon, onSaved, arenaStarted = false }: { hackathon: Hackathon; onSaved?: (h: Hackathon) => void; arenaStarted?: boolean }) {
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
      <section className="space-y-3" aria-labelledby="mode-h">
        <div className="space-y-0.5">
          <h2 id="mode-h" className="text-sm font-semibold text-foreground">How the final ranking is decided</h2>
          <p className="text-xs text-muted-foreground">{arenaStarted ? 'The arena already has matches, so this can no longer change.' : 'Choose before the hackathon ends.'}</p>
        </div>
        <div role="radiogroup" aria-labelledby="mode-h" className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={config.mode === m.value}
              disabled={arenaStarted && config.mode !== m.value}
              onClick={() => edit((c) => ({ ...c, mode: m.value }))}
              className={`text-left rounded-xl border p-3.5 space-y-1 transition-[background-color,border-color] duration-150 disabled:opacity-40 ${
                config.mode === m.value ? 'border-[#1E66F5] bg-[#1E66F5]/5' : 'border-border/70 bg-card hover:bg-muted/40'
              }`}
            >
              <span className="block text-sm font-medium text-foreground">{m.label}</span>
              <span className="block text-xs text-muted-foreground">{m.help}</span>
            </button>
          ))}
        </div>
        <label className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-card p-3.5 cursor-pointer">
          <input
            type="checkbox"
            checked={config.requireRepoProof}
            onChange={(e) => edit((c) => ({ ...c, requireRepoProof: e.target.checked }))}
            className="mt-0.5 size-4 accent-[#1E66F5]"
          />
          <span className="space-y-0.5">
            <span className="block text-sm font-medium text-foreground">Require proof the repository is theirs</span>
            <span className="block text-xs text-muted-foreground">
              Each team gets a personal code to paste into the repository's README before they can submit. Only the repository's owner can do that, so nobody can enter someone else's project.
            </span>
          </span>
        </label>
        {config.mode === 'shortlist' && (
          <label className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card p-3.5">
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-foreground">Default shortlist size</span>
              <span className="block text-xs text-muted-foreground">How many projects you pick as winners from the AI-ranked list.</span>
            </span>
            <input
              type="number"
              min={1}
              max={100}
              value={config.shortlist.size}
              onChange={(e) => edit((c) => ({ ...c, shortlist: { size: Number(e.target.value) } }))}
              className={`${input} !w-20 shrink-0 tabular-nums`}
              aria-label="Default shortlist size"
            />
          </label>
        )}
      </section>

      <section className="rounded-xl border border-border/70 bg-card overflow-hidden" aria-labelledby="panel-h">
        <header className="flex items-center justify-between gap-3 px-4 pt-4">
          <div className="min-w-0">
            <h2 id="panel-h" className="text-sm font-semibold text-foreground">
              AI judges <span className="ml-1 font-normal text-muted-foreground tabular-nums">{config.judges.length}</span>
            </h2>
            <p className="text-xs text-muted-foreground">Same evidence, scored independently. Applies to reviews started after saving.</p>
          </div>
          <button
            type="button"
            onClick={addJudge}
            disabled={config.judges.length >= hackathon.quota.maxJudges}
            title={config.judges.length >= hackathon.quota.maxJudges ? `${hackathon.quota.planName} plan supports up to ${hackathon.quota.maxJudges} judges` : undefined}
            className="shrink-0 inline-flex items-center gap-1 h-8 pl-2.5 pr-3 rounded-full text-xs font-medium text-foreground hover:bg-muted/70 enabled:active:scale-[0.96] transition-[background-color,transform] duration-150 disabled:opacity-40"
          >
            <Plus className="size-3.5" aria-hidden />
            Add judge
          </button>
        </header>

        {/* How the score is shared. Width alone encodes weight: every segment is the same blue */}
        <div className="px-4 pt-4 pb-4 space-y-2">
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="text-muted-foreground">Score split</span>
            <span className="text-muted-foreground tabular-nums whitespace-nowrap truncate" aria-live="polite">
              {/* Names the lit judge; letters slide and the percentage rolls as weights change */}
              <Morph>{caption}</Morph>
            </span>
          </div>
          <div className="flex h-2 gap-1" role="img" aria-label={config.judges.map((j) => `${j.name || 'Unnamed judge'} ${share(j)}%`).join(', ')} onPointerLeave={leave}>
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
              <li key={j.id} onPointerEnter={enter(j.id)} className={isOpen ? 'bg-muted/25' : ''}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : j.id)}
                  onFocus={() => setHover(j.id)}
                  onBlur={() => setHover(null)}
                  aria-expanded={isOpen}
                  aria-controls={`judge-${j.id}`}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left outline-none focus-visible:bg-muted/40 transition-[background-color] duration-150 ${EASE} ${
                    lit?.id === j.id && !isOpen ? 'bg-muted/30' : ''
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
                  <ChevronDown className={`size-4 text-muted-foreground shrink-0 transition-transform duration-200 ${EASE} ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>

                {isOpen && (
                  <div
                    id={`judge-${j.id}`}
                    className="px-4 pb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem] animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:slide-in-from-top-0"
                  >
                    <label className="space-y-1.5">
                      <span className="text-xs text-muted-foreground">Name</span>
                      <input className={input} value={j.name} onChange={(e) => updateJudge(i, { name: e.target.value })} />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-xs text-muted-foreground">Weight</span>
                      <input
                        className={`${input} tabular-nums`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={100}
                        value={j.weight}
                        onChange={(e) => updateJudge(i, { weight: Number(e.target.value) })}
                      />
                    </label>
                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="text-xs text-muted-foreground">Criteria, separated by commas</span>
                      <input
                        className={input}
                        value={j.criteria.join(', ')}
                        onChange={(e) => updateJudge(i, { criteria: e.target.value.split(',').map((s) => s.trimStart()) })}
                        onBlur={(e) => updateJudge(i, { criteria: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                      />
                    </label>
                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="text-xs text-muted-foreground">Focus</span>
                      <textarea
                        rows={2}
                        className={`${input} h-auto py-2 leading-relaxed resize-none`}
                        value={j.focus}
                        placeholder="What this judge cares about"
                        onChange={(e) => updateJudge(i, { focus: e.target.value })}
                      />
                    </label>
                    <div className="sm:col-span-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(null);
                          edit((c) => ({ ...c, judges: c.judges.filter((_, k) => k !== i) }));
                        }}
                        disabled={config.judges.length <= 1}
                        className="-ml-2.5 inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-40 transition-[background-color,color] duration-150"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpen(null)}
                        className="h-8 px-3 rounded-full text-xs font-medium text-foreground hover:bg-muted/70 transition-[background-color] duration-150"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {config.mode === 'arena' && (
      <section className="space-y-3" aria-labelledby="arena-ratio-h">
        <div className="space-y-0.5">
          <h2 id="arena-ratio-h" className="text-sm font-semibold text-foreground">Arena result</h2>
          <p className="text-xs text-muted-foreground">How a battle is decided. Applies to matches created after saving.</p>
        </div>
        <ArenaSplit value={config.arena.judgeWeight} onChange={(v) => edit((c) => ({ ...c, arena: { judgeWeight: v } }))} />
      </section>
      )}

      <SaveBar dirty={dirty} saving={saving} saved={justSaved} error={error} onSave={save} onDiscard={discard} />
    </div>
  );
}
