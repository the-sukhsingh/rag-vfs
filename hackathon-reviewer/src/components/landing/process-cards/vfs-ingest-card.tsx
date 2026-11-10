"use client";

import React, { useState } from "react";
import HairlineFigure from "@/components/hairline/hairline-figure";

export function VfsIngestCard() {
  const [activeFile, setActiveFile] = useState("auth.service.ts");
  const [liveReadout, setLiveReadout] = useState("auth.service.ts:54–82");

  const files = [
    "auth.service.ts",
    "route.guard.ts",
    "booking.tx.ts",
    "config.env.ts",
    "schema.prisma",
    "package.json",
    "middleware.ts",
  ];

  const handleReadout = (text: string) => {
    if (text && text !== "rest") {
      setLiveReadout(text.replace("src/", ""));
      const matched = files.find((f) => text.includes(f));
      if (matched) {
        setActiveFile(matched);
      }
    }
  };

  return (
    <div className="relative w-full max-w-xl mx-auto h-[320px] rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-xl shadow-neutral-200/50 dark:shadow-neutral-950/60 overflow-hidden flex flex-col select-none">
      {/* Top Application Bar */}
      <div className="h-9 px-3 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/70 dark:bg-neutral-900/90 text-[11px]">
        {/* Left window actions & title */}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-[#1E66F5] text-white flex items-center justify-center font-bold text-[9px]">
            A
          </div>
          <span className="font-semibold text-neutral-800 dark:text-neutral-200 tracking-tight text-[11px] font-mono">
            VFS Studio v2.2
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
            &lt; 210ms
          </span>
        </div>

        {/* Right Tab Hints */}
        <div className="flex items-center gap-3 text-[10px] text-neutral-400 font-mono">
          <span className="hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer transition-colors">
            AST Tree
          </span>
          <span className="hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer transition-colors font-medium text-neutral-600 dark:text-neutral-300">
            VFS Nodes
          </span>
        </div>
      </div>

      {/* Main Workspace Body: Sidebar + Canvas */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Files Sidebar */}
        <div className="w-24 sm:w-28 border-r border-neutral-100 dark:border-neutral-800 p-2 flex flex-col gap-1 bg-neutral-50/40 dark:bg-neutral-900/40 shrink-0 font-mono">
          <div className="flex items-center justify-between text-[9px] font-semibold text-neutral-400 uppercase tracking-wider pb-1 px-1">
            <span>Files</span>
            <span className="text-[8px]">▾</span>
          </div>

          <div className="space-y-0.5">
            {files.map((file) => {
              const isActive = file === activeFile;
              return (
                <button
                  key={file}
                  type="button"
                  onClick={() => {
                    setActiveFile(file);
                    setLiveReadout(`${file}:54–82`);
                  }}
                  className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] transition-[background-color,color,transform] duration-150 ease-out-emil active:scale-[0.98] flex items-center justify-between cursor-pointer ${
                    isActive
                      ? "bg-blue-50 dark:bg-blue-950/50 text-[#1E66F5] font-semibold"
                      : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/60"
                  }`}
                >
                  <span className="truncate">{file}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Canvas Area with Floating Artboards */}
        <div className="flex-1 bg-neutral-100/60 dark:bg-neutral-950/70 p-3 sm:p-4 relative overflow-hidden flex items-center justify-center gap-3">
          {/* Canvas dotted texture */}
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:12px_12px] opacity-40 pointer-events-none" />

          {/* Wireframe Artboard 1 (Mobile Wireframe Mockup) */}
          <div className="w-24 sm:w-28 h-56 bg-white dark:bg-neutral-900 rounded-xl shadow-md border border-neutral-200/70 dark:border-neutral-800 p-2.5 flex flex-col justify-between shrink-0 relative z-10 transition-transform duration-200 ease-out-emil hover:-translate-y-0.5">
            <div className="space-y-1.5">
              {/* Header skeleton */}
              <div className="flex items-center justify-between pb-1 border-b border-neutral-100 dark:border-neutral-800">
                <div className="w-3 h-3 rounded bg-neutral-200 dark:bg-neutral-700" />
                <div className="w-6 h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
              </div>
              {/* Hero AST node skeleton */}
              <div className="w-full h-14 rounded-lg bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200/40 dark:border-neutral-700/40 flex items-center justify-center">
                <div className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-700 opacity-60" />
              </div>
              {/* Text lines */}
              <div className="space-y-1 pt-1">
                <div className="w-full h-1.5 rounded-full bg-neutral-200/90 dark:bg-neutral-700" />
                <div className="w-3/4 h-1.5 rounded-full bg-neutral-200/60 dark:bg-neutral-800" />
                <div className="w-1/2 h-1.5 rounded-full bg-neutral-200/40 dark:bg-neutral-800" />
              </div>
            </div>

            {/* CTA Button skeleton */}
            <div className="w-full h-4 rounded-full bg-[#1E66F5]/90 flex items-center justify-center">
              <div className="w-8 h-1 rounded-full bg-white/80" />
            </div>
          </div>

          {/* Artboard 2 (Interactive Hairline Isometric 3D VFS Radar) */}
          <div className="w-40 sm:w-48 h-56 bg-white dark:bg-neutral-900 rounded-xl shadow-md border border-neutral-200/70 dark:border-neutral-800 p-2.5 flex flex-col justify-between relative z-10 transition-transform duration-200 ease-out-emil hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 pb-1 border-b border-neutral-100 dark:border-neutral-800">
              <span className="truncate text-[#1E66F5] font-semibold">// {liveReadout}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            {/* Embedded Hairline Figure with explicit dimensions */}
            <div className="flex-1 w-full relative my-1 overflow-hidden rounded-md bg-neutral-50/50 dark:bg-neutral-950/40 flex items-center justify-center">
              <div className="w-[170px] h-[136px] relative">
                <HairlineFigure
                  bare={true}
                  figureName="vfs-radar"
                  autoPlayTour={true}
                  onReadoutChange={handleReadout}
                />
              </div>
            </div>

            <div className="text-[8px] text-neutral-400 text-center font-mono">
              hover pillars to inspect AST
            </div>
          </div>

          {/* Designer Pointer Cursor with Name Tag */}
          <div className="absolute right-2 sm:right-4 top-16 sm:top-18 z-20 pointer-events-none flex items-start drop-shadow-md">
            <svg
              className="w-4 h-4 fill-neutral-900 stroke-white stroke-1"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M4 2l16 10-7.5 1.5L9 21z" />
            </svg>
            <div className="ml-1 -mt-1 px-2 py-0.5 rounded-full bg-neutral-900 text-white font-mono text-[9px] font-medium whitespace-nowrap shadow-sm border border-neutral-700/60">
              Alex // AST Lead
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
