import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/auth-context';
import { HackathonProvider } from '@/contexts/hackathon-context';
import { Navbar } from '@/components/navbar';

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
          <AuthProvider>
            <HackathonProvider>
              {/* Top Navigation Bar: Clean, sleek, full width */}
              <Navbar />

              {/* Main Content */}
              <main className="flex-1 w-full flex flex-col">
                {children}
              </main>

              {/* Clean Full-Width Footer with Constrained Content Width */}
              <footer className="border-t border-border/40 bg-background py-10 text-xs text-muted-foreground font-mono">
                <div className="w-full max-w-6xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-foreground">Kiroween 2026</span>
                    <span>·</span>
                    <span>Grand-Final Autonomous Code Judge</span>
                  </div>
                  <div className="flex items-center gap-6 text-[11px] text-muted-foreground/80">
                    <Link href="/leaderboard" className="hover:text-foreground transition-colors">
                      Leaderboard
                    </Link>
                    <Link href="/evaluate" className="hover:text-foreground transition-colors">
                      Studio
                    </Link>
                    <Link href="/rubrics" className="hover:text-foreground transition-colors">
                      Rubrics
                    </Link>
                    <Link href="/settings" className="hover:text-foreground transition-colors">
                      Inngest Engine
                    </Link>
                  </div>
                </div>
              </footer>
            </HackathonProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
