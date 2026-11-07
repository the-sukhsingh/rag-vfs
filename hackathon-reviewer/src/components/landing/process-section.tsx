"use client";

import React from "react";
import {
  DesigningCard,
  DevelopmentCard,
  MicrointeractionsCard,
  CommunicationCard,
} from "./process-cards";

export function ProcessSection() {
  return (
    <section className="py-16 sm:py-24 space-y-12">
      {/* Section Header */}
      <div className="space-y-2.5 text-left max-w-2xl">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          A process tuned for momentum
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
          Design, build, polish, and stay in sync. Nothing gets lost in the handoff.
        </p>
      </div>

      {/* 2x2 Dotted Quadrant Grid */}
      <div className="relative rounded-3xl border border-neutral-200/90 dark:border-neutral-800 bg-[radial-gradient(#e5e7eb_1.5px,transparent_1.5px)] dark:bg-[radial-gradient(#262626_1.5px,transparent_1.5px)] [background-size:18px_18px] bg-white dark:bg-neutral-950 overflow-hidden shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ================================================================== */}
          {/* Quadrant 1: Designing                                              */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 border-b md:border-r border-dashed border-neutral-200 dark:border-neutral-800/80 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <DesigningCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1E66F5] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                1
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Designing
                </strong>{" "}
                with top notch attention to detail for every pixel.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 2: Development                                            */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 border-b border-dashed border-neutral-200 dark:border-neutral-800/80 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <DevelopmentCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F59E0B] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                2
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Development
                </strong>{" "}
                with the latest stack and tools, performance optimized and scalable.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 3: Microinteractions                                      */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 md:border-r border-dashed border-neutral-200 dark:border-neutral-800/80 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <MicrointeractionsCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F43F5E] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                3
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Microinteractions
                </strong>{" "}
                that feel intentional and makes your webpage unique.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 4: Communication                                          */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <CommunicationCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F97316] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                4
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Communication
                </strong>{" "}
                with clear and concise channel, regular updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
