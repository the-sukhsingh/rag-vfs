"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/80 dark:border-neutral-800/80 bg-background text-muted-foreground font-sans transition-colors duration-200">
      <div className="w-full max-w-6xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-12">
        {/* Top Segment: Brand Identity, Mission & Engine Health */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          {/* Brand & Editorial Mission */}
          <div className="space-y-3.5 max-w-md">
            <div className="flex items-center gap-2.5">
              <Link href="/" className="flex items-center gap-2 group select-none">
                <div className="w-7 h-7 rounded-lg bg-[#1E66F5] text-white flex items-center justify-center font-bold text-xs shadow-xs group-hover:scale-105 group-active:scale-95 transition-transform duration-150 ease-out-emil">
                  K
                </div>
                <span className="font-bold text-sm tracking-tight text-foreground group-hover:text-[#1E66F5] transition-colors">
                  Kiroween
                </span>
              </Link>
              <span className="text-neutral-300 dark:text-neutral-700 font-mono text-xs">/</span>
              <span className="font-mono text-xs text-muted-foreground">
                Autonomous Code Judge
              </span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed [text-wrap:pretty]">
              Deterministic repository evaluation engine with in-memory Virtual File System (VFS) traversal, AST semantic line proofs, and Groq LPU™ parallel rubric scoring.
            </p>
          </div>

          {/* Real-Time Engine Health Pill */}
          <div className="flex md:justify-end">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#0c0d12] text-xs font-mono shadow-2xs">
              <span className="size-2 rounded-full bg-emerald-500 shrink-0 ring-4 ring-emerald-500/20" />
              <span className="text-neutral-900 dark:text-neutral-100 font-semibold">
                All Engines Operational
              </span>
              <span className="text-neutral-300 dark:text-neutral-700">·</span>
              <span className="text-neutral-500 dark:text-neutral-400">0ms RAM VFS</span>
            </div>
          </div>
        </div>

        {/* Middle Segment: Structured Navigation & Technical Specifications */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-border/60 dark:border-neutral-800/60 text-xs">
          {/* Column 1: Core Platform */}
          <div className="space-y-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
              Platform
            </span>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/evaluate"
                  className="hover:text-foreground transition-colors duration-150 inline-flex items-center gap-1 group"
                >
                  <span>Evaluation Studio</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-neutral-400" />
                </Link>
              </li>
              <li>
                <Link
                  href="/leaderboard"
                  className="hover:text-foreground transition-colors duration-150 inline-flex items-center gap-1 group"
                >
                  <span>Submissions Leaderboard</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-neutral-400" />
                </Link>
              </li>
              <li>
                <Link
                  href="/rubrics"
                  className="hover:text-foreground transition-colors duration-150 inline-flex items-center gap-1 group"
                >
                  <span>Grand-Final Rubrics</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-neutral-400" />
                </Link>
              </li>
              <li>
                <Link
                  href="/settings"
                  className="hover:text-foreground transition-colors duration-150 inline-flex items-center gap-1 group"
                >
                  <span>Orchestration Settings</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-neutral-400" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Architectural Engines */}
          <div className="space-y-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
              Engines
            </span>
            <ul className="space-y-2 text-neutral-600 dark:text-neutral-400">
              <li>In-Memory VFS (RAM)</li>
              <li>Groq LPU™ Inference</li>
              <li>Inngest Durable DAGs</li>
              <li>Deterministic SQLite</li>
            </ul>
          </div>

          {/* Column 3: Proof Disciplines */}
          <div className="space-y-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
              Proof Disciplines
            </span>
            <ul className="space-y-2 text-neutral-600 dark:text-neutral-400">
              <li>Authentication & JWT Rotation</li>
              <li>Booking Concurrency Locks</li>
              <li>Clean Architecture & DI</li>
              <li>Frontend SPA Hydration</li>
            </ul>
          </div>

          {/* Column 4: Verification Standards */}
          <div className="space-y-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
              Verification Specs
            </span>
            <ul className="space-y-2 text-neutral-600 dark:text-neutral-400 font-mono text-[11px]">
              <li>AST Query Matchers</li>
              <li>Source-Code Calipers</li>
              <li>SHA-256 Digest Hashes</li>
              <li>Zero-Hallucination Audit</li>
            </ul>
          </div>
        </div>

        {/* Bottom Segment: Copyright & Engine Telemetry */}
        <div className="pt-8 border-t border-border/60 dark:border-neutral-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span>© 2026 Autonomous Hackathon Reviewer</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Kiroween Grand-Final</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-neutral-500 dark:text-neutral-400">
            <span>TypeScript 5.8</span>
            <span>·</span>
            <span>Next.js 15.1</span>
            <span>·</span>
            <span>Groq LPU™</span>
            <span>·</span>
            <span>Inngest v3</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

