"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { FolderGit2, Cpu } from "lucide-react";

export function VfsIngestCard() {
  const [liveReadout, setLiveReadout] = useState("src/auth.service.ts:54–82");

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setLiveReadout(text);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto h-[310px] rounded-2xl bg-neutral-50/70 dark:bg-[#11131a]/90 border border-neutral-200/80 dark:border-white/[0.07] shadow-xs flex flex-col justify-between p-4 overflow-hidden select-none transition-all duration-200 hover:border-neutral-300 dark:hover:border-white/[0.12]">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-neutral-200/60 dark:border-white/[0.06]">
        <div className="flex items-center gap-2 truncate">
          <div className="w-5 h-5 rounded-md bg-[#1E66F5]/10 text-[#1E66F5] flex items-center justify-center shrink-0">
            <FolderGit2 className="w-3 h-3" />
          </div>
          <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">
            github.com/stellar/booking-api
          </span>
        </div>

        <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-medium shrink-0 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          &lt; 210ms VFS
        </span>
      </div>

      {/* Center Stage: Minimal, Spacious Hairline VFS Radar */}
      <div className="flex-1 my-2 flex flex-col items-center justify-center relative">
        {/* Dynamic Readout Pill */}
        <div className="mb-1 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/90 dark:bg-white/[0.05] border border-neutral-200/60 dark:border-white/[0.08] shadow-2xs text-[11px] font-mono text-[#1E66F5] dark:text-blue-400">
          <Cpu className="w-3 h-3 shrink-0" />
          <span className="font-medium truncate">{liveReadout}</span>
        </div>

        {/* 3D Hairline Radar Stage */}
        <div className="w-[245px] h-[180px] relative flex items-center justify-center">
          <HairlineFigure
            bare={true}
            figureName="vfs-radar"
            autoPlayTour={true}
            onReadoutChange={handleReadout}
          />
        </div>
      </div>

      {/* Quiet Footer */}
      <div className="pt-2 border-t border-neutral-200/60 dark:border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
        <span>In-memory Virtual File System</span>
        <span>42 AST Nodes</span>
      </div>
    </div>
  );
}
