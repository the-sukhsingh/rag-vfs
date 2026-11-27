import { Link } from '@tanstack/react-router';

const SOCIALS = [
  { label: 'X', href: 'https://x.com/thesukhjitbajwa' },
  { label: 'GitHub', href: 'https://github.com/the-sukhsingh' },
  { label: 'Instagram', href: 'https://instagram.com/thesukhjitbajwa' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/sukjit-singh' },
];

const LINK =
  'rounded-sm text-neutral-500 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbfaf8]';

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title} className="space-y-4 text-xs">
      <span className="block font-medium text-neutral-900">{title}</span>
      <ul className="space-y-3">{children}</ul>
    </nav>
  );
}

export function OpnestFooter() {
  return (
    <footer
      id="contact"
      className="relative w-full overflow-hidden border-t border-neutral-200/60 bg-[#fbfaf8] pt-16"
    >
      <div className="relative z-10 mx-auto max-w-6xl space-y-14 px-6 sm:px-10">
        <div className="grid grid-cols-2 items-start gap-x-6 gap-y-10 md:grid-cols-6">
          {/* Brand, tagline and socials */}
          <div className="col-span-2 space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-neutral-900 transition-opacity hover:opacity-80"
            >
              <svg className="h-5 w-5 fill-current -translate-y-0.5" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
              </svg>
              <span className="font-serif text-xl font-medium tracking-tight">Docket</span>
            </Link>

            <p className="max-w-xs text-xs leading-relaxed text-neutral-500 text-pretty">
              Built for people who believe accuracy should be the default.
            </p>

            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium">
              {SOCIALS.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer" className={LINK}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <Column title="Product">
            <li>
              <a href="#features" className={LINK}>
                Features
              </a>
            </li>
            <li>
              <Link to="/knowledge" className={LINK}>
                Integrations
              </Link>
            </li>
            <li>
              <Link to="/billing" className={LINK}>
                Pricing
              </Link>
            </li>
            <li>
              <Link to="/knowledge" className={LINK}>
                Roadmap
              </Link>
            </li>
          </Column>

          <Column title="Resources">
            <li>
              <Link to="/docs" className={LINK}>
                Blog
              </Link>
            </li>
            <li>
              <Link to="/docs" className={LINK}>
                Documentation
              </Link>
            </li>
            <li>
              <Link to="/docs" className={LINK}>
                Help center
              </Link>
            </li>
            <li>
              <Link to="/knowledge" className={LINK}>
                Community
              </Link>
            </li>
          </Column>

          <Column title="Company">
            <li>
              <Link to="/" className={LINK}>
                About
              </Link>
            </li>
            <li>
              <Link to="/" className={LINK}>
                Career
              </Link>
            </li>
            <li>
              <a href="#contact" className={LINK}>
                Contact
              </a>
            </li>
            <li>
              <Link to="/" className={LINK}>
                Press
              </Link>
            </li>
          </Column>

          <Column title="Legal">
            <li>
              <Link to="/" className={LINK}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/" className={LINK}>
                Terms of Service
              </Link>
            </li>
            <li>
              <Link to="/" className={LINK}>
                Security
              </Link>
            </li>
          </Column>
        </div>

        <div className="border-t border-neutral-200/70 pt-5 text-center text-xs text-neutral-400">
          © 2026 Docket Technologies Inc. All rights reserved.
        </div>
      </div>

      {/* Wordmark: crisp terracotta, fading out toward the foot so it reads as a quiet signature */}
      <div
        aria-hidden="true"
        className="pointer-events-none -mb-6 flex select-none justify-center overflow-hidden pt-6 sm:-mb-10 md:-mb-16"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, #000 25%, transparent 92%)',
          maskImage: 'linear-gradient(to bottom, #000 25%, transparent 92%)',
        }}
      >
        <span className="font-serif text-[8rem] font-normal leading-[0.85] tracking-[-0.04em] text-[#d95829]/[0.14] sm:text-[14rem] md:text-[20rem]">
          docket
        </span>
      </div>
    </footer>
  );
}
