import { useEffect } from 'react';
import { createFileRoute, useLocation, useNavigate } from '@tanstack/react-router';
import { DocsHeader, DocsNav, DocsPager, DocsToc } from '@/components/docs/docs-shell';
import {
  docSearch,
  legacyHashTarget,
  parseDocSearch,
  type DocHeading,
  type QuickstartTab,
} from '@/components/docs/docs-nav';
import { IntroductionPage, headings as introductionHeadings } from '@/components/docs/pages/introduction';
import { PrivacyPage, headings as privacyHeadings } from '@/components/docs/pages/privacy';
import { TermsPage, headings as termsHeadings } from '@/components/docs/pages/terms';
import { CookiesPage, headings as cookiesHeadings } from '@/components/docs/pages/cookies';
import { QuickstartPage, headings as quickstartHeadings } from '@/components/docs/pages/quickstart';
import { SdkPage, headings as sdkHeadings } from '@/components/docs/pages/sdk';
import { WidgetPage, headings as widgetHeadings } from '@/components/docs/pages/widget';
import { RestApiPage, headings as restApiHeadings } from '@/components/docs/pages/rest-api';
import { ApiKeysPage, headings as apiKeysHeadings } from '@/components/docs/pages/api-keys';
import { VerificationPage, headings as verificationHeadings } from '@/components/docs/pages/verification';

export const Route = createFileRoute('/docs')({
  validateSearch: parseDocSearch,
  head: () => ({ meta: [{ title: 'Docs · Docket' }] }),
  component: DocsPage,
});

const HEADINGS: Record<string, DocHeading[]> = {
  introduction: introductionHeadings,
  quickstart: quickstartHeadings,
  sdk: sdkHeadings,
  widget: widgetHeadings,
  'rest-api': restApiHeadings,
  'api-keys': apiKeysHeadings,
  verification: verificationHeadings,
  privacy: privacyHeadings,
  terms: termsHeadings,
  cookies: cookiesHeadings,
};

function DocsPage() {
  // The page lives in the URL (?page=widget) so the server renders it and a refresh keeps it.
  const search = Route.useSearch();
  const hash = useLocation({ select: (l) => l.hash });
  const navigate = useNavigate();
  const pageId = search.page ?? 'introduction';
  const tab: QuickstartTab = search.tab ?? 'widget';

  // Old links used a #hash (/docs#api-query); send them to the new URL once.
  useEffect(() => {
    const target = legacyHashTarget(hash);
    if (target) navigate({ to: '/docs', search: target, hash: undefined, replace: true });
  }, [hash, navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pageId]);

  const onTabChange = (next: QuickstartTab) =>
    navigate({ to: '/docs', search: docSearch('quickstart', next), replace: true, resetScroll: false });

  return (
    <div className="min-h-screen bg-white font-sans text-neutral-900 antialiased selection:bg-[#d95a2b] selection:text-white">
      <DocsHeader />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-x-12 xl:grid-cols-[13rem_minmax(0,1fr)_12rem]">
        <DocsNav activeId={pageId} />

        <main className="min-w-0 py-10 md:py-14">
          <article className="max-w-2xl pb-8">
            {pageId === 'introduction' && <IntroductionPage />}
            {pageId === 'quickstart' && <QuickstartPage tab={tab} onTabChange={onTabChange} />}
            {pageId === 'sdk' && <SdkPage />}
            {pageId === 'widget' && <WidgetPage />}
            {pageId === 'rest-api' && <RestApiPage />}
            {pageId === 'api-keys' && <ApiKeysPage />}
            {pageId === 'verification' && <VerificationPage />}
            {pageId === 'privacy' && <PrivacyPage />}
            {pageId === 'terms' && <TermsPage />}
            {pageId === 'cookies' && <CookiesPage />}

            <DocsPager pageId={pageId} />
          </article>
        </main>

        <DocsToc key={pageId} pageId={pageId} headings={HEADINGS[pageId] ?? []} />
      </div>
    </div>
  );
}
