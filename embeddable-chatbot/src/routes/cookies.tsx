import { useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { CookiesPage, headings as cookiesHeadings } from '@/components/docs/pages/cookies';
import { LegalShell } from '@/components/legal/legal-shell';

export const Route = createFileRoute('/cookies')({
  head: () => ({ meta: [{ title: 'Cookie Policy · Docket' }] }),
  component: CookiesRouteComponent,
});

function CookiesRouteComponent() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <LegalShell pageId="cookies" headings={cookiesHeadings}>
      <CookiesPage />
    </LegalShell>
  );
}
