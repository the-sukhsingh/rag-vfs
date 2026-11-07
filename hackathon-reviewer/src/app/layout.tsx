import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { UploadCloud, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';

export const metadata: Metadata = {
  title: 'Autonomous Hackathon Reviewer | Kiroween 2026',
  description: 'Zero-hallucination multi-repo code evaluation engine powered by in-memory VFS and macro vector search. Styled with Resend Design System.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-[#000000] text-[#fcfdff] antialiased flex flex-col font-sans selection:bg-[#fcfdff] selection:text-[#000000] relative">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          disableTransitionOnChange
        >
          {/* Resend Atmospheric Radial Glow */}
          <div
            className="pointer-events-none fixed inset-0 z-0 resend-glow-blue"
            aria-hidden="true"
          />

          {/* Resend Navbar: Pure black canvas, hairline border, no chrome */}
          <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#000000]/80 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[58px] flex items-center justify-between">
              {/* Brand and Nav */}
              <div className="flex items-center gap-8">
                <Link
                  href="/"
                  className="flex items-center gap-2.5 text-sm font-medium tracking-tight text-[#fcfdff] hover:opacity-90 transition-opacity"
                >
                  <div className="w-5 h-5 rounded-[5px] bg-[#fcfdff] text-[#000000] flex items-center justify-center font-mono text-xs font-bold">
                    K
                  </div>
                  <span className="font-sans font-medium text-xs tracking-normal">Kiroween Reviewer</span>
                </Link>

                <nav className="hidden md:flex items-center gap-1 text-xs">
                  <Link href="/">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05] text-xs font-normal"
                    >
                      Leaderboard
                    </Button>
                  </Link>
                  <Link href="/evaluate">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05] text-xs font-normal"
                    >
                      Batch Ingest
                    </Button>
                  </Link>
                  <Link href="/rubrics">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05] text-xs font-normal"
                    >
                      Rubrics (60 pts)
                    </Button>
                  </Link>
                </nav>
              </div>

              {/* Actions & VFS Engine Status */}
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#101012] border border-white/[0.08] text-[#fcfdff]/80 text-[11px] font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#11ff99] animate-pulse"></span>
                  VFS Engine Active
                </div>

                <ThemeToggle />

                <Link href="/evaluate">
                  <Button
                    size="sm"
                    className="h-8 px-3.5 text-xs font-medium rounded-lg bg-[#fcfdff] text-[#000000] hover:bg-[#f1f7fe] active:scale-[0.98] transition-all shadow-none"
                  >
                    <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                    Upload Repos
                  </Button>
                </Link>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
            {children}
          </main>

          {/* Resend Minimal Clean Footer */}
          <footer className="relative z-10 border-t border-white/[0.06] bg-[#000000] py-8 text-center text-xs text-[#888e90] font-mono">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#11ff99]"></span>
                <span>Kiroween 2026 · Grand-Final Autonomous Judge</span>
              </div>
              <span className="text-[#464a4d]">100% Deterministic VFS Verification · Zero Hallucinations</span>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
