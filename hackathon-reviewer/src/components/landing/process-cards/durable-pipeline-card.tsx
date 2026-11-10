"use client";

import React from "react";
import { Workflow, RefreshCw } from "lucide-react";
import { DurablePipelineIllustration } from "./illustrations";

export function DurablePipelineCard() {
  return (
    <div className="w-full max-w-md mx-auto select-none font-sans">
      {/* Top Floating Workflow Header (Clean & Borderless) */}
      <div className="flex items-center justify-between px-2 mb-2">
        <div className="flex items-center gap-2">
          <Workflow className="size-4 text-emerald-500" />
          <span className="font-mono text-xs font-bold text-neutral-800 dark:text-neutral-200">
            inngest/eval.repo.v2
          </span>
        </div>

        {/* Live Durable State Readout Pill */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono bg-neutral-100/80 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300">
          <RefreshCw className="size-3 text-[#E5484D]" />
          <span className="tabular-nums">Durable DAG · Live Sync</span>
        </div>
      </div>

      {/* Pure Technical SVG Illustration Stage */}
      <div className="w-full h-[220px] sm:h-[240px] relative flex items-center justify-center overflow-hidden">
        <DurablePipelineIllustration />
      </div>

      {/* Quiet Telemetry Hint (Borderless) */}
      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 dark:text-neutral-500 px-2 pt-1">
        <span>Automatic Retries (0s Downtime)</span>
        <span>Real-Time Leaderboard</span>
      </div>
    </div>
  );
}
