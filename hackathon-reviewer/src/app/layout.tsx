import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/auth-context';
import { HackathonProvider } from '@/contexts/hackathon-context';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata: Metadata = {
  title: 'Quorum | Hackathons judged by agents that check the work',
  description: 'Agents read the code, watch the demo and check every claim, so organizers get a ranked field and participants see exactly how they were judged.',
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
