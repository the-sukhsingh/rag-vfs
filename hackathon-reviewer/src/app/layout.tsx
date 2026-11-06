import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Award, Terminal, FileCode2, ShieldCheck, Compass } from 'lucide-react';

export const metadata: Metadata = {
  title: 'RAG-VFS Hackathon Reviewer | Skeleton Crew 2026',
  description: 'Deterministic, Verifiable Multi-Repo Hackathon Evaluation Engine',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090a0f] text-zinc-100 antialiased flex flex-col">
        {/* Top Navigation */}
        <header className="border-b border-zinc-800/80 bg-[#0c0d14]/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link href="/" className="flex items-center space-x-2 font-medium tracking-tight hover:opacity-90 transition">
                <span className="w-6 h-6 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                  💀
                </span>
                <span className="font-semibold text-sm tracking-wide text-zinc-100">RAG-VFS Reviewer</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                  Skeleton Crew
                </span>
              </Link>

              <nav className="hidden md:flex items-center space-x-1 text-xs">
                <Link
                  href="/"
                  className="px-3 py-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5 text-zinc-400" />
                  Leaderboard
                </Link>
                <Link
                  href="/evaluate"
                  className="px-3 py-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-1.5"
                >
                  <Terminal className="w-3.5 h-3.5 text-zinc-400" />
                  Run Review
                </Link>
                <Link
                  href="/rubrics"
                  className="px-3 py-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
                  Rubric Presets
                </Link>
              </nav>
            </div>

            <div className="flex items-center space-x-3 text-xs">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/50 text-emerald-400 font-mono text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                VFS Core: Verified 100%
              </div>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="text-zinc-400 hover:text-zinc-200 transition"
              >
                <FileCode2 className="w-4 h-4" />
              </a>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-zinc-800/60 py-4 text-center text-xs text-zinc-500 font-mono">
          RAG-VFS Core • Kiroween 2026 Skeleton Crew Track • Zero-Hallucination Anti-Guardrail
        </footer>
      </body>
    </html>
  );
}

