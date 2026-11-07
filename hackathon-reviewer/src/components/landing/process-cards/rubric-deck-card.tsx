"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { Award, ShieldCheck } from "lucide-react";

export function RubricDeckCard() {
  const [activeRubric, setActiveRubric] = useState("1. Auth & JWT · 10/10");

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setActiveRubric(text);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto h-[310px] rounded-2xl bg-neutral-50/70 dark:bg-[#11131a]/90 border border-neutral-200/80 dark:border-white/[0.07] shadow-xs flex flex-col justify-between p-4 overflow-hidden select-none transition-all duration-200 hover:border-neutral-300 dark:hover:border-white/[0.12]">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-neutral-200/60 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-[#F59E0B]/10 text-[#F59E0B] flex items-center justify-center shrink-0">
            <Award className="w-3 h-3" />
          </div>
          <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            60-Point Grand Final Rubrics
          </span>
        </div>

        <span className="text-[10px] font-mono text-[#F59E0B] font-semibold shrink-0 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
          54/60 pts
        </span>
      </div>

      {/* Center Stage: Minimal, Spacious Hairline Rubric Deck */}
      <div className="flex-1 my-2 flex flex-col items-center justify-center relative">
        {/* Dynamic Readout Pill */}
        <div className="mb-1 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/90 dark:bg-white/[0.05] border border-neutral-200/60 dark:border-white/[0.08] shadow-2xs text-[11px] font-mono text-[#F59E0B] dark:text-amber-400">
          <ShieldCheck className="w-3 h-3 shrink-0" />
          <span className="font-medium truncate">{activeRubric}</span>
        </div>

        {/* 3D Hairline Rubric-Deck Stage */}
        <div className="w-[245px] h-[180px] relative flex items-center justify-center">
          <HairlineFigure
            bare={true}
            figureName="rubric-deck"
            autoPlayTour={true}
            onReadoutChange={handleReadout}
          />
        </div>
      </div>

      {/* Quiet Footer */}
      <div className="pt-2 border-t border-neutral-200/60 dark:border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
        <span>Deterministic Scoring</span>
        <span>Zero Prompt Drift</span>
      </div>
    </div>
  );
}
