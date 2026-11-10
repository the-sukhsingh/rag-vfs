"use client";

import React from "react";
import { Sliders, Zap } from "lucide-react";
import { GroqScoringIllustration } from "./illustrations";

export function RubricDeckCard() {
  return (
    <div className="w-full max-w-md mx-auto select-none font-sans">
      {/* Top Floating Engine Header (Clean & Borderless) */}
      <div className="flex items-center justify-between px-2 mb-2">
        <div className="flex items-center gap-2">
          <Sliders className="size-4 text-amber-500" />
          <span className="font-mono text-xs font-bold text-neutral-800 dark:text-neutral-200">
            Groq LPU™ Rubric Matrix
          </span>
        </div>

        {/* Live Latency Readout Pill */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono bg-neutral-100/80 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300">
          <Zap className="size-3 text-[#E5484D]" />
          <span className="tabular-nums">&lt; 8ms Tensor Inference</span>
        </div>
      </div>

      {/* Pure Technical SVG Illustration Stage */}
      <div className="w-full h-[220px] sm:h-[240px] relative flex items-center justify-center overflow-hidden">
        <GroqScoringIllustration />
      </div>

      {/* Quiet Telemetry Hint (Borderless) */}
      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 dark:text-neutral-500 px-2 pt-1">
        <span>Parallel Evaluation</span>
        <span>6 Criteria Vectors</span>
      </div>
    </div>
  );
}
