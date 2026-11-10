"use client";

import React, { useState } from "react";
import { Sliders, Zap, CheckCircle2, Award } from "lucide-react";

interface RubricTrackItem {
  id: string;
  name: string;
  score: number;
  max: number;
  color: string;
  feedback: string;
}

export function RubricDeckCard() {
  const [activeTrackId, setActiveTrackId] = useState<string>("auth");

  const tracks: RubricTrackItem[] = [
    {
      id: "auth",
      name: "Authentication & Security",
      score: 14,
      max: 15,
      color: "bg-emerald-500",
      feedback: "Dual JWT rotation with atomic database revocation verified in AST.",
    },
    {
      id: "routes",
      name: "API Design & Protected Routes",
      score: 20,
      max: 20,
      color: "bg-[#1E66F5]",
      feedback: "Route guards & Bearer tokens validated against strict Zod schemas.",
    },
    {
      id: "logic",
      name: "Core Business & Domain Logic",
      score: 24,
      max: 25,
      color: "bg-amber-500",
      feedback: "ACID transactions with row-level locks prevent race conditions.",
    },
    {
      id: "hygiene",
      name: "Testing & Repo Hygiene",
      score: 10,
      max: 10,
      color: "bg-purple-500",
      feedback: "Unit + integration test suites pass with comprehensive coverage.",
    },
  ];

  const activeTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];

  return (
    <div className="relative w-full max-w-md mx-auto select-none font-sans">
      {/* Floating Groq Engine Badge */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Sliders className="size-3.5" />
          </div>
          <span className="text-xs font-mono font-bold text-neutral-800 dark:text-neutral-200">
            Groq LPU™ Rubric Matrix
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-orange-500/10 text-orange-600 dark:text-orange-400 font-medium">
          <Zap className="size-3" />
          184ms Latency
        </span>
      </div>

      {/* Main Glass Scoring Matrix Surface */}
      <div className="rounded-2xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border border-neutral-200/90 dark:border-neutral-800/80 p-4 shadow-xl shadow-neutral-200/40 dark:shadow-neutral-950/50 space-y-3.5">
        {/* Score Overview Row */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200/70 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <Award className="size-4 text-amber-500" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
              Total Score
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
              94 / 100 pts
            </span>
            <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              RANK #1
            </span>
          </div>
        </div>

        {/* Interactive Track List */}
        <div className="space-y-2">
          {tracks.map((track) => {
            const pct = Math.round((track.score / track.max) * 100);
            const isSelected = track.id === activeTrackId;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setActiveTrackId(track.id)}
                className={`w-full text-left p-2 rounded-xl transition-[background-color,border-color,transform] duration-150 ease-out-emil active:scale-[0.98] cursor-pointer border ${
                  isSelected
                    ? "bg-neutral-100/80 dark:bg-neutral-800/80 border-neutral-300 dark:border-neutral-700 shadow-2xs"
                    : "bg-transparent border-transparent hover:bg-neutral-50 dark:hover:bg-neutral-800/40"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200 truncate pr-2">
                    {track.name}
                  </span>
                  <span className="text-neutral-500 dark:text-neutral-400 shrink-0 font-semibold">
                    {track.score}/{track.max} pts
                  </span>
                </div>
                {/* Score Progress Bar */}
                <div className="w-full h-1.5 rounded-full bg-neutral-200/80 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${track.color} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* AI Note on Selected Track */}
        <div className="p-2.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 text-[10px] font-mono text-neutral-700 dark:text-neutral-300 flex items-start gap-2">
          <CheckCircle2 className="size-3.5 text-[#1E66F5] shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="text-[#1E66F5] font-semibold">{activeTrack.name}:</span>{" "}
            {activeTrack.feedback}
          </div>
        </div>
      </div>
    </div>
  );
}
