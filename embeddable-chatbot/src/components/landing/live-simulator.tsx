import React, { useState } from 'react';
import { ArrowUpRight, Sparkles, MessageSquare, ShieldCheck, Terminal } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export function LiveSimulatorSection() {
  const [activePreset, setActivePreset] = useState<string>('acme-saas');

  return (
    <section className="py-12 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-mono text-neutral-600">
            <span>Interactive Runtime</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-neutral-900">
            Test the live chatbot in your browser.
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl leading-relaxed">
            The same zero-hallucination widget embedded into production environments. Ask anything and watch line citations populate.
          </p>
        </div>

        <Link
          to="/knowledge"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-900 hover:text-neutral-600 transition-colors font-mono shrink-0 cursor-pointer"
        >
          <span>Configure in Studio</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Sleek Browser Frame containing the real /embed chatbot */}
      <div className="rounded-3xl border border-neutral-200/80 bg-white shadow-sm overflow-hidden">
        {/* Browser Top Chrome */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-neutral-50/80 border-b border-neutral-200/70 text-xs">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
              <div className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
              <div className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
            </div>
            <div className="ml-3 rounded-full bg-white border border-neutral-200/60 px-3 py-1 text-[11px] font-mono text-neutral-500 flex items-center gap-1.5 shadow-2xs">
              <span className="text-emerald-500">https://</span>
              <span>acme-saas.internal/support-agent</span>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span className="hidden sm:inline">VFS Grounding Active</span>
          </div>
        </div>

        {/* Browser Body with Embedded Widget Preview */}
        <div className="p-4 sm:p-6 bg-neutral-100/40">
          <div className="w-full h-[540px] bg-white rounded-2xl overflow-hidden border border-neutral-200/80 shadow-xs relative">
            <iframe
              src="/embed?workspaceId=acme-saas"
              className="w-full h-full border-0"
              title="RAG-VFS Live Embedded Chatbot"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
