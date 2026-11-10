"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { FolderGit2, Cpu, HardDrive } from "lucide-react";

export function VfsIngestCard() {
  const [activeReadout, setActiveReadout] = useState<string>("rest");

  const handleReadoutChange = (text: string) => {
    setActiveReadout(text);
  };

  const isRest = !activeReadout || activeReadout === "rest";

  return (
    <div className="relative w-full max-w-md mx-auto select-none font-sans">
      {/* Top Header Pill */}
      <div className="flex items-center justify-between mb-2.5 px-1 text-xs">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-[#1E66F5]/10 text-[#1E66F5] flex items-center justify-center shrink-0">
            <FolderGit2 className="size-3.5" />
          </div>
          <span className="font-mono font-bold text-neutral-800 dark:text-neutral-200 text-xs">
            repo/booking-api
          </span>
        </div>

        {/* Live Reactive Readout Pill */}
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono transition-colors duration-200 ${
            isRest
              ? "bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border border-neutral-200/60 dark:border-neutral-700/60"
              : "bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] dark:text-blue-400 border border-blue-200/80 dark:border-blue-900/60 font-semibold"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              isRest ? "bg-neutral-400" : "bg-[#1E66F5] animate-pulse"
            }`}
          />
          <span className="tabular-nums">
            {isRest ? "In-Memory VFS · 49 Nodes" : activeReadout}
          </span>
        </div>
      </div>

      {/* Main Minimal Hairline Surface */}
      <div className="rounded-2xl bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border border-neutral-200/90 dark:border-neutral-800/80 p-3 sm:p-4 shadow-xl shadow-neutral-200/30 dark:shadow-neutral-950/40 space-y-2">
        {/* Hairline Isometric AST Radar Stage */}
        <div className="w-full h-[220px] sm:h-[240px] relative overflow-hidden rounded-xl bg-neutral-50/50 dark:bg-neutral-950/50 border border-neutral-200/60 dark:border-neutral-800/60 cursor-crosshair">
          <HairlineFigure
            bare={true}
            figureName="vfs-radar"
            autoPlayTour={true}
            onReadoutChange={handleReadoutChange}
          />
        </div>

        {/* Minimal Telemetry Footer */}
        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 pt-1 px-1">
          <div className="flex items-center gap-1.5">
            <Cpu className="size-3 text-neutral-400" />
            <span>0ms Disk I/O (Virtual Memory)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <HardDrive className="size-3 text-neutral-400" />
            <span>14.2 MB Heap</span>
          </div>
        </div>
      </div>
    </div>
  );
}
