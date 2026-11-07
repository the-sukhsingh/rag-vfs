"use client";

import React, { useState, useRef, useCallback } from "react";

export function MicrointeractionsCard() {
  const [sliderVal, setSliderVal] = useState(42);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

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
      <div className="w-full bg-white dark:bg-neutral-900 rounded-2xl shadow-xl shadow-neutral-200/50 dark:shadow-neutral-950/60 border border-neutral-200/90 dark:border-neutral-800 p-6 sm:p-7 flex flex-col justify-between">
        {/* Top Text Content */}
        <div className="space-y-3">
          <h3 className="text-sm sm:text-base font-semibold text-neutral-800 dark:text-neutral-100 leading-snug">
            This is an interactive slider created for you only with motion.
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
            We know that{" "}
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-[#1E66F5] text-white text-[10px] font-bold mx-0.5 align-middle">
              1
            </span>{" "}
            can be expensive, that&apos;s why we are here.
          </p>
        </div>

        {/* Interactive Motion Slider */}
        <div className="pt-6 pb-2">
          <div
            ref={trackRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative w-full h-11 bg-neutral-900 dark:bg-black rounded-full overflow-hidden select-none cursor-ew-resize flex items-center px-4 border border-neutral-800 shadow-inner group"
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
                    className={`w-[1px] h-3.5 transition-colors duration-150 ${
                      isPassed
                        ? "bg-neutral-200"
                        : "bg-neutral-700/80"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Micro-Interaction Readout */}
          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mt-2.5 px-1">
            <span>motion.scrub({sliderVal}%)</span>
            <span className="text-neutral-500">spring: 120ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}

