"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { Layers, ExternalLink, Send } from "lucide-react";

export function DurablePipelineCard() {
  const [activeStage, setActiveStage] = useState("AST Engine · Inngest Durable Step");

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setActiveStage(text);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto h-[320px] sm:h-[340px] bg-white dark:bg-neutral-900 rounded-[28px] border border-neutral-200/90 dark:border-neutral-800 shadow-xl shadow-neutral-200/50 dark:shadow-neutral-950/60 overflow-hidden flex flex-col justify-between select-none p-4">
      {/* Top Header: Inngest Pipeline Status */}
      <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#F97316]/10 text-[#F97316] flex items-center justify-center">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-neutral-800 dark:text-neutral-100 font-mono tracking-tight leading-none">
              #inngest-pipeline
            </div>
            <div className="text-[9px] text-neutral-400 font-mono mt-0.5">
              Durable Workflows
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Concurrency</span>
        </div>
      </div>

      {/* Center Stage: Interactive Hairline Concurrency Pipeline */}
      <div className="flex-1 my-2 flex flex-col items-center justify-center relative">
        <div className="w-full h-full bg-neutral-50/70 dark:bg-neutral-950/80 rounded-2xl border border-neutral-200/60 dark:border-neutral-800/80 p-2.5 flex flex-col justify-between relative overflow-hidden group shadow-inner">
          {/* Live Step Status Pill */}
          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 px-2 py-1 rounded-md bg-white/90 dark:bg-neutral-900/90 border border-neutral-200/60 dark:border-neutral-800/60 shadow-2xs">
            <span className="text-[#F97316] font-bold truncate flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
              <span>{activeStage}</span>
            </span>
            <span className="text-[8px] text-emerald-600 dark:text-emerald-400 font-mono shrink-0 ml-1">
              Step Locked
            </span>
          </div>

          {/* Embedded Bare Hairline Figure */}
          <div className="flex-1 w-full relative my-1 overflow-hidden flex items-center justify-center">
            <div className="w-[212px] h-[170px] relative shrink-0">
              <HairlineFigure
                bare={true}
                figureName="inngest-pipeline"
                autoPlayTour={true}
                onReadoutChange={handleReadout}
              />
            </div>
          </div>

          {/* Micro-label footer */}
          <div className="text-[8px] text-neutral-400 font-mono text-center tracking-tight">
            hover 3D channel gates to simulate mutex locks &amp; durable steps
          </div>
        </div>
      </div>

      {/* Bottom Dispatch Command Bar */}
      <div className="pt-1.5 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between text-[10px] font-mono text-neutral-500">
        <div className="flex items-center gap-1.5 truncate">
          <span className="text-[#F97316] font-bold">◆</span>
          <span className="truncate">inngest.send(&quot;eval.complete&quot;, &#123; run_id: &quot;8f91&quot; &#125;)</span>
        </div>
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0 ml-1">
          200 OK
        </span>
      </div>
    </div>
  );
}
