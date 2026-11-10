"use client";

import React, { useState } from "react";
import { Zap, CheckCircle2, ArrowRight, Webhook, Activity, BellRing } from "lucide-react";

interface PipelineStep {
  id: string;
  label: string;
  action: string;
  latency: string;
  status: "done" | "running";
}

export function DurablePipelineCard() {
  const [activeStepId, setActiveStepId] = useState<string>("webhook");

  const steps: PipelineStep[] = [
    {
      id: "clone",
      label: "Step 1",
      action: "repo.clone",
      latency: "410ms",
      status: "done",
    },
    {
      id: "vfs",
      label: "Step 2",
      action: "vfs.ast_parse",
      latency: "320ms",
      status: "done",
    },
    {
      id: "groq",
      label: "Step 3",
      action: "groq.grade",
      latency: "680ms",
      status: "done",
    },
    {
      id: "webhook",
      label: "Step 4",
      action: "webhook.post",
      latency: "190ms",
      status: "done",
    },
  ];

  return (
    <div className="relative w-full max-w-md mx-auto select-none font-sans">
      {/* Floating Inngest Pipeline Pill */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Zap className="size-3.5" />
          </div>
          <span className="text-xs font-mono font-bold text-neutral-800 dark:text-neutral-200">
            inngest/eval.repo.v2
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Durable DAG Running
        </span>
      </div>

      {/* Main Glass Pipeline Surface */}
      <div className="rounded-2xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border border-neutral-200/90 dark:border-neutral-800/80 p-4 shadow-xl shadow-neutral-200/40 dark:shadow-neutral-950/50 space-y-3.5">
        {/* Step Flow Nodes (Horizontal Flow) */}
        <div className="grid grid-cols-4 gap-1.5">
          {steps.map((step) => {
            const isSelected = step.id === activeStepId;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStepId(step.id)}
                className={`p-2 rounded-xl text-left transition-[background-color,border-color,transform] duration-150 ease-out-emil active:scale-[0.97] cursor-pointer border ${
                  isSelected
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 shadow-2xs"
                    : "bg-neutral-50 dark:bg-neutral-950/50 border-neutral-200/70 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] font-mono font-bold text-neutral-400 uppercase">
                    {step.label}
                  </span>
                  <CheckCircle2 className="size-3 text-emerald-500" />
                </div>
                <div className="text-[10px] font-mono font-semibold text-neutral-800 dark:text-neutral-200 truncate">
                  {step.action}
                </div>
                <div className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400">
                  {step.latency}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Webhook / Leaderboard Dispatch Card */}
        <div className="rounded-xl bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200/70 dark:border-neutral-800 p-3 space-y-2 font-mono text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Webhook className="size-3.5 text-[#1E66F5]" />
              <span>Outbound Dispatch</span>
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
              200 OK
            </span>
          </div>

          <div className="p-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-1">
            <div className="text-[10px] text-neutral-700 dark:text-neutral-300 flex items-center justify-between">
              <span className="flex items-center gap-1 text-[#1E66F5]">
                <BellRing className="size-3" />
                <span>Discord Webhook</span>
              </span>
              <span className="text-[9px] text-neutral-400">#hackathon-live</span>
            </div>
            <div className="text-[9px] text-neutral-500 dark:text-neutral-400 truncate">
              {`{ event: "evaluation.completed", repo: "booking-api", score: 94, rank: 1 }`}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-neutral-500 dark:text-neutral-400 pt-0.5">
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Activity className="size-3" />
              <span>Leaderboard Updated</span>
            </span>
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">
              Rank #1 Assigned
            </span>
          </div>
        </div>

        {/* Telemetry Footer */}
        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 pt-1 border-t border-neutral-100 dark:border-neutral-800/60">
          <div className="flex items-center gap-1 text-neutral-600 dark:text-neutral-300">
            <span>Durable Inngest Functions</span>
          </div>
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">0 Retries · Auto-Recover</span>
        </div>
      </div>
    </div>
  );
}
