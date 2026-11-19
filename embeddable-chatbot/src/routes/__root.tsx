import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
  useLocation,
} from '@tanstack/react-router';
import { useState, useEffect, type ReactNode } from 'react';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';
import { AuthProvider } from '@/lib/auth/auth-context';
import { AUTH_TOKEN_KEY, authFetch } from '@/lib/auth/auth-fetch';
import appCss from '@/styles/globals.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Docket · Verifiable AI Support Platform' },
      {
        name: 'description',
        content:
          'Embeddable AI chatbot engine with zero-hallucination line-level audit trails and in-memory VFS verification.',
      },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  const location = useLocation();
  const isEmbed = location.pathname.startsWith('/embed');
  const [balanceUSD, setBalanceUSD] = useState<number>(25.0);

  useEffect(() => {
    // Signed-out visitors have no balance to show.
    if (!localStorage.getItem(AUTH_TOKEN_KEY)) return;
    authFetch('/api/credits')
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
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          {isEmbed ? (
            <main className="w-full h-full min-h-screen">
              <Outlet />
            </main>
          ) : (
            <div className="min-h-screen bg-background text-foreground antialiased flex flex-col font-sans">
              {/* Minimalist Top Navbar */}
              <header className="border-b border-border bg-background hidden">
                <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
                  <div className="flex items-center gap-8">
                    <Link
                      to="/"
                      className="font-semibold text-sm tracking-tight text-foreground hover:opacity-80 transition"
                    >
                      RAG-VFS
                    </Link>

                    <nav className="flex items-center gap-1 text-xs">
                      <Link
                        to="/"
                        className="px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground transition [&.active]:text-foreground [&.active]:font-medium"
                      >
                        Overview
                      </Link>
                      <Link
                        to="/knowledge"
                        className="px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground transition [&.active]:text-foreground [&.active]:font-medium"
                      >
                        Knowledge
                      </Link>
                      <Link
                        to="/docs"
                        className="px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground transition [&.active]:text-foreground [&.active]:font-medium"
                      >
                        Docs
                      </Link>
                      <Link
                        to="/billing"
                        className="px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground transition [&.active]:text-foreground [&.active]:font-medium"
                      >
                        Billing
                      </Link>
                    </nav>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono">
                    <Link
                      to="/billing"
                      className="text-muted-foreground hover:text-foreground transition"
                    >
                      ${balanceUSD.toFixed(2)} USD
                    </Link>
                    <ThemeToggle />
                  </div>
                </div>
              </header>

              {/* Main Content constrained to max-w-5xl */}
              <main className="flex-1 ">
                <Outlet />
              </main>

              {/* Minimalist Footer */}
              <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground hidden">
                <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                  <span>RAG-VFS • Zero-hallucination embeddable chatbots</span>
                  <div className="flex items-center gap-4">
                    <Link to="/docs" className="hover:underline">
                      Documentation
                    </Link>
                    <Link to="/knowledge" className="hover:underline">
                      Studio
                    </Link>
                  </div>
                </div>
              </footer>
            </div>
          )}
        </AuthProvider>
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
