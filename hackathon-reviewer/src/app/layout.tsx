import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/auth-context';
import { HackathonProvider } from '@/contexts/hackathon-context';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Quorum | Hackathons judged by agents that check the work',
  description: SITE_DESCRIPTION,
  alternates: { canonical: './' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: 'Quorum | Hackathons judged by agents that check the work',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: 'summary',
    title: 'Quorum | Hackathons judged by agents that check the work',
    description: SITE_DESCRIPTION,
  },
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

              {/* Architectural Technical Footer */}
              <Footer />
            </HackathonProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
