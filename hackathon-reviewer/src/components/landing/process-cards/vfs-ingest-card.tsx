"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { FolderTree } from "lucide-react";

export function VfsIngestCard() {
  const [activeReadout, setActiveReadout] = useState<string>("rest");

  const isRest = !activeReadout || activeReadout === "rest";

  return (
    <div className="w-full max-w-md mx-auto select-none font-sans">
      {/* Top Floating Tree Header (Clean & Borderless) */}
      <div className="flex items-center justify-between px-2 mb-2">
        <div className="flex items-center gap-2">
          <FolderTree className="size-4 text-[#1E66F5]" />
          <span className="font-mono text-xs font-bold text-neutral-800 dark:text-neutral-200">
            repo/src
          </span>
        </div>

        {/* Live Reactive File Tree Readout */}
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono transition-colors duration-150 ${
            isRest
              ? "bg-neutral-100/80 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300"
              : "bg-blue-500/10 text-[#1E66F5] dark:text-blue-400 font-semibold"
          }`}
        >
          <span className="tabular-nums">
            {isRest ? "In-Memory VFS · 5 AST Leaf Nodes" : activeReadout}
          </span>
        </div>
      </div>

      {/* Pure Borderless Hairline File Tree Stage */}
      <div className="w-full h-[240px] sm:h-[260px] relative overflow-hidden select-none cursor-crosshair">
        <HairlineFigure
          bare={true}
          figureName="vfs-tree"
          autoPlayTour={true}
          onReadoutChange={setActiveReadout}
        />
      </div>

      {/* Quiet Telemetry Hint (Borderless) */}
      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 dark:text-neutral-500 px-2 pt-1">
        <span>AST Syntax Tree Hierarchy</span>
        <span>0ms Disk I/O (Virtual Memory)</span>
      </div>
    </div>
  );
}
