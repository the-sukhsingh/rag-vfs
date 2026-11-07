"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { DeveloperAvatarIllustration } from "./developer-avatar-illustration";

export function DevelopmentCard() {
  const [viewMode, setViewMode] = useState<"avatar" | "isometric">("avatar");

  return (
    <div className="relative w-full max-w-sm mx-auto h-[320px] sm:h-[340px] flex items-center justify-center select-none">
      {/* Smartphone Hardware Frame */}
      <div className="relative w-56 sm:w-60 h-[320px] sm:h-[340px] bg-white dark:bg-neutral-900 rounded-[44px] border-[5px] border-neutral-200 dark:border-neutral-700/80 shadow-2xl shadow-neutral-300/70 dark:shadow-neutral-950/80 flex flex-col justify-between p-3 overflow-hidden">
        {/* Left Physical Buttons (Volume Rockers) */}
        <div className="absolute -left-[9px] top-16 w-[4px] h-7 bg-neutral-300 dark:bg-neutral-700 rounded-l" />
        <div className="absolute -left-[9px] top-26 w-[4px] h-7 bg-neutral-300 dark:bg-neutral-700 rounded-l" />

        {/* Right Physical Button (Power / Action) */}
        <div className="absolute -right-[9px] top-20 w-[4px] h-10 bg-neutral-300 dark:bg-neutral-700 rounded-r" />

        {/* Dynamic Island Header */}
        <div className="w-full pt-0.5 flex flex-col items-center z-10">
          <div className="w-20 h-5 bg-neutral-950 rounded-full flex items-center justify-between px-2.5 shadow-xs">
            {/* Camera lens */}
            <span className="w-2 h-2 rounded-full bg-neutral-800 border border-neutral-700/70 inline-block" />
            {/* Live sensor indicator dot */}
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
          </div>

          {/* Device Time & Carrier Line */}
          <div className="w-full flex items-center justify-between text-[10px] font-medium text-neutral-400 px-3 mt-1 font-mono">
            <span>9:41</span>
            <div className="flex items-center gap-1 text-[9px]">
              <span>5G</span>
              <span className="inline-block w-3.5 h-2 rounded-xs border border-neutral-400 relative">
                <span className="absolute left-0.5 top-0.5 bottom-0.5 right-0.5 bg-neutral-500 rounded-2xs" />
              </span>
            </div>
          </div>
        </div>

        {/* Center Display: Avatar Illustration or Hairline 3D Engine */}
        <div className="flex-1 my-1.5 flex flex-col items-center justify-center">
          <div className="w-40 sm:w-44 h-44 sm:h-46 bg-neutral-900 rounded-2xl border border-neutral-800 shadow-inner flex flex-col justify-between p-2 relative overflow-hidden group">
            {/* Status Header with subtle view switch */}
            <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 px-1 border-b border-neutral-800/80 pb-1">
              <span className="text-[#F59E0B] font-semibold">
                {viewMode === "avatar" ? "// profile.dev" : "// rubric-deck"}
              </span>
              <button
                type="button"
                onClick={() => setViewMode(viewMode === "avatar" ? "isometric" : "avatar")}
                className="text-[8px] px-1.5 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-mono transition-colors cursor-pointer"
              >
                {viewMode === "avatar" ? "3D ↗" : "Avatar ↗"}
              </button>
            </div>

            {/* Display Body */}
            <div className="flex-1 w-full relative my-1 overflow-hidden flex items-center justify-center">
              {viewMode === "avatar" ? (
                <DeveloperAvatarIllustration />
              ) : (
                <HairlineFigure bare={true} figureName="rubric-deck" autoPlayTour={true} />
              )}
            </div>

            {/* Micro-label footer */}
            <div className="text-[8px] text-neutral-400 font-mono text-center tracking-tight">
              {viewMode === "avatar" ? "Ava // Frontend & Motion" : "deterministic AST proofs"}
            </div>
          </div>
        </div>

        {/* Bottom Swipe Home Indicator Bar */}
        <div className="w-full pb-1 flex justify-center">
          <div className="w-24 h-1 bg-neutral-300 dark:bg-neutral-600 rounded-full" />
        </div>
      </div>
    </div>
  );
}
