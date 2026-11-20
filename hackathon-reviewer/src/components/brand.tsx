/** Product name. "Kiroween" is the event this was built for; the product is Quorum. */
export const BRAND_NAME = "Quorum";
export const BRAND_TAGLINE = "Hackathons judged by agents that read the code, watch the demo and check every claim.";

/**
 * A "Q" that is also a magnifier: a ring and a short handle on the signature blue tile.
 * The favicon (src/app/icon.svg) is a heavier cut of the same shape for 16px.
 */
export function BrandMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={`${className} shrink-0`}>
      <rect width="32" height="32" rx="8" fill="#1E66F5" />
      <circle cx="15" cy="15" r="7" stroke="#fff" strokeWidth="3" fill="none" />
      <path d="M20.5 20.5 25.5 25.5" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}
