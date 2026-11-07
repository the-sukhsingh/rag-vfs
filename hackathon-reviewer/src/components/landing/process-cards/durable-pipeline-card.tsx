"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { Layers } from "lucide-react";

export function DurablePipelineCard() {
  const [activeStage, setActiveStage] = useState("AST Engine · Inngest Durable Step");

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setActiveStage(text);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto h-[310px] rounded-2xl bg-neutral-50/70 dark:bg-[#11131a]/90 border border-neutral-200/80 dark:border-white/[0.07] shadow-xs flex flex-col justify-between p-4 overflow-hidden select-none transition-all duration-200 hover:border-neutral-300 dark:hover:border-white/[0.12]">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-neutral-200/60 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-[#F97316]/10 text-[#F97316] flex items-center justify-center shrink-0">
            <Layers className="w-3 h-3" />
          </div>
          <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            #inngest-pipeline
          </span>
        </div>

        <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 font-medium shrink-0 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-neutral-200/60 dark:bg-white/[0.05] border border-neutral-300/40 dark:border-white/[0.08]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Live Concurrency
        </span>
      </div>

      {/* Center Stage: Minimal, Spacious Hairline Concurrency Pipeline */}
      <div className="flex-1 my-2 flex flex-col items-center justify-center relative">
        {/* Dynamic Readout Pill */}
        <div className="mb-1 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/90 dark:bg-white/[0.05] border border-neutral-200/60 dark:border-white/[0.08] shadow-2xs text-[11px] font-mono text-[#F97316] dark:text-orange-400">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
          <span className="font-medium truncate">{activeStage}</span>
        </div>

        {/* 3D Hairline Concurrency Stage */}
        <div className="w-[235px] h-[170px] relative flex items-center justify-center">
          <HairlineFigure
            bare={true}
            figureName="inngest-pipeline"
            autoPlayTour={true}
            onReadoutChange={handleReadout}
          />
        </div>
      </div>

      {/* Quiet Dispatch Footer */}
      <div className="pt-2 border-t border-neutral-200/60 dark:border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
        <span className="truncate">inngest.send(&quot;eval.complete&quot;)</span>
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">200 OK</span>
      </div>
    </div>
  );
}
