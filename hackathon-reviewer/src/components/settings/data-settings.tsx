'use client';

import React, { useState } from 'react';
import {
  Database,
  Download,
  Trash2,
  AlertTriangle,
  FileJson,
  Loader2,
} from 'lucide-react';

export interface DataSettingsProps {
  onExportData: () => void;
  onResetDatabase: () => void;
}

export function DataSettings({ onExportData, onResetDatabase }: DataSettingsProps) {
  const [exporting, setExporting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await onExportData();
    } finally {
      setExporting(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await onResetDatabase();
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Data Export Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-blue-500/10 text-[#1E66F5] flex items-center justify-center shrink-0">
              <Database className="size-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
              Data Export &amp; Backup
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Download all evaluated submissions, verified source line citations, and rubric scores in standard JSON format for offline review or archival.
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 h-8 px-3.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-card hover:bg-slate-100 dark:hover:bg-neutral-800 active:scale-[0.97] active:translate-y-px text-slate-700 dark:text-slate-300 text-xs font-medium transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer shadow-xs disabled:opacity-50"
          >
            {exporting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <FileJson className="size-3.5 text-[#1E66F5]" />
            )}
            <span>Export evaluations.json</span>
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-200/80 dark:border-rose-950/60 bg-rose-50/20 dark:bg-rose-950/10 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="size-4" />
            </div>
            <h2 className="text-sm font-bold text-rose-700 dark:text-rose-400">
              Danger Zone: Reset Database
            </h2>
          </div>
          <p className="text-xs text-rose-600/80 dark:text-rose-400/80 max-w-2xl leading-relaxed">
            Permanently clear all stored repository evaluations and active batch queue items. This action is irreversible.
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="inline-flex items-center gap-2 h-8 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 active:scale-[0.97] active:translate-y-px text-white text-xs font-semibold shadow-xs transition-[transform,background-color] duration-150 ease-out cursor-pointer disabled:opacity-50"
          >
            {resetting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            <span>Reset evaluations &amp; queue</span>
          </button>
        </div>
      </div>
    </div>
  );
}

