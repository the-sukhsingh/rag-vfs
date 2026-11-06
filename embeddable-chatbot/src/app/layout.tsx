import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Bot, FileText, BarChart3, Code2, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'RAG-VFS Chatbot Platform | Skeleton Crew 2026',
  description: 'Multi-Tenant Embeddable Managed Chatbot Engine with Zero-Hallucination VFS Verification',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090a0f] text-zinc-100 antialiased flex flex-col">
        {/* Top Navbar */}
        <header className="border-b border-zinc-800/80 bg-[#0c0d14]/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link href="/" className="flex items-center space-x-2 font-medium tracking-tight hover:opacity-90 transition">
                <span className="w-6 h-6 rounded bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                  🤖
                </span>
                <span className="font-semibold text-sm tracking-wide text-zinc-100">RAG-VFS Bot</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                  Skeleton Crew
                </span>
              </Link>

              <nav className="hidden md:flex items-center space-x-1 text-xs">
                <Link
                  href="/"
                  className="px-3 py-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-1.5"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-zinc-400" />
                  Analytics & Snippet
                </Link>
                <Link
                  href="/documents"
                  className="px-3 py-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-zinc-400" />
                  Live VFS Inspector
                </Link>
                <Link
                  href="/embed?workspaceId=acme-saas"
                  target="_blank"
                  className="px-3 py-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-1.5"
                >
                  <Code2 className="w-3.5 h-3.5 text-zinc-400" />
                  Live Widget Demo ↗
                </Link>
              </nav>
            </div>

            <div className="flex items-center space-x-3 text-xs">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/50 text-emerald-400 font-mono text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Zero-Hallucination Guard: Active
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-zinc-800/60 py-4 text-center text-xs text-zinc-500 font-mono">
          RAG-VFS Core • Application 2: Web-Embeddable Managed Chatbot • Kiroween 2026 Track
        </footer>
      </body>
    </html>
  );
}

