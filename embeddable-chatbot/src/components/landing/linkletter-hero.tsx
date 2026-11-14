import { Link } from '@tanstack/react-router';

export function LinkletterHero() {
  return (
    <section id="mockup" className="w-full bg-white pt-5 sm:pt-8 md:pt-10 pb-0 overflow-hidden text-center relative">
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
            RAG-VFS turns your documentation into a beautifully typeset virtual file system — ready to verify every answer down to the line.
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
            <span>Build your first bot</span>
          </Link>

          {/* Microcopy below button */}
          <p className="text-[11px] text-neutral-500 font-sans block">
            First one's on us — no sign-up, 2 minutes.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 3. HERO ILLUSTRATION: TACTILE 3D TILTED AI CHATBOT & VFS PROOF     */}
        {/* (UNSLOP + HALLMARK: REAL PRODUCT PREVIEW, ZERO FAKE METAPHORS)      */}
        {/* ================================================================== */}
        <div className="relative pt-8 sm:pt-10 pb-0 w-full max-w-4xl flex justify-center items-end select-none">
          
          {/* Grounding Terracotta Horizon Arch (LinkLetter artistic heritage) */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[90%] sm:w-[84%] max-w-[720px] h-[160px] sm:h-[200px] bg-[#d95829] rounded-t-[160px] sm:rounded-t-[220px] pointer-events-none z-0 overflow-hidden">
            {/* Delicate Handcrafted Linocut Rays (Right edge detail) */}
            <svg
              className="absolute right-4 top-2 w-48 sm:w-64 h-36 sm:h-48 pointer-events-none"
              viewBox="0 0 240 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M 160 20 C 190 48, 215 85, 230 130" stroke="white" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
              <path d="M 135 38 C 165 68, 190 105, 205 150" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
              <path d="M 115 60 C 142 90, 168 126, 180 170" stroke="white" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
            </svg>
          </div>

          {/* Floating Pill Tag Left (Opnest Style) */}
          <div className="hidden md:flex absolute top-12 left-4 lg:left-8 z-20 items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-neutral-200/80 shadow-[0_8px_20px_rgba(0,0,0,0.06)] transform -rotate-3 hover:rotate-0 transition-transform cursor-default">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-medium text-neutral-800">Zero Hallucination</span>
            <span className="font-mono text-[9px] text-[#d95829] bg-[#d95829]/10 px-1.5 py-0.5 rounded-full font-semibold">100% VFS</span>
          </div>

          {/* Floating Pill Tag Right (Opnest Style) */}
          <div className="hidden md:flex absolute top-8 right-4 lg:right-8 z-20 items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-neutral-200/80 shadow-[0_8px_20px_rgba(0,0,0,0.06)] transform rotate-2 hover:rotate-0 transition-transform cursor-default">
            <svg className="w-3.5 h-3.5 text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            <span className="text-[11px] font-medium text-neutral-800">Sub-110ms Cache</span>
            <span className="font-mono text-[9px] text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded-full">84ms avg</span>
          </div>

          {/* 3D Tilted Hardware Device Container */}
          <div className="relative z-10 w-full max-w-[620px] sm:max-w-[660px] transform [perspective:1200px]">
            <div className="w-full bg-[#fafaf9] rounded-t-[24px] sm:rounded-t-[32px] border border-neutral-200/90 border-b-0 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18),0_0_0_1px_rgba(0,0,0,0.02)] overflow-hidden transition-transform duration-500 ease-out transform sm:rotate-x-[6deg] sm:-rotate-y-[2deg] sm:rotate-z-[0.5deg] hover:rotate-x-0 hover:rotate-y-0 hover:rotate-z-0">
              
              {/* Window Header Chrome */}
              <div className="h-10 sm:h-11 bg-white/90 backdrop-blur-md border-b border-neutral-200/70 px-4 sm:px-5 flex items-center justify-between">
                {/* Window Dots */}
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-200" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-200" />
                </div>

                {/* Centered Breadcrumb / Virtual Mount */}
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-neutral-400">vfs://</span>
                  <span className="font-medium text-neutral-800">production-docs</span>
                  <span className="text-neutral-400">/partition.bin</span>
                </div>

                {/* Right Badge */}
                <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-500">
                  <span className="bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full border border-neutral-200/50">
                    RAM verified
                  </span>
                </div>
              </div>

              {/* Chat Viewport Area */}
              <div className="p-4 sm:p-6 space-y-4 text-left bg-gradient-to-b from-white via-neutral-50/60 to-white">
                
                {/* 1. User Message (Right Aligned) */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] sm:max-w-[75%] bg-[#1c1917] text-white rounded-2xl rounded-tr-xs px-4 py-2.5 shadow-xs">
                    <p className="text-xs sm:text-[13px] font-sans leading-relaxed">
                      Can the assistant verify exact document lines before generating answers?
                    </p>
                  </div>
                </div>

                {/* 2. AI Assistant Response with Line Citation (Left Aligned) */}
                <div className="flex items-start gap-3 max-w-[95%] sm:max-w-[90%]">
                  {/* Bot Avatar Icon */}
                  <div className="w-7 h-7 rounded-full bg-[#d95829] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
                    </svg>
                  </div>

                  {/* Message Bubble + VFS Citation Box */}
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="bg-white rounded-2xl rounded-tl-xs p-3.5 sm:p-4 border border-neutral-200/80 shadow-xs space-y-2">
                      <p className="text-xs sm:text-[13px] text-neutral-800 leading-relaxed font-sans">
                        Yes. Every generated response is deterministically asserted against the POSIX VFS in memory. If facts cannot be pinned to an audited line range, the assertion halts immediately.
                      </p>

                      {/* Embedded Signature VFS Citation Card */}
                      <div className="rounded-xl bg-[#fbfbfa] border border-neutral-200/90 p-3 space-y-2">
                        {/* Citation Header */}
                        <div className="flex items-center justify-between text-[11px] font-mono border-b border-neutral-200/60 pb-1.5">
                          <div className="flex items-center gap-1.5 text-neutral-700 font-medium truncate">
                            <svg className="w-3.5 h-3.5 text-neutral-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <line x1="16" y1="13" x2="8" y2="13" />
                              <line x1="16" y1="17" x2="8" y2="17" />
                              <polyline points="10 9 9 9 8 9" />
                            </svg>
                            <span className="truncate">/mnt/docs/posix_verification.md</span>
                          </div>
                          <span className="text-[#d95829] bg-[#d95829]/10 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0">
                            Lines 42–68
                          </span>
                        </div>

                        {/* Verified Code / Line Inspection Excerpt */}
                        <div className="font-mono text-[10px] sm:text-[11px] text-neutral-600 bg-white rounded-lg p-2.5 border border-neutral-200/50 space-y-1">
                          <div className="flex items-center gap-3">
                            <span className="text-neutral-400 select-none w-4 text-right">42</span>
                            <span className="text-neutral-800 font-medium">const vfs = await mountPartition("spec-v2");</span>
                          </div>
                          <div className="flex items-center gap-3 bg-[#d95829]/5 -mx-1.5 px-1.5 py-0.5 rounded">
                            <span className="text-[#d95829] select-none w-4 text-right font-bold">43</span>
                            <span className="text-neutral-900 font-semibold">return vfs.assertLineRange(42, 68, query.hash);</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-neutral-400 select-none w-4 text-right">44</span>
                            <span className="text-neutral-500">// Latency budget: &lt;110ms determinism</span>
                          </div>
                        </div>

                        {/* Citation Footer Audit Stamp */}
                        <div className="flex items-center justify-between text-[10px] text-neutral-400 pt-0.5">
                          <span className="flex items-center gap-1 font-sans">
                            <svg className="w-3 h-3 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span className="text-neutral-600 font-medium">100% Deterministic Verification</span>
                          </span>
                          <span className="font-mono">84ms RAM hit</span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
