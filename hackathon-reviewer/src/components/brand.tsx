/** Product name. "Kiroween" is the event this was built for; the product is Plumb. */
export const BRAND_NAME = "Plumb";
export const BRAND_TAGLINE = "Hackathons judged by agents that read the code, watch the demo and check every claim.";

/**
 * A plumb line and bob on the signature blue tile: a hanger, a line, a weight.
 * Two strokes and one dot, so it holds up at 16px. Keep in sync with src/app/icon.svg.
 */
export function BrandMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={`${className} shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.08)]`}>
      <rect width="32" height="32" rx="8" fill="#1E66F5" />
      <path d="M11 7.5h10M16 7.5v9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="16" cy="21.5" r="4.6" fill="#fff" />
    </svg>
  );
}
