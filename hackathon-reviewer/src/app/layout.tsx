import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Award, UploadCloud, ShieldCheck, Cpu, FolderGit2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'RAG-VFS Hackathon Reviewer | Grand-Final Engine',
  description: 'Autonomous, Verifiable Multi-Repo Hackathon Evaluation Engine',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090a0f] text-zinc-100 antialiased flex flex-col font-sans">
        {/* Navigation Header */}
        <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link href="/" className="flex items-center space-x-2.5 font-medium tracking-tight hover:opacity-90 transition">
                <span className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-md shadow-indigo-600/30">
                  💀
                </span>
                <span className="font-semibold text-sm tracking-wide text-zinc-100">
                  RAG-VFS Reviewer
                </span>
                <Badge variant="secondary" className="hidden sm:inline-flex text-[10px] uppercase font-mono">
                  Grand-Final Standard
                </Badge>
              </Link>

              <nav className="hidden md:flex items-center space-x-1 text-xs">
                <Link href="/">
                  <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-zinc-300">
                    <Award className="w-3.5 h-3.5 text-indigo-400" />
                    Leaderboard
                  </Button>
                </Link>
                <Link href="/evaluate">
                  <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-zinc-300">
                    <UploadCloud className="w-3.5 h-3.5 text-indigo-400" />
                    Batch Ingest & Queue
                  </Button>
                </Link>
                <Link href="/rubrics">
                  <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-zinc-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    Grand-Final Rubrics (60 pts)
                  </Button>
                </Link>
              </nav>
            </div>

            <div className="flex items-center space-x-3 text-xs">
              <Badge variant="success" className="gap-1.5 py-1 px-2.5 font-mono text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                In-Memory VFS Engine: Active
              </Badge>
              <Link href="/evaluate">
                <Button variant="primary" size="sm" className="gap-1.5 text-xs font-semibold">
                  <UploadCloud className="w-3.5 h-3.5" />
                  Upload Repos
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-zinc-800/80 py-5 text-center text-xs text-zinc-500 font-mono">
          RAG-VFS Core • Kiroween 2026 Skeleton Crew Track • Zero-Hallucination Anti-Guardrail
        </footer>
      </body>
    </html>
  );
}
