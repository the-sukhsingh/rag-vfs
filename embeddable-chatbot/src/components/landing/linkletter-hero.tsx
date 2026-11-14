import { Link } from '@tanstack/react-router';

export function LinkletterHero() {
  return (
    <section id="mockup" className="w-full bg-white pt-10 sm:pt-16 pb-0 overflow-hidden text-center relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        
        {/* ================================================================== */}
        {/* 1. CENTERED EDITORIAL SERIF HEADLINE WITH TERRACOTTA UNDERLINE     */}
        {/* ================================================================== */}
        <div className="space-y-4">
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[58px] font-normal text-neutral-900 tracking-tight leading-[1.15] max-w-2xl mx-auto">
            For the support you've <br />
            <span className="relative inline-block whitespace-nowrap">
              <span>been meaning to trust.</span>
              
              {/* Organic Hand-Drawn Terracotta Underline (Exact LinkLetter Style) */}
              <svg
                className="absolute -bottom-2 left-0 w-full h-4 text-[#d95a2b] overflow-visible"
                viewBox="0 0 320 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 11C75 4 220 3 316 9C240 5 105 7 24 15"
                  stroke="currentColor"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </h1>

          {/* Centered Calm Subtitle */}
          <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto leading-relaxed pt-2">
            RAG-VFS turns your documentation into a beautifully typeset virtual file system — ready to verify every answer down to the line.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 2. DARK PILL CTA BUTTON & MICROCOPY                                */}
        {/* ================================================================== */}
        <div className="pt-2 space-y-2">
          <Link
            to="/knowledge"
            className="h-10 inline-flex items-center gap-2 rounded-full bg-[#1f1b18] hover:bg-[#2e2924] px-6 text-xs font-medium text-white transition-colors shadow-xs cursor-pointer"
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
        {/* 3. HERO ILLUSTRATION: PAPER SLEEVE RISING FROM TERRACOTTA BLOBS    */}
        {/* (EXACTLY MATCHING THE LINKLETTER ATTACHED SCREENSHOT)              */}
        {/* ================================================================== */}
        <div className="relative pt-12 sm:pt-16 pb-0 flex justify-center items-end select-none">
          
          {/* Terracotta Organic Semicircle Blobs Behind Envelope */}
          <div className="absolute bottom-0 left-1/2 -translate-x-[75%] sm:-translate-x-[70%] w-48 sm:w-72 h-20 sm:h-32 bg-[#d95a2b] rounded-t-full pointer-events-none" />
          <div className="absolute bottom-0 left-1/2 translate-x-[15%] sm:translate-x-[20%] w-52 sm:w-80 h-22 sm:h-36 bg-[#d95a2b] rounded-t-full pointer-events-none" />

          {/* Centered Paper Envelope / Sleeve Container */}
          <div className="relative z-10 w-[300px] sm:w-[380px] flex flex-col items-center">
            
            {/* The Printed Document Inside the Sleeve (Rising upwards) */}
            <div className="w-[84%] bg-white rounded-t-xl p-5 sm:p-6 shadow-[0_-8px_25px_rgba(0,0,0,0.06)] border border-neutral-200/60 border-b-0 space-y-3 -mb-6 text-left relative z-0 transform translate-y-2 hover:translate-y-0 transition-transform duration-200">
              {/* Document Masthead */}
              <h2 className="font-serif font-bold text-xl sm:text-2xl text-neutral-900 tracking-tight">
                RAG·VFS
              </h2>
              
              {/* Contents Label */}
              <div className="space-y-1.5 pt-1">
                <span className="font-serif text-[11px] font-semibold text-neutral-700 block">
                  Contents
                </span>
                
                {/* Typeset Line Items */}
                <ul className="text-[10px] sm:text-[11px] text-neutral-500 font-serif space-y-1 leading-snug">
                  <li className="flex items-center justify-between">
                    <span>POSIX Virtual Partition</span>
                    <span className="font-mono text-[9px] text-neutral-400">01</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Line-Level Verification</span>
                    <span className="font-mono text-[9px] text-neutral-400">42–68</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Sub-110ms RAM Cache</span>
                    <span className="font-mono text-[9px] text-neutral-400">84ms</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Deterministic Audit Trail</span>
                    <span className="font-mono text-[9px] text-neutral-400">100%</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* The White Paper Envelope Sleeve with Curved Cutout Opening */}
            <div className="relative z-10 w-full h-[180px] sm:h-[220px] bg-[#fbfbfa] rounded-t-2xl shadow-[0_15px_40px_rgba(0,0,0,0.1)] border border-neutral-200/80 border-b-0 flex flex-col justify-between p-4 overflow-hidden">
              
              {/* Curved Scoop / Cutout at Top Opening */}
              <div className="w-full flex justify-center -mt-4">
                <svg
                  className="w-48 sm:w-60 h-8 text-white fill-white"
                  viewBox="0 0 240 32"
                  preserveAspectRatio="none"
                >
                  <path d="M0 0 C60 28, 180 28, 240 0 L240 32 L0 32 Z" />
                </svg>
              </div>

              {/* Bottom Center: Engraved Terracotta Emblem */}
              <div className="flex justify-center pb-2">
                <div className="h-8 w-8 text-[#d95a2b] flex items-center justify-center">
                  <svg className="h-6 w-6 fill-current opacity-90" viewBox="0 0 24 24">
                    <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
                  </svg>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
