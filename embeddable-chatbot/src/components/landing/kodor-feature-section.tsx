import React from 'react';

export function KodorFeatureSection() {
  return (
    <section id="features" className="w-full bg-[#f4f5f6] px-4 sm:px-8 lg:px-12 py-16 transition-colors">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* ================================================================== */}
        {/* 4 TALL VERTICAL CARDS (EXACTLY MATCHING KODOR IMAGE 2)             */}
        {/* ================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* ---------------------------------------------------------------- */}
          {/* CARD 1: LIGHT OFF-WHITE CARD WITH MULTI-LAYER REFRACTIVE ORB     */}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-[#eceef1] p-7 flex flex-col justify-between h-[560px] border border-white/80 shadow-[0_10px_30px_rgba(0,0,0,0.03)] relative overflow-hidden group">
            {/* Top Text */}
            <div className="text-center pt-2 space-y-1">
              <span className="text-xs text-neutral-500 font-medium block">
                A New Dawn,
              </span>
              <h3 className="text-sm font-semibold tracking-tight text-neutral-900 leading-snug">
                The Era of Verifiable Support
              </h3>
            </div>

            {/* Center: Hyper-Detailed 3D Spherical Lens Graphic (KODOR Art) */}
            <div className="my-auto flex justify-center items-center py-4">
              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* Cast Shadow */}
                <div className="absolute -bottom-4 w-28 h-6 bg-neutral-900/15 rounded-full blur-md" />
                
                {/* 3D Orb */}
                <div className="relative w-32 h-32 rounded-full shadow-[inset_-8px_-12px_24px_rgba(0,0,0,0.7),inset_8px_8px_16px_rgba(255,255,255,0.8),0_12px_24px_rgba(0,0,0,0.2)] overflow-hidden border border-white/50 bg-gradient-to-br from-[#f87171] via-[#881337] to-[#1c1917] flex items-center justify-center">
                  {/* Internal fluid/crystalline core refraction */}
                  <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-[#991b1b] via-[#fca5a5] to-[#450a0a] opacity-90 blur-[1px]" />
                  <div className="absolute top-3 left-4 w-10 h-6 bg-white/60 rounded-full blur-[2px] rotate-[-25deg]" />
                  <div className="absolute bottom-2 right-4 w-12 h-6 bg-rose-400/40 rounded-full blur-sm" />
                  
                  {/* Subtle Geometric core mark */}
                  <svg className="relative z-10 w-7 h-7 text-white/90 drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
                  <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                  </svg>
                  RAG<span className="text-orange-500 font-bold">·</span>VFS
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-sans px-1">
                The 2026 Sentracore VFS Summit heralds the dawn of a new era for customer support. Built upon deterministic in-memory virtual file verification.
              </p>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* CARD 2: DEEP MIDNIGHT NAVY-TO-BLACK GRADIENT CARD (KODOR EXACT)  */}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-gradient-to-b from-[#0c234b] via-[#051329] to-[#010814] p-7 flex flex-col justify-between h-[560px] text-white shadow-[0_15px_35px_rgba(3,15,38,0.3)] relative overflow-hidden group">
            {/* Top Brand & Subtitle */}
            <div className="text-center pt-2 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-tight text-white justify-center">
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                </svg>
                <span>RAG<span className="text-orange-400">·</span>VFS</span>
              </div>
              <p className="text-xs text-neutral-300 font-medium leading-relaxed max-w-[210px] mx-auto">
                Bringing the useful in-memory virtual filesystem to the world
              </p>
            </div>

            {/* Center: White Paper / Architecture Spec Code Block */}
            <div className="my-auto text-center space-y-1.5 py-6">
              <span className="text-[11px] font-mono text-neutral-400 block tracking-wider">
                White Paper code
              </span>
              <div className="text-xs font-mono font-semibold text-neutral-100 tracking-wide">
                Virtual File System MDWQ 2026
              </div>
              <div className="h-0.5 w-12 bg-sky-500/50 mx-auto mt-2 rounded-full" />
            </div>

            {/* Bottom Descriptive Paragraph */}
            <div className="text-center space-y-2 pb-1">
              <p className="text-[11px] text-neutral-400 leading-relaxed font-sans px-1">
                The 2026 VFS engine heralds the dawn of a new era for LLM accuracy. Drawing inspiration from in-memory RAM caches, we built upon and evolved deterministic line verification.
              </p>
              <p className="text-[10px] text-neutral-500 font-mono leading-relaxed">
                A deterministic partition evolves throughout the life of the session, forever mapping memory slices.
              </p>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* CARD 3: LIGHT MINIMALIST CARD WITH DARK CHROME METALLIC ORB      */}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-[#eceef1] p-7 flex flex-col justify-between h-[560px] border border-white/80 shadow-[0_10px_30px_rgba(0,0,0,0.03)] relative overflow-hidden group">
            {/* Top Brand & Mission statement */}
            <div className="text-center pt-2 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-tight text-neutral-900 justify-center">
                <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                </svg>
                <span>RAG<span className="text-orange-500">·</span>VFS</span>
              </div>
              <p className="text-xs text-neutral-700 font-medium leading-relaxed max-w-[210px] mx-auto">
                Designed to explore the intricate relationship and interplay of virtual files and conversational tokens.
              </p>
            </div>

            {/* Mid-Lower Meta text */}
            <div className="text-center pt-4">
              <span className="text-[10px] text-neutral-400 font-mono block">Powered by VFS Kernel</span>
            </div>

            {/* Bottom: "Thinking..." with 3D Dark Metallic Chrome Marble (KODOR Exact) */}
            <div className="flex flex-col items-center justify-center pb-6 space-y-2">
              <span className="text-[11px] font-mono text-neutral-400 tracking-wide">
                Thinking...
              </span>
              
              {/* 3D Dark Chrome Marble */}
              <div className="relative w-14 h-14 flex items-center justify-center">
                {/* Cast Shadow */}
                <div className="absolute -bottom-2 w-12 h-3 bg-neutral-900/30 rounded-full blur-xs" />
                {/* Metallic Sphere */}
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#1e293b] via-[#475569] to-[#94a3b8] shadow-[inset_-4px_-4px_8px_rgba(0,0,0,0.8),inset_4px_4px_8px_rgba(255,255,255,0.7),0_8px_16px_rgba(0,0,0,0.3)] border border-slate-400/40" />
              </div>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* CARD 4: DARK CARD WITH MASSIVE IRIDESCENT SPHERE & REFRACTIVE CORE*/}
          {/* ---------------------------------------------------------------- */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-gradient-to-b from-[#111827] via-[#0b1120] to-[#030712] p-7 flex flex-col justify-between h-[560px] text-white shadow-[0_15px_35px_rgba(0,0,0,0.4)] relative overflow-hidden group">
            {/* Subtle atmospheric bottom cyan glow like Kodor Card 4 */}
            <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-48 h-36 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* Top Text */}
            <div className="text-center pt-2">
              <p className="text-xs text-neutral-300 font-medium leading-relaxed max-w-[210px] mx-auto">
                We unveiled a new suite to simplify the work of utility-era customer support executions.
              </p>
            </div>

            {/* Center: Large 3D Glass / Iridescent Sphere with RAG-VFS badge */}
            <div className="my-auto flex justify-center items-center py-2 relative">
              <div className="relative w-44 h-44 flex items-center justify-center">
                {/* Cast Shadow */}
                <div className="absolute -bottom-3 w-32 h-6 bg-black/50 rounded-full blur-md" />
                
                {/* Glass/Iridescent Sphere */}
                <div className="relative w-40 h-40 rounded-full shadow-[inset_-10px_-14px_28px_rgba(0,0,0,0.8),inset_10px_10px_20px_rgba(255,255,255,0.6),0_15px_30px_rgba(0,0,0,0.4)] overflow-hidden border border-white/30 bg-gradient-to-br from-[#f43f5e] via-[#831843] to-[#090d16] flex items-center justify-center">
                  <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-[#be123c] via-[#fda4af] to-[#2e1065] opacity-80 blur-[2px]" />
                  <div className="absolute top-4 left-5 w-14 h-8 bg-white/50 rounded-full blur-[2px] rotate-[-30deg]" />

                  {/* Glass Pill Badge across Sphere */}
                  <div className="relative z-10 rounded-full bg-white/20 backdrop-blur-md px-3.5 py-1 border border-white/40 shadow-sm flex items-center gap-1 text-[11px] font-bold text-white tracking-wide">
                    <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                    </svg>
                    <span>RAG<span className="text-orange-400">·</span>VFS</span>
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
                  <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                  </svg>
                  RAG<span className="text-orange-400">·</span>VFS
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
