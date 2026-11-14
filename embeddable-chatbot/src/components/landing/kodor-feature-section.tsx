import React from 'react';

export function KodorFeatureSection() {
  return (
    <section id="features" className="w-full bg-[#fbfaf8] px-4 sm:px-8 lg:px-12 py-16 sm:py-20 transition-colors border-t border-neutral-200/40">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* ================================================================== */}
        {/* 4 TALL VERTICAL EDITORIAL CARDS WITH WARM ORANGE & TERRACOTTA CRAFT */}
        {/* (PRESERVING KODOR LAYOUT WHILE BATHED IN THE BRAND ORANGE PALETTE)   */}
        {/* ================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* ---------------------------------------------------------------- */}
          {/* CARD 1: WARM ALABASTER CARD WITH REFRACTIVE TERRACOTTA ORB       */}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-[#f4f2ee] p-7 flex flex-col justify-between h-[560px] border border-orange-950/5 shadow-[0_10px_30px_rgba(217,88,41,0.04)] relative overflow-hidden group">
            {/* Top Text */}
            <div className="text-center pt-2 space-y-1">
              <span className="text-xs text-neutral-500 font-medium block">
                A New Dawn,
              </span>
              <h3 className="text-sm font-semibold tracking-tight text-neutral-900 leading-snug">
                The Era of Verifiable Support
              </h3>
            </div>

            {/* Center: Hyper-Detailed 3D Spherical Lens Graphic (Terracotta Refraction) */}
            <div className="my-auto flex justify-center items-center py-4">
              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* Cast Shadow */}
                <div className="absolute -bottom-4 w-28 h-6 bg-orange-950/20 rounded-full blur-md" />
                
                {/* 3D Orb in Terracotta Glass */}
                <div className="relative w-32 h-32 rounded-full shadow-[inset_-8px_-12px_24px_rgba(0,0,0,0.7),inset_8px_8px_16px_rgba(255,255,255,0.75),0_12px_24px_rgba(217,88,41,0.25)] overflow-hidden border border-white/50 bg-gradient-to-br from-[#fb923c] via-[#c2410c] to-[#261005] flex items-center justify-center group-hover:scale-[1.02] transition-transform duration-300">
                  {/* Internal fluid amber/terracotta refraction */}
                  <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-[#9a3412] via-[#fdba74] to-[#431407] opacity-90 blur-[1px]" />
                  <div className="absolute top-3 left-4 w-10 h-6 bg-white/60 rounded-full blur-[2px] rotate-[-25deg]" />
                  <div className="absolute bottom-2 right-4 w-12 h-6 bg-amber-400/40 rounded-full blur-sm" />
                  
                  {/* Geometric core bird mark */}
                  <svg className="relative z-10 w-7 h-7 text-white/95 drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Bottom Meta & Descriptive Text */}
            <div className="text-center space-y-3 pb-1">
              <div>
                <span className="text-[10px] text-neutral-400 font-mono block">Powered by</span>
                <span className="text-xs font-bold tracking-tight text-neutral-900 inline-flex items-center gap-1.5 justify-center">
                  <svg className="h-3 w-3 fill-current text-[#d95829]" viewBox="0 0 24 24">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                  </svg>
                  Docket
                </span>
              </div>
              <p className="text-[11px] text-neutral-600 leading-relaxed font-sans px-1">
                Deterministic in-memory virtual partitions eliminate semantic drift by verifying facts against live documentation trees.
              </p>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* CARD 2: DEEP BURNT TERRACOTTA / OBSIDIAN GRADIENT CARD           */}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-gradient-to-b from-[#2e1309] via-[#1a0a04] to-[#0d0502] p-7 flex flex-col justify-between h-[560px] text-white shadow-[0_15px_35px_rgba(26,10,4,0.35)] relative overflow-hidden group">
            {/* Top Brand & Subtitle */}
            <div className="text-center pt-2 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-tight text-white justify-center">
                <svg className="h-3.5 w-3.5 fill-current text-[#fb923c]" viewBox="0 0 24 24">
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                </svg>
                <span>Docket</span>
              </div>
              <p className="text-xs text-orange-100/90 font-medium leading-relaxed max-w-[210px] mx-auto">
                Bringing the useful in-memory virtual filesystem to the world
              </p>
            </div>

            {/* Center: White Paper / Architecture Spec Code Block in Warm Amber */}
            <div className="my-auto text-center space-y-1.5 py-6">
              <span className="text-[11px] font-mono text-orange-400/80 block tracking-wider uppercase">
                Architecture Spec
              </span>
              <div className="text-xs font-mono font-semibold text-neutral-100 tracking-wide">
                POSIX Virtual Filesystem v2.4
              </div>
              <div className="h-0.5 w-12 bg-[#ea580c] mx-auto mt-2 rounded-full shadow-[0_0_8px_rgba(234,88,12,0.6)]" />
            </div>

            {/* Bottom Descriptive Paragraph */}
            <div className="text-center space-y-2 pb-1">
              <p className="text-[11px] text-neutral-300 leading-relaxed font-sans px-1">
                Every document mounts as a sandboxed virtual partition in RAM, enabling microsecond grep inspection with deterministic line citations.
              </p>
              <p className="text-[10px] text-orange-400/70 font-mono leading-relaxed">
                mount --bind /vfs/docs -&gt; SHA-256 byte-verified
              </p>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* CARD 3: WARM ALABASTER CARD WITH BURNISHED COPPER SPHERE         */}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-[#f4f2ee] p-7 flex flex-col justify-between h-[560px] border border-orange-950/5 shadow-[0_10px_30px_rgba(217,88,41,0.04)] relative overflow-hidden group">
            {/* Top Brand & Mission statement */}
            <div className="text-center pt-2 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-tight text-neutral-900 justify-center">
                <svg className="h-3 w-3 fill-current text-[#d95829]" viewBox="0 0 24 24">
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                </svg>
                <span>Docket</span>
              </div>
              <p className="text-xs text-neutral-700 font-medium leading-relaxed max-w-[210px] mx-auto">
                Designed to explore the intricate relationship and interplay of virtual files and conversational tokens.
              </p>
            </div>

            {/* Mid-Lower Meta text */}
            <div className="text-center pt-4">
              <span className="text-[10px] text-neutral-400 font-mono block">Powered by VFS Kernel</span>
            </div>

            {/* Bottom: "Thinking..." with 3D Burnished Copper Sphere */}
            <div className="flex flex-col items-center justify-center pb-6 space-y-2">
              <span className="text-[11px] font-mono text-neutral-400 tracking-wide">
                Thinking...
              </span>
              
              {/* 3D Copper Metallic Sphere */}
              <div className="relative w-14 h-14 flex items-center justify-center">
                {/* Cast Shadow */}
                <div className="absolute -bottom-2 w-12 h-3 bg-orange-950/25 rounded-full blur-xs" />
                {/* Burnished Copper Sphere */}
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#7c2d12] via-[#c2410c] to-[#fed7aa] shadow-[inset_-4px_-4px_8px_rgba(67,20,7,0.8),inset_4px_4px_8px_rgba(255,255,255,0.7),0_8px_16px_rgba(194,65,12,0.3)] border border-orange-300/40" />
              </div>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* CARD 4: DARK MAHOGANY CARD WITH MASSIVE IRIDESCENT ORANGE SPHERE */}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-gradient-to-b from-[#250e06] via-[#140602] to-[#070201] p-7 flex flex-col justify-between h-[560px] text-white shadow-[0_15px_35px_rgba(20,6,2,0.45)] relative overflow-hidden group">
            {/* Atmospheric bottom warm terracotta glow */}
            <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-48 h-36 bg-orange-600/25 rounded-full blur-3xl pointer-events-none" />

            {/* Top Text */}
            <div className="text-center pt-2">
              <p className="text-xs text-orange-100/90 font-medium leading-relaxed max-w-[210px] mx-auto">
                We unveiled a new suite to simplify the work of utility-era customer support executions.
              </p>
            </div>

            {/* Center: Large 3D Glass / Iridescent Orange Sphere with Docket badge */}
            <div className="my-auto flex justify-center items-center py-2 relative">
              <div className="relative w-44 h-44 flex items-center justify-center">
                {/* Cast Shadow */}
                <div className="absolute -bottom-3 w-32 h-6 bg-black/60 rounded-full blur-md" />
                
                {/* Glass/Iridescent Sphere in Molten Amber & Terracotta */}
                <div className="relative w-40 h-40 rounded-full shadow-[inset_-10px_-14px_28px_rgba(0,0,0,0.8),inset_10px_10px_20px_rgba(255,255,255,0.65),0_15px_30px_rgba(234,88,12,0.35)] overflow-hidden border border-orange-300/30 bg-gradient-to-br from-[#fb923c] via-[#ea580c] to-[#431407] flex items-center justify-center group-hover:scale-[1.02] transition-transform duration-300">
                  <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-[#9a3412] via-[#fed7aa] to-[#290a03] opacity-85 blur-[2px]" />
                  <div className="absolute top-4 left-5 w-14 h-8 bg-white/50 rounded-full blur-[2px] rotate-[-30deg]" />

                  {/* Glass Pill Badge across Sphere */}
                  <div className="relative z-10 rounded-full bg-white/20 backdrop-blur-md px-3.5 py-1 border border-white/40 shadow-sm flex items-center gap-1.5 text-[11px] font-bold text-white tracking-wide">
                    <svg className="h-3 w-3 fill-current text-white" viewBox="0 0 24 24">
                      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                    </svg>
                    <span>Docket</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Meta & Wordmark */}
            <div className="text-center space-y-2 pb-1 relative z-10">
              <p className="text-[11px] text-neutral-300 font-medium leading-relaxed px-2">
                The most advanced virtual file system engine in the world is just revealed
              </p>
              <div className="pt-1">
                <span className="text-xs font-bold tracking-tight text-white inline-flex items-center gap-1.5 justify-center">
                  <svg className="h-3 w-3 fill-current text-[#fb923c]" viewBox="0 0 24 24">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                  </svg>
                  Docket
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
