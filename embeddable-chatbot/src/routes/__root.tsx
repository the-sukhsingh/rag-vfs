import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
  useLocation,
} from '@tanstack/react-router';
import { useState, useEffect, type ReactNode } from 'react';
import {
  LayoutDashboard,
  FileText,
  Layers,
  CreditCard,
  Code2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';
import appCss from '@/styles/globals.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'RAG-VFS Chatbot Platform | Skeleton Crew 2026' },
      {
        name: 'description',
        content:
          'Multi-Tenant Embeddable Managed Chatbot Engine with Zero-Hallucination VFS Verification and Dollar-Based Credits',
      },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  const location = useLocation();
  const isEmbed = location.pathname.startsWith('/embed');
  const [balanceUSD, setBalanceUSD] = useState<number>(25.0);

  useEffect(() => {
    fetch('/api/credits?userId=default-user')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && typeof data.balanceUSD === 'number') {
          setBalanceUSD(data.balanceUSD);
        }
      })
      .catch(() => {});
  }, [location.pathname]);

  return (
    <RootDocument>
      <ThemeProvider defaultTheme="dark">
        {isEmbed ? (
          <main className="w-full h-full min-h-screen">
            <Outlet />
          </main>
        ) : (
          <div className="min-h-screen bg-background text-foreground antialiased flex flex-col font-sans transition-colors duration-200">
            {/* Top Navbar */}
            <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <Link
                    to="/"
                    className="flex items-center space-x-2 font-medium tracking-tight hover:opacity-90 transition"
                  >
                    <span className="w-6 h-6 rounded bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                      🤖
                    </span>
                    <span className="font-semibold text-sm tracking-wide text-foreground">
                      RAG-VFS Bot
                    </span>
                    <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                      Skeleton Crew
                    </Badge>
                  </Link>

                  <nav className="hidden md:flex items-center space-x-1 text-xs">
                    <Link to="/">
                      {({ isActive }) => (
                        <Button
                          variant={isActive ? 'secondary' : 'ghost'}
                          size="sm"
                          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-muted-foreground" />
                          Dashboard
                        </Button>
                      )}
                    </Link>
                    <Link to="/documents">
                      {({ isActive }) => (
                        <Button
                          variant={isActive ? 'secondary' : 'ghost'}
                          size="sm"
                          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                          Knowledge Docs
                        </Button>
                      )}
                    </Link>
                    <Link to="/groups">
                      {({ isActive }) => (
                        <Button
                          variant={isActive ? 'secondary' : 'ghost'}
                          size="sm"
                          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Layers className="w-3.5 h-3.5 text-muted-foreground" />
                          Bot Groups
                        </Button>
                      )}
                    </Link>
                    <Link to="/billing">
                      {({ isActive }) => (
                        <Button
                          variant={isActive ? 'secondary' : 'ghost'}
                          size="sm"
                          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <CreditCard className="w-3.5 h-3.5 text-muted-foreground" />
                          Billing & Credits
                        </Button>
                      )}
                    </Link>
                    <a
                      href="/embed?workspaceId=acme-saas"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Code2 className="w-3.5 h-3.5 text-muted-foreground" />
                        Widget Demo ↗
                      </Button>
                    </a>
                  </nav>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  {/* Credit Balance Pill */}
                  <Link to="/billing">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 font-mono text-xs hover:border-emerald-500/60 transition cursor-pointer">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                      <span>${balanceUSD.toFixed(2)} USD</span>
                    </div>
                  </Link>

                  <Badge variant="outline" className="gap-1.5 py-1 px-2.5 font-mono text-[11px] hidden sm:flex border-emerald-500/40 text-emerald-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Zero-Hallucination Guard
                  </Badge>

                  {/* Theme Toggle */}
                  <ThemeToggle />
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
              <Outlet />
            </main>

            {/* Footer */}
            <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground font-mono">
              RAG-VFS Core • Application 2: Web-Embeddable Managed Chatbot • Kiroween 2026 Track
            </footer>
          </div>
        )}
        <Toaster position="top-right" />
      </ThemeProvider>
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
