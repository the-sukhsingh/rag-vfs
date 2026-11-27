import { useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { PrivacyPage, headings as privacyHeadings } from '@/components/docs/pages/privacy';
import { LegalShell } from '@/components/legal/legal-shell';

export const Route = createFileRoute('/privacy')({
  head: () => ({ meta: [{ title: 'Privacy Policy · Docket' }] }),
  component: PrivacyRouteComponent,
});

function PrivacyRouteComponent() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <LegalShell pageId="privacy" headings={privacyHeadings}>
      <PrivacyPage />
    </LegalShell>
  );
}
