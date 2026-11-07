"use client";

import React, { useState, useRef, useCallback } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { Search, CheckCircle2 } from "lucide-react";

export function ProofLoupeCard() {
  const [activeProof, setActiveProof] = useState("verified · jwt.ts:54–82");
  const [sliderVal, setSliderVal] = useState(85);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setActiveProof(text);
    }
  };

  const updateFromPointer = useCallback((clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const rawRatio = (clientX - rect.left) / rect.width;
    const clamped = Math.max(0, Math.min(100, Math.round(rawRatio * 100)));
    setSliderVal(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromPointer(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const ticks = Array.from({ length: 9 });

  return (
    <div className="relative w-full max-w-md mx-auto h-[310px] rounded-2xl bg-neutral-50/70 dark:bg-[#11131a]/90 border border-neutral-200/80 dark:border-white/[0.07] shadow-xs flex flex-col justify-between p-4 overflow-hidden select-none transition-all duration-200 hover:border-neutral-300 dark:hover:border-white/[0.12]">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-neutral-200/60 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-[#F43F5E]/10 text-[#F43F5E] flex items-center justify-center shrink-0">
            <Search className="w-3 h-3" />
          </div>
          <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            Deterministic Line Proofs
          </span>
        </div>

        <span className="text-[10px] font-mono text-[#F43F5E] font-semibold shrink-0 px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center gap-1">
          <CheckCircle2 className="w-2.5 h-2.5" />
          100% Proofs
        </span>
      </div>

      {/* Center Stage: Minimal, Spacious Hairline Proof Loupe */}
      <div className="flex-1 my-1.5 flex flex-col items-center justify-center relative">
        {/* Dynamic Readout Pill */}
        <div className="mb-0.5 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/90 dark:bg-white/[0.05] border border-neutral-200/60 dark:border-white/[0.08] shadow-2xs text-[11px] font-mono text-[#F43F5E] dark:text-rose-400">
          <span className="font-medium truncate">{activeProof}</span>
        </div>

        {/* 3D Hairline Proof-Loupe Stage */}
        <div className="w-[220px] h-[155px] relative flex items-center justify-center">
          <HairlineFigure
            bare={true}
            figureName="proof-loupe"
            autoPlayTour={true}
            onReadoutChange={handleReadout}
          />
        </div>
      </div>

      {/* Bottom Minimal Interactive Motion Slider */}
      <div className="pt-1.5 border-t border-neutral-200/60 dark:border-white/[0.06]">
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative w-full h-8 bg-neutral-900 dark:bg-black rounded-full overflow-hidden select-none cursor-ew-resize flex items-center px-3 border border-neutral-800 shadow-inner group"
        >
          {/* Active Fill Track */}
          <div
            className="absolute left-0 top-0 bottom-0 bg-neutral-800/90 transition-all duration-75 ease-out rounded-full pointer-events-none"
            style={{ width: `${sliderVal}%` }}
          />

          {/* Active Thumb Edge */}
          <div
            className="absolute top-1 bottom-1 w-1 rounded-full bg-white/90 shadow-2xs transition-all duration-75 ease-out pointer-events-none"
            style={{ left: `calc(${sliderVal}% - 2px)` }}
          />

          {/* Evenly Spaced Ticks */}
          <div className="w-full flex items-center justify-between relative z-10 pointer-events-none px-2">
            {ticks.map((_, i) => {
              const tickPct = (i / (ticks.length - 1)) * 100;
              const isPassed = sliderVal >= tickPct;
              return (
                <span
                  key={i}
                  className={`w-[1px] h-2 transition-colors duration-150 ${
                    isPassed ? "bg-neutral-200" : "bg-neutral-700/80"
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 dark:text-neutral-500 mt-1 px-1">
          <span>AST Strictness: {sliderVal}%</span>
          <span>0ms drift</span>
        </div>
      </div>
    </div>
  );
}
