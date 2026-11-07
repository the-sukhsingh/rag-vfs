import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';

export const metadata: Metadata = {
  title: 'Autonomous Hackathon Reviewer | Kiroween 2026',
  description: 'Deterministic repository evaluation engine with in-memory Virtual File System (VFS) and semantic code verification.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased flex flex-col font-sans selection:bg-foreground selection:text-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Top Navigation Bar: Quiet, clean chrome */}
          <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
              {/* Brand and Links */}
              <div className="flex items-center gap-8">
                <Link
                  href="/"
                  className="flex items-center gap-2.5 text-sm font-medium tracking-tight text-foreground hover:opacity-85 transition-opacity"
                >
                  <div className="w-5 h-5 rounded bg-foreground text-background flex items-center justify-center font-mono text-xs font-semibold">
                    K
                  </div>
                  <span className="font-medium text-xs tracking-normal">Kiroween Reviewer</span>
                </Link>

                <nav className="hidden md:flex items-center gap-1 text-xs">
                  <Link href="/">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-muted-foreground hover:text-foreground text-xs font-normal"
                    >
                      Leaderboard
                    </Button>
                  </Link>
                  <Link href="/evaluate">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-muted-foreground hover:text-foreground text-xs font-normal"
                    >
                      Batch Ingestion
                    </Button>
                  </Link>
                  <Link href="/rubrics">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-muted-foreground hover:text-foreground text-xs font-normal"
                    >
                      Rubrics (60 pts)
                    </Button>
                  </Link>
                </nav>
              </div>

              {/* Actions & Theme Toggle */}
              <div className="flex items-center gap-2.5">
                <ThemeToggle />

                <Link href="/evaluate">
                  <Button
                    size="sm"
                    className="h-8 px-3.5 text-xs font-medium rounded-lg shadow-none gap-1.5"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    Evaluate Repos
                  </Button>
                </Link>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
            {children}
          </main>

          {/* Quiet Footer */}
          <footer className="border-t border-border bg-background py-6 text-xs text-muted-foreground font-mono">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <span>Kiroween 2026 · Grand-Final Autonomous Judge</span>
              <span className="text-muted-foreground/80">Deterministic in-memory VFS verification</span>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
