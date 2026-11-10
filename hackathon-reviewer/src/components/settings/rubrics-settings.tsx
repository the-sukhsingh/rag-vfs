'use client';

import React from 'react';
import {
  Sliders,
  Plus,
  RotateCcw,
  Trash2,
  Sparkles,
  Info,
} from 'lucide-react';
import { RubricWeightConfig } from '@/lib/settings-types';
import { ColoredButton } from '@/components/ui/colored-button';

export interface RubricsSettingsProps {
  rubricWeights: RubricWeightConfig[];
  totalRubricPoints: number;
  onUpdateRubricField: (
    index: number,
    field: keyof RubricWeightConfig,
    value: string | number
  ) => void;
  onAddRubric: () => void;
  onRemoveRubric: (index: number) => void;
  onResetRubrics: () => void;
  onApplyPreset: (presetName: 'kiroween' | 'standard100' | 'aiAgentic') => void;
}

export function RubricsSettings({
  rubricWeights,
  totalRubricPoints,
  onUpdateRubricField,
  onAddRubric,
  onRemoveRubric,
  onResetRubrics,
  onApplyPreset,
}: RubricsSettingsProps) {
  return (
    <div className="space-y-4 font-sans">
      {/* Header Card with Actions & Presets */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-blue-500/10 text-[#1E66F5] flex items-center justify-center shrink-0">
                <Sliders className="size-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                Hackathon Rubric Criteria &amp; Weighting Scheme
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Fully customize criteria titles, evaluation guidelines, and point distribution. The Groq AI engine grades submitted repositories against these exact criteria.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto flex-wrap">
            <div
              className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-bold tabular-nums transition-colors ${
                totalRubricPoints === 100
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-900/60 text-[#1E66F5]'
              }`}
            >
              Total: {totalRubricPoints} pts
            </div>

            <ColoredButton
              type="button"
              color="blue"
              size="sm"
              onClick={onAddRubric}
              className="gap-1.5 font-semibold text-xs"
            >
              <Plus className="size-3.5" />
              <span>Add Track</span>
            </ColoredButton>

            <button
              type="button"
              onClick={onResetRubrics}
              title="Reset to default Kiroween tracks"
              className="inline-flex items-center justify-center size-8 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 active:scale-[0.97] active:translate-y-px text-slate-600 dark:text-slate-400 transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer shadow-xs"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Quick Presets Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-border/50 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 dark:text-slate-500 text-[11px] font-medium mr-1 flex items-center gap-1 shrink-0">
            <Sparkles className="size-3 text-amber-500" />
            <span>Presets:</span>
          </span>
          <button
            type="button"
            onClick={() => onApplyPreset('kiroween')}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 hover:bg-slate-100 dark:hover:bg-neutral-800 active:scale-[0.97] active:translate-y-px text-slate-700 dark:text-slate-300 transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer"
          >
            Kiroween (100 pts)
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('standard100')}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 hover:bg-slate-100 dark:hover:bg-neutral-800 active:scale-[0.97] active:translate-y-px text-slate-700 dark:text-slate-300 transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer"
          >
            100-Pt Full-Stack
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('aiAgentic')}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 hover:bg-slate-100 dark:hover:bg-neutral-800 active:scale-[0.97] active:translate-y-px text-slate-700 dark:text-slate-300 transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer"
          >
            AI &amp; Agentic (100 pts)
          </button>
        </div>
      </div>

      {/* Rubric Track Cards */}
      <div className="space-y-3">
        {rubricWeights.map((rubric, idx) => (
          <div
            key={rubric.id || idx}
            className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-4 sm:p-5 space-y-3 shadow-xs hover:border-slate-300 dark:hover:border-neutral-700 transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="size-6 rounded-md bg-slate-100 dark:bg-neutral-800 border border-slate-200/80 dark:border-neutral-700 text-slate-600 dark:text-slate-300 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                  #{idx + 1}
                </span>
                <input
                  type="text"
                  value={rubric.name}
                  onChange={(e) => onUpdateRubricField(idx, 'name', e.target.value)}
                  placeholder="Track Title (e.g. Authentication & Security)"
                  className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-semibold text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-neutral-900 px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-neutral-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    Weight:
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={rubric.maxPoints}
                    onChange={(e) =>
                      onUpdateRubricField(
                        idx,
                        'maxPoints',
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    }
                    className="w-14 h-6 px-1.5 rounded border border-slate-200/80 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-mono font-bold text-right text-slate-900 dark:text-foreground focus:outline-none focus:ring-1 focus:ring-[#1E66F5] transition-colors"
                  />
                  <span className="text-[11px] text-slate-400 font-mono">pts</span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveRubric(idx)}
                  disabled={rubricWeights.length <= 1}
                  title={
                    rubricWeights.length <= 1
                      ? 'You must retain at least one rubric track'
                      : 'Delete track'
                  }
                  className="inline-flex items-center justify-center size-8 rounded-lg border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-card hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-200 dark:hover:border-rose-900/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 active:scale-[0.97] active:translate-y-px transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1">
                  <Info className="size-3 text-slate-400" />
                  <span>Evaluation Prompt &amp; Expected Code Patterns</span>
                </span>
                <span className="font-mono text-[10px] text-slate-400 bg-slate-100 dark:bg-neutral-800/70 px-1.5 py-0.5 rounded">
                  ID: {rubric.id}
                </span>
              </div>
              <textarea
                rows={2}
                value={rubric.description}
                onChange={(e) => onUpdateRubricField(idx, 'description', e.target.value)}
                placeholder="Describe specific criteria, security standards, key patterns, libraries to look for, or implementation requirements..."
                className="w-full p-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5] resize-y leading-relaxed transition-colors"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

