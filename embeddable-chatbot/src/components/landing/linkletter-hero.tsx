import { Link } from '@tanstack/react-router';

export function LinkletterHero() {
  return (
    <section id="mockup" className="w-full bg-white pt-6 sm:pt-8 md:pt-10 pb-0 overflow-hidden text-center relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        
        {/* ================================================================== */}
        {/* 1. EDITORIAL SERIF HEADLINE WITH SOLID TERRACOTTA BRUSHSTROKE      */}
        {/* ================================================================== */}
        <div className="space-y-3 sm:space-y-3.5 max-w-2xl mx-auto">
          <h1 className="font-serif text-[38px] sm:text-[48px] lg:text-[56px] font-normal text-neutral-900 tracking-[-0.025em] leading-[1.09]">
            For the support you've <br />
            <span className="relative inline-block whitespace-nowrap">
              <span>been meaning to trust.</span>
              
              {/* Organic Hand-Drawn Solid Terracotta Brushstroke */}
              <svg
                className="absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-3 sm:h-3.5 text-[#d95829] pointer-events-none overflow-visible"
                viewBox="0 0 320 14"
                fill="currentColor"
                preserveAspectRatio="none"
              >
                <path d="M 2 7.5 C 45 3.2, 125 2.2, 210 3.8 C 260 4.8, 298 6.6, 318 8.6 C 320 8.9, 319 10.2, 316 10.6 C 285 12.5, 195 12.8, 110 11.2 C 55 10.1, 15 9.5, 2 8.8 C 0.8 8.6, 0.8 7.9, 2 7.5 Z" />
              </svg>
            </span>
          </h1>

          {/* Centered Calm Subtitle */}
          <p className="text-[13px] sm:text-[14px] text-neutral-600 max-w-md mx-auto leading-relaxed font-sans pt-0.5">
            Docket turns your documentation into an audited virtual file system — ready to verify every answer down to the line.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 2. DARK PILL CTA BUTTON & MICROCOPY                                */}
        {/* ================================================================== */}
        <div className="pt-3 sm:pt-4 space-y-1.5 flex flex-col items-center">
          <Link
            to="/knowledge"
            className="h-9 inline-flex items-center gap-2 rounded-full bg-[#1c1917] hover:bg-[#2c2825] px-5 text-xs font-medium text-white transition-all shadow-xs cursor-pointer active:scale-[0.98]"
          >
            {/* Origami Bird Emblem */}
            <svg
              className="h-3.5 w-3.5 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
            </svg>
            <span>Build your first Docket</span>
          </Link>

          {/* Microcopy below button */}
          <p className="text-[11px] text-neutral-500 font-sans block">
            First Docket on us — no credit card, 2 minutes.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 3. HERO ILLUSTRATION: ARCHITECTURAL DOCKET FOLIO & VERIFICATION    */}
        {/* (HALLMARK CRAFT: CALM, EDITORIAL, RESTRAINED, ZERO CHAT SLOP)      */}
        {/* ================================================================== */}
        <div className="relative pt-8 sm:pt-10 pb-0 w-full max-w-3xl flex justify-center items-end select-none">
          
          {/* Grounding Terracotta Horizon Arch (LinkLetter artistic heritage) */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[92%] sm:w-[86%] max-w-[680px] h-[150px] sm:h-[185px] bg-[#d95829] rounded-t-[180px] sm:rounded-t-[220px] pointer-events-none z-0 overflow-hidden">
            {/* Delicate Handcrafted Linocut Rays (Right edge detail) */}
            <svg
              className="absolute right-4 top-2 w-48 sm:w-60 h-36 sm:h-44 pointer-events-none"
              viewBox="0 0 240 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M 160 20 C 190 48, 215 85, 230 130" stroke="white" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
              <path d="M 135 38 C 165 68, 190 105, 205 150" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
              <path d="M 115 60 C 142 90, 168 126, 180 170" stroke="white" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
            </svg>
          </div>

          {/* Centered Typeset Docket Folio Sheet */}
          <div className="relative z-10 w-full max-w-[480px] sm:max-w-[530px]">
            <div className="w-full bg-[#faf9f6] rounded-t-[24px] sm:rounded-t-[28px] border border-neutral-200/90 border-b-0 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.12)] p-6 sm:p-7 text-left space-y-4">
              
              {/* Folio Masthead */}
              <div className="flex items-center justify-between border-b border-neutral-200/70 pb-3">
                <div className="flex items-center gap-2.5">
                  <svg className="h-4 w-4 text-[#d95829] fill-current" viewBox="0 0 24 24">
                    <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
                  </svg>
                  <span className="font-serif font-medium text-lg sm:text-xl tracking-tight text-neutral-900">
                    Docket Folio
                  </span>
                </div>
                
                <div className="flex items-center gap-2 font-mono text-[10px] text-neutral-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>№ 042 // Spec Partition</span>
                </div>
              </div>

              {/* Inquiry & Finding (Calm, Literary Editorial Record) */}
              <div className="space-y-2">
                <div className="text-[11px] sm:text-xs text-neutral-500 font-serif italic">
                  Inquiry: Can tenant authentication partitions be deterministically asserted in memory?
                </div>
                <p className="text-xs sm:text-[13px] text-neutral-800 font-sans leading-relaxed">
                  Confirmed. Line ranges 42–68 in <span className="font-mono text-[11px] text-neutral-900 bg-neutral-200/50 px-1 py-0.5 rounded">/auth/session.ts</span> are asserted in memory with zero semantic drift.
                </p>
              </div>

              {/* Typeset Line-Level Ledger */}
              <div className="rounded-xl bg-white border border-neutral-200/80 p-3 sm:p-3.5 space-y-1.5 font-mono text-[10px] sm:text-[11px] text-neutral-600">
                <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-neutral-400 border-b border-neutral-100 pb-1 mb-1">
                  <span>SOURCE INSPECTION</span>
                  <span className="text-[#d95829] font-semibold">LINES 42–68</span>
                </div>
                <div className="flex items-center gap-3 text-neutral-500">
                  <span className="text-neutral-400 w-4 text-right">42</span>
                  <span>const vfs = await mountPartition("auth-spec");</span>
                </div>
                <div className="flex items-center gap-3 bg-[#d95829]/6 -mx-1.5 px-1.5 py-0.5 rounded text-neutral-900 font-medium">
                  <span className="text-[#d95829] font-bold w-4 text-right">43</span>
                  <span className="truncate">return vfs.assertLineRange(42, 68, query.hash);</span>
                </div>
                <div className="flex items-center gap-3 text-neutral-400">
                  <span className="w-4 text-right">44</span>
                  <span>// Latency budget: &lt;110ms · In-Memory VFS</span>
                </div>
              </div>

              {/* Audit Stamp & Certification */}
              <div className="flex items-center justify-between pt-1 text-[10px] sm:text-[11px] text-neutral-500 font-sans border-t border-neutral-200/50">
                <div className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span className="font-medium text-neutral-700">100% Deterministic Verification</span>
                </div>

                <div className="font-mono text-[9px] text-[#d95829] bg-[#d95829]/10 px-2 py-0.5 rounded-full font-medium">
                  84ms RAM hit
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
