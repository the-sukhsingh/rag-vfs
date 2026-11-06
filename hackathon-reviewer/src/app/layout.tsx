import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Award, UploadCloud, BookOpen, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';

export const metadata: Metadata = {
  title: 'Autonomous Hackathon Reviewer | Kiroween 2026',
  description: 'Zero-hallucination multi-repo code evaluation engine powered by in-memory VFS and macro vector search.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased flex flex-col font-sans selection:bg-zinc-800 selection:text-zinc-100">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Top Navbar */}
          <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/80 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
              {/* Brand and Nav */}
              <div className="flex items-center gap-8">
                <Link
                  href="/"
                  className="flex items-center gap-2.5 font-semibold text-sm tracking-tight text-foreground hover:opacity-90 transition-opacity"
                >
                  <div className="w-6 h-6 rounded-md bg-foreground text-background flex items-center justify-center font-mono text-xs font-bold shadow-sm">
                    K
                  </div>
                  <span>Kiroween Reviewer</span>
                </Link>

                <nav className="hidden md:flex items-center gap-1 text-xs font-medium">
                  <Link href="/">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-muted-foreground hover:text-foreground text-xs"
                    >
                      Leaderboard
                    </Button>
                  </Link>
                  <Link href="/evaluate">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-muted-foreground hover:text-foreground text-xs"
                    >
                      Batch Ingest
                    </Button>
                  </Link>
                  <Link href="/rubrics">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-muted-foreground hover:text-foreground text-xs"
                    >
                      Rubrics (60 pts)
                    </Button>
                  </Link>
                </nav>
              </div>

              {/* Actions & Theme */}
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  VFS Engine
                </div>

                <ThemeToggle />

                <Link href="/evaluate">
                  <Button
                    size="sm"
                    className="h-8 px-3.5 text-xs font-medium rounded-lg shadow-sm enabled:active:scale-[0.96] transition-transform duration-150 ease-out"
                  >
                    <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                    Upload Repos
                  </Button>
                </Link>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
            {children}
          </main>

          {/* Minimal Clean Footer */}
          <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground font-mono">
            <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span>Kiroween 2026 · Skeleton Crew Track</span>
              <span>100% Deterministic VFS Verification · Zero Hallucinations</span>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
