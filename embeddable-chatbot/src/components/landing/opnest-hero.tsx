import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Lightbulb, ShieldCheck, Check, Sparkles } from 'lucide-react';

export function OpnestHero() {
  const [activeQuery, setActiveQuery] = useState<'refund' | 'webhook'>('refund');

  return (
    <section className="w-full bg-[#f4f5f6] px-4 sm:px-8 lg:px-12 pt-4 pb-16 transition-colors">
      <div className="max-w-6xl mx-auto">
        {/* ================================================================== */}
        {/* THE MASSIVE ROUNDED HERO CANVAS (EXACTLY MATCHING OPNEST IMAGE 1)  */}
        {/* ================================================================== */}
        <div className="rounded-[36px] sm:rounded-[44px] bg-white border border-neutral-200/60 p-8 sm:p-12 lg:p-16 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* --------------------------------------------------------------- */}
            {/* LEFT COLUMN: EDITORIAL HEADLINE + TACTILE ORANGE BUTTON        */}
            {/* --------------------------------------------------------------- */}
            <div className="lg:col-span-6 space-y-6 z-10">
              {/* Opnest-style Headline with inline black squircle icon */}
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-neutral-900 leading-[1.12]">
                Your best{' '}
                <span className="inline-flex items-center justify-center h-11 w-11 sm:h-13 sm:w-13 mx-1 rounded-2xl bg-neutral-950 shadow-md align-middle text-orange-400 -translate-y-1">
                  <Lightbulb className="h-5 w-5 sm:h-6 sm:w-6 fill-orange-400 text-orange-400" />
                </span>{' '}
                answers <br />
                deserve a private home.
              </h1>

              {/* Subtitle matching Opnest rhythm & tone */}
              <p className="text-sm sm:text-base text-neutral-500 leading-relaxed max-w-lg">
                Join thousands of creators, founders, developers, and teams building their customer support in a workspace designed around trust — not hallucinations.
              </p>

              {/* Tactile 3D Orange Button (Matching Opnest's tactile button in orange shade) */}
              <div className="pt-2">
                <Link
                  to="/knowledge"
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-b from-[#ff6b2b] to-[#ea580c] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-4px_rgba(234,88,12,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.4)] hover:brightness-105 active:translate-y-0.5 transition cursor-pointer"
                >
                  Start Free Trial
                </Link>
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* RIGHT COLUMN: TILTED 3D AI CHATBOT HARDWARE CONSOLE & KEYBOARD */}
            {/* (EXACTLY MATCHING OPNEST'S ISOMETRIC KEYBOARD & USER TAG PILLS) */}
            {/* --------------------------------------------------------------- */}
            <div className="lg:col-span-6 flex justify-center items-center py-6 lg:py-0">
              <div className="relative w-full max-w-[460px] select-none [perspective:1400px]">
                
                {/* 3D Tilted Hardware Container */}
                <div
                  className="relative w-full rounded-3xl bg-[#dbe6f6] p-4 pb-6 shadow-[25px_35px_60px_-15px_rgba(40,70,120,0.22),-10px_-10px_30px_rgba(255,255,255,0.8)] border border-white/60 transition-transform duration-300"
                  style={{
                    transform: 'rotateX(22deg) rotateY(-18deg) rotateZ(5deg)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* FLOATING COLLABORATIVE USER TAGS (OPNEST SIGNATURE: Monika, Oliver, James) */}
                  {/* Tag 1: Monika (Soft pastel green pill with pointer) */}
                  <div className="absolute -top-4 left-6 z-30 flex flex-col items-center animate-pulse">
                    <span className="rounded-full bg-[#86efac] border border-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-950 shadow-sm">
                      Monika
                    </span>
                    <div className="w-1.5 h-1.5 bg-[#86efac] rotate-45 -mt-1" />
                  </div>

                  {/* Tag 2: Oliver (Soft pastel lavender pill with pointer) */}
                  <div className="absolute top-[48%] -left-3 z-30 flex flex-col items-center">
                    <span className="rounded-full bg-[#c4b5fd] border border-white px-2.5 py-0.5 text-[11px] font-semibold text-indigo-950 shadow-sm">
                      Oliver
                    </span>
                    <div className="w-1.5 h-1.5 bg-[#c4b5fd] rotate-45 -mt-1" />
                  </div>

                  {/* Tag 3: James (Soft pastel orange pill with pointer) */}
                  <div className="absolute -bottom-3 right-8 z-30 flex flex-col items-center">
                    <span className="rounded-full bg-[#fed7aa] border border-white px-2.5 py-0.5 text-[11px] font-semibold text-orange-950 shadow-sm">
                      James
                    </span>
                    <div className="w-1.5 h-1.5 bg-[#fed7aa] rotate-45 -mt-1" />
                  </div>

                  {/* TILTED AI CHATBOT DIALOGUE HEAD (Rising out of the keyboard base) */}
                  <div className="rounded-2xl bg-white/95 backdrop-blur-sm p-4 mb-3 border border-white shadow-md space-y-2.5">
                    {/* Top status bar */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 pb-1.5 border-b border-neutral-100">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-neutral-700 font-medium font-sans">AI Support Bot</span>
                      </div>
                      <span className="text-orange-500 font-semibold font-mono text-[10px]">
                        line 84-96 verified
                      </span>
                    </div>

                    {/* Customer Question Bubble */}
                    <div className="bg-neutral-100/80 rounded-xl rounded-tr-xs p-2.5 text-xs text-neutral-800 font-medium">
                      "What is your refund policy on annual plans?"
                    </div>

                    {/* AI Verified Response Bubble */}
                    <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-xl rounded-tl-xs p-2.5 space-y-1">
                      <p className="text-xs text-emerald-950 font-medium">
                        100% prorated refund within 30 days of renewal.
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-700">
                        <ShieldCheck className="h-3 w-3 text-emerald-600" />
                        <span>POSIX VFS · Citation Verified</span>
                      </div>
                    </div>
                  </div>

                  {/* PHYSICAL BEVELED KEYCAPS (EXACTLY MATCHING OPNEST KEYBOARD OBJECT) */}
                  <div className="space-y-1.5 p-1 bg-[#cddbf0] rounded-2xl border border-white/50 shadow-inner">
                    {/* Row 1: Function keys */}
                    <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[10px] text-neutral-600 font-semibold">
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">& Esc</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">F1</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">F2</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">F3</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">F4</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">F5</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">F6</div>
                    </div>

                    {/* Row 2: Letters */}
                    <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[11px] text-neutral-700 font-bold">
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">Q</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">W</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">E</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">R</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">T</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">Y</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">U</div>
                    </div>

                    {/* Row 3: Special keycaps with "& Privacy" key from Opnest */}
                    <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-[11px] text-neutral-700 font-bold">
                      <div className="col-span-2 bg-[#93c5fd]/50 text-indigo-950 rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6] flex items-center justify-center gap-1 text-[10px]">
                        <span>& Privacy</span>
                      </div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">A</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">S</div>
                      <div className="bg-white rounded-md py-1.5 shadow-[0_3px_0_#9bb3d6]">D</div>
                    </div>

                    {/* Row 4: Shift & Modifiers */}
                    <div className="grid grid-cols-6 gap-1.5 text-center font-mono text-[10px] text-neutral-600 font-semibold">
                      <div className="col-span-2 bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">Shift</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">Ctrl</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">VFS</div>
                      <div className="bg-white/90 rounded-md py-1 shadow-[0_2px_0_#9bb3d6]">Alt</div>
                      <div className="bg-orange-100 text-orange-900 rounded-md py-1 shadow-[0_2px_0_#9bb3d6] font-bold">Cite</div>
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
