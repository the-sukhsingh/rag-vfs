"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { ShieldCheck, Award } from "lucide-react";

export function RubricDeckCard() {
  const [activeRubric, setActiveRubric] = useState("1. Auth & JWT · 10/10");

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setActiveRubric(text);
    }
  };

  return (
    <div className="relative w-full max-w-sm mx-auto h-[320px] sm:h-[340px] flex items-center justify-center select-none">
      {/* Precision Hardware/Console Chassis */}
      <div className="relative w-full h-[320px] sm:h-[340px] bg-white dark:bg-neutral-900 rounded-[28px] border border-neutral-200/90 dark:border-neutral-800 shadow-xl shadow-neutral-200/50 dark:shadow-neutral-950/60 flex flex-col justify-between p-4 overflow-hidden">
        {/* Top Header: Evaluation Disciplines & Score */}
        <div className="w-full flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#F59E0B]/10 text-[#F59E0B] flex items-center justify-center">
              <Award className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-neutral-800 dark:text-neutral-100 font-mono tracking-tight leading-none">
                Grand-Final Rubrics
              </div>
              <div className="text-[9px] text-neutral-400 font-mono mt-0.5">
                60 Points Deterministic
              </div>
            </div>
          </div>

          <div className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-[#F59E0B] text-[10px] font-mono font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>54/60 pts</span>
          </div>
        </div>

        {/* Center Display: Interactive Hairline Rubric-Deck Stage */}
        <div className="flex-1 my-2 flex flex-col items-center justify-center relative">
          <div className="w-full h-full bg-neutral-50/70 dark:bg-neutral-950/80 rounded-2xl border border-neutral-200/60 dark:border-neutral-800/80 p-2.5 flex flex-col justify-between relative overflow-hidden group shadow-inner">
            {/* Live Synchronized Readout Badge */}
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 px-2 py-1 rounded-md bg-white/90 dark:bg-neutral-900/90 border border-neutral-200/60 dark:border-neutral-800/60 shadow-2xs">
              <span className="text-[#F59E0B] font-bold truncate flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3 text-[#F59E0B] shrink-0" />
                <span>{activeRubric}</span>
              </span>
              <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-mono shrink-0 ml-1">
                Verified
              </span>
            </div>

            {/* Embedded Bare Hairline Figure */}
            <div className="flex-1 w-full relative my-1 overflow-hidden flex items-center justify-center">
              <div className="w-[225px] h-[180px] relative shrink-0">
                <HairlineFigure
                  bare={true}
                  figureName="rubric-deck"
                  autoPlayTour={true}
                  onReadoutChange={handleReadout}
                />
              </div>
            </div>

            {/* Micro-label footer */}
            <div className="text-[8px] text-neutral-400 font-mono text-center tracking-tight">
              hover 3D cards to lift &amp; inspect proof criteria
            </div>
          </div>
        </div>

        {/* Bottom Hardware Info Bar */}
        <div className="w-full pt-1 flex items-center justify-between text-[9px] font-mono text-neutral-400 border-t border-neutral-100 dark:border-neutral-800/80">
          <span>AST Rule Engine</span>
          <span className="text-neutral-500">Zero Prompt Drift</span>
        </div>
      </div>
    </div>
  );
}
