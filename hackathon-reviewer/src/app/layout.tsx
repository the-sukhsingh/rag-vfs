import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Award, UploadCloud, ShieldCheck, FolderGit2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';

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
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased flex flex-col font-sans transition-colors duration-200">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {/* Navigation Header */}
          <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <Link href="/" className="flex items-center space-x-2.5 font-medium tracking-tight hover:opacity-90 transition">
                  <span className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-md shadow-indigo-600/30">
                    💀
                  </span>
                  <span className="font-semibold text-sm tracking-wide text-foreground">
                    RAG-VFS Reviewer
                  </span>
                  <Badge variant="secondary" className="hidden sm:inline-flex text-[10px] uppercase font-mono">
                    Grand-Final Standard
                  </Badge>
                </Link>

                <nav className="hidden md:flex items-center space-x-1 text-xs">
                  <Link href="/">
                    <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                      <Award className="w-3.5 h-3.5 text-indigo-500" />
                      Leaderboard
                    </Button>
                  </Link>
                  <Link href="/evaluate">
                    <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                      <UploadCloud className="w-3.5 h-3.5 text-indigo-500" />
                      Batch Ingest & Queue
                    </Button>
                  </Link>
                  <Link href="/rubrics">
                    <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                      Grand-Final Rubrics (60 pts)
                    </Button>
                  </Link>
                </nav>
              </div>

              <div className="flex items-center space-x-3 text-xs">
                <Badge variant="success" className="hidden sm:inline-flex gap-1.5 py-1 px-2.5 font-mono text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  In-Memory VFS: Active
                </Badge>

                {/* Light / Dark Mode Toggle */}
                <ThemeToggle />

                <Link href="/evaluate">
                  <Button variant="default" size="sm" className="gap-1.5 text-xs font-semibold">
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
          <footer className="border-t border-border py-5 text-center text-xs text-muted-foreground font-mono">
            RAG-VFS Core • Kiroween 2026 Skeleton Crew Track • Zero-Hallucination Anti-Guardrail
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
