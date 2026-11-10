"use client";

import React from "react";
import { ExternalLink, Send } from "lucide-react";

export function DurablePipelineCard() {
  return (
    <div className="relative w-full max-w-md mx-auto h-[340px] sm:h-[350px] bg-white dark:bg-neutral-900 rounded-2xl shadow-xl shadow-neutral-200/50 dark:shadow-neutral-950/60 border border-neutral-200/90 dark:border-neutral-800 overflow-hidden flex flex-col justify-between select-none">
      {/* Chat Window Header */}
      <div className="h-9 px-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/70 dark:bg-neutral-900/90 text-xs shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-neutral-800 dark:text-neutral-100 text-[11px] sm:text-xs">
            #daily-audit
          </span>
          <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-neutral-200/70 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
            Mainline
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 font-medium font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-3 space-y-2.5 overflow-hidden text-xs flex flex-col justify-between">
        {/* Date Stamp Pill */}
        <div className="text-center">
          <span className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
            Today
          </span>
        </div>

        {/* Message 1: Alex */}
        <div className="flex items-start gap-2 max-w-[88%]">
          <div className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-[9px] font-bold text-neutral-700 dark:text-neutral-200 shrink-0">
            A
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-neutral-800 dark:text-neutral-200 text-[10px]">
                Alex
              </span>
              <span className="text-[8px] text-neutral-400">9:41 AM</span>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-2xl rounded-tl-sm px-3 py-1.5 leading-relaxed text-[10px]">
              Can we verify the dual refresh token rotation in booking-api?
            </div>
          </div>
        </div>

        {/* Message 2: Ava (Royal Blue bubble with Inngest Link Card) */}
        <div className="flex items-start justify-end gap-2 max-w-[94%] ml-auto">
          <div className="space-y-0.5 text-right">
            <div className="flex items-center justify-end gap-1.5">
              <span className="text-[8px] text-neutral-400">9:42 AM</span>
              <span className="font-semibold text-neutral-800 dark:text-neutral-200 text-[10px]">
                Ava
              </span>
            </div>
            <div className="bg-[#1E66F5] text-white rounded-2xl rounded-tr-sm p-2.5 text-left text-[10px] leading-relaxed shadow-xs">
              <p>
                Verified in AST. Line proof extracted at src/auth/auth.service.ts:54–82 with atomic database lock.
              </p>

              {/* Inngest/Vercel Preview Link Card */}
              <div className="mt-2 bg-black/20 hover:bg-black/30 border border-white/20 rounded-xl p-2 transition-[background-color,transform] duration-150 ease-out-emil active:scale-[0.98] cursor-pointer">
                <div className="text-[8px] uppercase tracking-wider text-white/70 font-mono">
                  INNGEST.COM
                </div>
                <div className="flex items-center justify-between text-[10px] font-medium text-white mt-0.5">
                  <span>Preview - audit-run-8f91</span>
                  <ExternalLink className="w-2.5 h-2.5 text-white/80" />
                </div>
              </div>
            </div>
          </div>
          <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/60 flex items-center justify-center text-[9px] font-bold text-[#1E66F5] shrink-0">
            Av
          </div>
        </div>

        {/* Message 3: Alex follow up */}
        <div className="flex items-start gap-2 max-w-[88%]">
          <div className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center text-[9px] font-bold text-neutral-700 dark:text-neutral-200 shrink-0">
            A
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-neutral-800 dark:text-neutral-200 text-[10px]">
                Alex
              </span>
              <span className="text-[8px] text-neutral-400">9:46 AM</span>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-2xl rounded-tl-sm px-3 py-1.5 leading-relaxed text-[10px]">
              10/10 points verified. Pushing final score to leaderboard.
            </div>
          </div>
        </div>
      </div>

      {/* Chat Input Bar */}
      <div className="h-9 px-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-400 bg-neutral-50/50 dark:bg-neutral-900/50 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="text-neutral-300 dark:text-neutral-600 text-xs">◆</span>
          <span className="text-[10px]">Message #daily-audit</span>
        </div>
        <button
          type="button"
          aria-label="Send message"
          className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors p-1"
        >
          <Send className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
