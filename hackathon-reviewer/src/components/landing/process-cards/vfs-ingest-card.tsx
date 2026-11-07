"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";
import { FolderGit2, Cpu, CheckCircle2 } from "lucide-react";

const VFS_FILES = [
  { path: "src/auth.service.ts", badge: "54–82" },
  { path: "src/routes/guards.ts", badge: "19–42" },
  { path: "src/booking/tx.ts", badge: "108–134" },
  { path: "src/config/env.ts", badge: "12–30" },
  { path: "src/common/jwt.ts", badge: "40–64" },
  { path: "package.json", badge: "AST Ok" },
];

export function VfsIngestCard() {
  const [activeFile, setActiveFile] = useState("src/auth.service.ts");
  const [liveReadout, setLiveReadout] = useState("src/auth.service.ts:54–82");

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setLiveReadout(text);
      const matched = VFS_FILES.find((f) => text.startsWith(f.path));
      if (matched) {
        setActiveFile(matched.path);
      }
    }
  };

  return (
    <div className="relative w-full max-w-xl mx-auto h-[320px] rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-xl shadow-neutral-200/50 dark:shadow-neutral-950/60 overflow-hidden flex flex-col select-none">
      {/* Top Application Bar: Repo Ingestion Chrome */}
      <div className="h-9 px-3 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/70 dark:bg-neutral-900/90 text-[11px]">
        {/* Repo Slug & Status */}
        <div className="flex items-center gap-2 truncate">
          <div className="w-4 h-4 rounded bg-[#1E66F5] text-white flex items-center justify-center font-bold text-[9px] shrink-0">
            <FolderGit2 className="w-2.5 h-2.5" />
          </div>
          <span className="font-semibold text-neutral-800 dark:text-neutral-200 tracking-tight text-[11px] font-mono truncate">
            github.com/stellar/booking-api
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium shrink-0 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            &lt; 210ms VFS
          </span>
        </div>

        {/* View Tabs */}
        <div className="hidden sm:flex items-center gap-3 text-[10px] text-neutral-400 font-mono">
          <span className="text-[#1E66F5] font-semibold border-b border-[#1E66F5] pb-0.5">
            AST Tree
          </span>
          <span className="hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer transition-colors">
            VFS Nodes
          </span>
        </div>
      </div>

      {/* Main Body: File Tree Sidebar + 3D Hairline VFS Stage */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Files Sidebar */}
        <div className="w-32 sm:w-36 border-r border-neutral-100 dark:border-neutral-800 p-2 flex flex-col justify-between bg-neutral-50/40 dark:bg-neutral-900/40 shrink-0 font-mono text-[10px]">
          <div>
            <div className="flex items-center justify-between text-[9px] font-semibold text-neutral-400 uppercase tracking-wider pb-1 px-1">
              <span>VFS In-Memory</span>
              <span className="text-emerald-500 font-bold">42</span>
            </div>

            <div className="space-y-0.5 mt-0.5">
              {VFS_FILES.map((file) => {
                const isActive = file.path === activeFile;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => {
                      setActiveFile(file.path);
                      setLiveReadout(`${file.path}:${file.badge}`);
                    }}
                    className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] transition-colors flex items-center justify-between cursor-pointer truncate ${
                      isActive
                        ? "bg-blue-50 dark:bg-blue-950/50 text-[#1E66F5] font-semibold"
                        : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/60"
                    }`}
                  >
                    <span className="truncate">{file.path.replace("src/", "")}</span>
                    <span className="text-[8px] opacity-70 shrink-0 ml-1">{file.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom VFS Summary */}
          <div className="pt-1.5 border-t border-neutral-100 dark:border-neutral-800/80 text-[8px] text-neutral-400 truncate">
            <span>Deterministic RAM index</span>
          </div>
        </div>

        {/* Right Canvas: Hairline vfs-radar Isometric 3D Figure */}
        <div className="flex-1 bg-neutral-100/60 dark:bg-neutral-950/70 p-3 sm:p-4 relative overflow-hidden flex flex-col justify-between">
          {/* Subtle architectural grid texture */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000006_1px,transparent_1px),linear-gradient(to_bottom,#00000006_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          {/* Top Live Readout Pill */}
          <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xs px-2.5 py-1 rounded-md border border-neutral-200/60 dark:border-neutral-800/60 shadow-2xs">
            <span className="text-[#1E66F5] font-semibold truncate flex items-center gap-1.5">
              <Cpu className="w-3 h-3 text-[#1E66F5] shrink-0" />
              <span>{liveReadout}</span>
            </span>
            <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium shrink-0 ml-1">
              AST Synced
            </span>
          </div>

          {/* Embedded Bare Hairline Figure */}
          <div className="flex-1 w-full relative my-1 overflow-hidden flex items-center justify-center">
            <div className="w-[225px] h-[180px] relative shrink-0">
              <HairlineFigure
                bare={true}
                figureName="vfs-radar"
                autoPlayTour={true}
                onReadoutChange={handleReadout}
              />
            </div>
          </div>

          {/* Designer Pointer Cursor Tag */}
          <div className="absolute right-3 sm:right-6 top-16 sm:top-18 z-20 pointer-events-none flex items-start drop-shadow-md">
            <svg
              className="w-4 h-4 fill-neutral-900 stroke-white stroke-1"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M4 2l16 10-7.5 1.5L9 21z" />
            </svg>
            <div className="ml-1 -mt-1 px-2 py-0.5 rounded-full bg-neutral-900 text-white font-mono text-[9px] font-medium whitespace-nowrap shadow-sm border border-neutral-700/60">
              AST Cursor // 42 Nodes in RAM
            </div>
          </div>

          <div className="relative z-10 text-[8px] text-neutral-400 text-center font-mono">
            hover 3D pillars to inspect deterministic memory AST coordinates
          </div>
        </div>
      </div>
    </div>
  );
}
