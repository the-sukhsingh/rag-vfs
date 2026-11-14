import { Link } from '@tanstack/react-router';

export function LinkletterHero() {
  return (
    <section id="mockup" className="w-full bg-white pt-5 sm:pt-8 md:pt-10 pb-0 overflow-hidden text-center relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        
        {/* ================================================================== */}
        {/* 1. CENTERED EDITORIAL SERIF HEADLINE WITH TERRACOTTA UNDERLINE     */}
        {/* ================================================================== */}
        <div className="space-y-3 sm:space-y-3.5 max-w-2xl mx-auto">
          <h1 className="font-serif text-[38px] sm:text-[48px] lg:text-[56px] font-normal text-neutral-900 tracking-[-0.025em] leading-[1.09]">
            For the support you've <br />
            <span className="relative inline-block whitespace-nowrap">
              <span>been meaning to trust.</span>
              
              {/* Organic Hand-Drawn Solid Terracotta Brushstroke (Exact LinkLetter Style) */}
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
        {/* 3. HERO ILLUSTRATION: PAPER SLEEVE RISING FROM TERRACOTTA BLOBS    */}
        {/* (EXACTLY MATCHING THE LINKLETTER ATTACHED SCREENSHOT)              */}
        {/* ================================================================== */}
        <div className="relative pt-6 sm:pt-8 pb-0 w-full max-w-3xl flex justify-center items-end select-none group">
          
          {/* Left Terracotta Organic Rounded Mound */}
          <div className="absolute bottom-0 left-1/2 -translate-x-[92%] sm:-translate-x-[85%] w-56 sm:w-72 md:w-80 h-28 sm:h-36 md:h-40 bg-[#d95829] rounded-t-[140px] pointer-events-none z-0" />

          {/* Right Terracotta Mound with White Woodcut Linework */}
          <div className="absolute bottom-0 left-1/2 translate-x-[2%] sm:translate-x-[8%] w-60 sm:w-80 md:w-96 h-30 sm:h-38 md:h-44 bg-[#d95829] rounded-t-[160px] pointer-events-none z-0 overflow-hidden">
            {/* Handcrafted Linocut Curved White Strokes */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 340 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M 225 30 C 260 62, 290 102, 310 150"
                stroke="white"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M 192 52 C 228 86, 260 128, 280 174"
                stroke="white"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.8"
              />
              <path
                d="M 165 78 C 196 112, 226 154, 246 195"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.75"
              />
              <path
                d="M 140 106 C 170 140, 198 180, 215 218"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
          </div>

          {/* Centered Paper Envelope / Sleeve Structure */}
          <div className="relative z-10 w-[310px] sm:w-[380px] md:w-[410px] flex flex-col items-center">
            
            {/* The Printed Document Inside the Sleeve (Rising upwards) */}
            <div className="w-[86%] sm:w-[88%] bg-white rounded-t-xl p-5 sm:p-6 shadow-[0_-8px_25px_rgba(0,0,0,0.06)] border border-neutral-200/80 border-b-0 space-y-3 -mb-10 text-left relative z-0 transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300 ease-out cursor-default">
              
              {/* Document Masthead */}
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                <h2 className="font-serif font-medium text-xl sm:text-2xl text-neutral-900 tracking-tight">
                  RAG·VFS
                </h2>
                <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                  Vol. 01 / 2026
                </span>
              </div>
              
              {/* Contents Label */}
              <div className="space-y-1.5 pt-0.5">
                <span className="font-serif text-[11px] font-semibold text-neutral-800 block">
                  Contents
                </span>
                
                {/* Typeset Line Items */}
                <ul className="text-[10px] sm:text-[11px] text-neutral-600 font-serif space-y-1 leading-snug">
                  <li className="flex items-center justify-between border-b border-dashed border-neutral-100 pb-0.5">
                    <span>POSIX Virtual Partition</span>
                    <span className="font-mono text-[9px] text-neutral-400">01</span>
                  </li>
                  <li className="flex items-center justify-between border-b border-dashed border-neutral-100 pb-0.5">
                    <span>Line-Level Verification</span>
                    <span className="font-mono text-[9px] text-neutral-400">42–68</span>
                  </li>
                  <li className="flex items-center justify-between border-b border-dashed border-neutral-100 pb-0.5">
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

            {/* The Front Pocket Sleeve with Smooth Cutout Scoop and Terracotta Bird */}
            <div className="relative z-10 w-full drop-shadow-[0_16px_36px_rgba(0,0,0,0.12)]">
              <svg
                viewBox="0 0 420 220"
                className="w-full h-auto block"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* Subtle Warm Paper Gradient */}
                  <linearGradient id="paperGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#faf9f6" />
                  </linearGradient>
                </defs>

                {/* Pocket Front Body with Smooth Center Scoop */}
                <path
                  d="M 12 0 
                     L 115 0 
                     C 150 0, 168 40, 210 40 
                     C 252 40, 270 0, 305 0 
                     L 408 0 
                     A 12 12 0 0 1 420 12 
                     L 420 220 
                     L 0 220 
                     L 0 12 
                     A 12 12 0 0 1 12 0 Z"
                  fill="url(#paperGrad)"
                  stroke="#e7e5df"
                  strokeWidth="1.2"
                />

                {/* Front Envelope Engraved Bird Emblem in Terracotta */}
                <g transform="translate(196, 146) scale(0.9)" fill="#d95829">
                  {/* Detailed Woodcut Bird Flying Upwards */}
                  <path d="M15.5 0.5 C15.5 0.5 13.2 4.1 11.5 6.2 C8.8 4.2 4.5 2.5 0.5 2 C2.5 5 5.5 7.8 8.8 9.5 C7.2 11.5 5.2 13.8 2 15 C5.5 14.8 9.2 13.2 11.8 11.2 C12.5 14.5 13 18.5 13.5 23 C14.5 18.2 15.8 14.2 17.2 11.2 C19.8 13.2 23.5 14.8 27 15 C23.8 13.8 21.8 11.5 20.2 9.5 C23.5 7.8 26.5 5 28.5 2 C24.5 2.5 20.2 4.2 17.5 6.2 C15.8 4.1 13.5 0.5 13.5 0.5 Z" />
                </g>
              </svg>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
