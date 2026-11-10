"use client";

import React, { useState } from "react";
import { FolderGit2, FileCode2, CheckCircle2, Cpu, HardDrive } from "lucide-react";

interface VfsFile {
  name: string;
  size: string;
  astNodes: number;
  highlightLine: string;
  symbols: string[];
}

export function VfsIngestCard() {
  const [selectedFile, setSelectedFile] = useState<string>("auth.service.ts");

  const files: VfsFile[] = [
    {
      name: "auth.service.ts",
      size: "4.2 KB",
      astNodes: 42,
      highlightLine: "rotateRefreshToken()",
      symbols: ["rotateRefreshToken()", "prisma.session.update()", "issueTokenPair()"],
    },
    {
      name: "route.guard.ts",
      size: "2.1 KB",
      astNodes: 28,
      highlightLine: "requireAuthMiddleware()",
      symbols: ["requireAuthMiddleware()", "extractBearerToken()", "verifyRole()"],
    },
    {
      name: "booking.tx.ts",
      size: "6.8 KB",
      astNodes: 64,
      highlightLine: "$transaction(async tx)",
      symbols: ["$transaction()", "checkSeatInventory()", "commitPayment()"],
    },
    {
      name: "schema.prisma",
      size: "3.4 KB",
      astNodes: 19,
      highlightLine: "model Session",
      symbols: ["model Session", "model User", "@relation(cascade)"],
    },
  ];

  const current = files.find((f) => f.name === selectedFile) || files[0];

  return (
    <div className="relative w-full max-w-md mx-auto select-none font-sans">
      {/* Floating Intake Pill */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-[#1E66F5]/10 text-[#1E66F5] flex items-center justify-center">
            <FolderGit2 className="size-3.5" />
          </div>
          <span className="text-xs font-mono font-bold text-neutral-800 dark:text-neutral-200">
            repo/booking-api
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
          In-Memory VFS Mount
        </span>
      </div>

      {/* Main Glass Visualizer Surface */}
      <div className="rounded-2xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border border-neutral-200/90 dark:border-neutral-800/80 p-4 shadow-xl shadow-neutral-200/40 dark:shadow-neutral-950/50 space-y-3.5">
        {/* File Navigator Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {files.map((file) => {
            const isSelected = file.name === selectedFile;
            return (
              <button
                key={file.name}
                type="button"
                onClick={() => setSelectedFile(file.name)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap transition-[background-color,color,transform] duration-150 ease-out-emil active:scale-[0.97] cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-[#1E66F5] text-white font-semibold shadow-xs"
                    : "bg-neutral-100 dark:bg-neutral-800/60 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800"
                }`}
              >
                <FileCode2 className="size-3" />
                <span>{file.name}</span>
              </button>
            );
          })}
        </div>

        {/* AST Inspection Grid */}
        <div className="rounded-xl bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200/70 dark:border-neutral-800 p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-neutral-400 dark:text-neutral-500">
              AST Symbol Graph:
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="size-3" />
              {current.astNodes} AST Nodes Indexed
            </span>
          </div>

          {/* Symbol Chips */}
          <div className="flex flex-wrap gap-1.5">
            {current.symbols.map((sym, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-[10px] font-mono text-neutral-700 dark:text-neutral-300 shadow-2xs"
              >
                {sym}
              </span>
            ))}
          </div>

          {/* Extracted Focus Line */}
          <div className="pt-1.5 border-t border-neutral-200/60 dark:border-neutral-800/60 flex items-center justify-between text-[10px] font-mono">
            <span className="text-neutral-500 dark:text-neutral-400">
              Target Signature:
            </span>
            <span className="text-[#1E66F5] font-semibold">
              {current.highlightLine}
            </span>
          </div>
        </div>

        {/* Telemetry Footer */}
        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 pt-1 border-t border-neutral-100 dark:border-neutral-800/60">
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
