import { useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { TermsPage, headings as termsHeadings } from '@/components/docs/pages/terms';
import { LegalShell } from '@/components/legal/legal-shell';

export const Route = createFileRoute('/terms')({
  head: () => ({ meta: [{ title: 'Terms of Service · Docket' }] }),
  component: TermsRouteComponent,
});

function TermsRouteComponent() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <LegalShell pageId="terms" headings={termsHeadings}>
      <TermsPage />
    </LegalShell>
  );
}
