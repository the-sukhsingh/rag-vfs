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
    <div className="relative w-full max-w-sm mx-auto h-[320px] sm:h-[340px] flex items-center justify-center select-none">
      <div className="w-full h-[320px] sm:h-[340px] bg-white dark:bg-neutral-900 rounded-[28px] border border-neutral-200/90 dark:border-neutral-800 shadow-xl shadow-neutral-200/50 dark:shadow-neutral-950/60 p-4 flex flex-col justify-between overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#F43F5E]/10 text-[#F43F5E] flex items-center justify-center">
              <Search className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-neutral-800 dark:text-neutral-100 font-mono tracking-tight leading-none">
                Deterministic Line Proofs
              </div>
              <div className="text-[9px] text-neutral-400 font-mono mt-0.5">
                Zero Hallucinations
              </div>
            </div>
          </div>

          <div className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-[#F43F5E] text-[10px] font-mono font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#F43F5E]" />
            <span>100% Proofs</span>
          </div>
        </div>

        {/* Center Display: Interactive Proof Loupe Hairline Stage */}
        <div className="flex-1 my-1.5 flex flex-col items-center justify-center relative">
          <div className="w-full h-full bg-neutral-50/70 dark:bg-neutral-950/80 rounded-2xl border border-neutral-200/60 dark:border-neutral-800/80 p-2 flex flex-col justify-between relative overflow-hidden group shadow-inner">
            {/* Live Synchronized Proof Readout */}
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 px-2 py-0.5 rounded-md bg-white/90 dark:bg-neutral-900/90 border border-neutral-200/60 dark:border-neutral-800/60 shadow-2xs">
              <span className="text-[#F43F5E] font-bold truncate">
                {activeProof}
              </span>
              <span className="text-[8px] text-neutral-400 shrink-0 ml-1">
                Loupe Lock
              </span>
            </div>

            {/* Embedded Hairline Proof-Loupe Figure */}
            <div className="flex-1 w-full relative my-0.5 overflow-hidden flex items-center justify-center">
              <div className="w-[200px] h-[160px] relative shrink-0">
                <HairlineFigure
                  bare={true}
                  figureName="proof-loupe"
                  autoPlayTour={true}
                  onReadoutChange={handleReadout}
                />
              </div>
            </div>

            {/* Micro-label footer */}
            <div className="text-[8px] text-neutral-400 font-mono text-center tracking-tight">
              slide loupe across register blocks to lock AST spans
            </div>
          </div>
        </div>

        {/* Bottom Interactive Motion Slider (AST Verification Tolerance) */}
        <div className="pt-1">
          <div
            ref={trackRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative w-full h-9 bg-neutral-900 dark:bg-black rounded-full overflow-hidden select-none cursor-ew-resize flex items-center px-3 border border-neutral-800 shadow-inner group"
          >
            {/* Active Fill Track */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-neutral-800/90 transition-all duration-75 ease-out rounded-full pointer-events-none"
              style={{ width: `${sliderVal}%` }}
            />

            {/* Glowing Active Thumb Edge */}
            <div
              className="absolute top-1 bottom-1 w-1 rounded-full bg-white/90 shadow-sm transition-all duration-75 ease-out pointer-events-none"
              style={{ left: `calc(${sliderVal}% - 2px)` }}
            />

            {/* Evenly Spaced Vertical Tick Marks */}
            <div className="w-full flex items-center justify-between relative z-10 pointer-events-none px-2">
              {ticks.map((_, i) => {
                const tickPct = (i / (ticks.length - 1)) * 100;
                const isPassed = sliderVal >= tickPct;
                return (
                  <span
                    key={i}
                    className={`w-[1px] h-2.5 transition-colors duration-150 ${
                      isPassed ? "bg-neutral-200" : "bg-neutral-700/80"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Micro-Interaction Readout */}
          <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 mt-1 px-1">
            <span>AST Strictness: {sliderVal}%</span>
            <span className="text-neutral-500">tolerance: 0ms drift</span>
          </div>
        </div>
      </div>
    </div>
  );
}
