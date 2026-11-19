/**
 * The /knowledge page renders at 90%, like the browser's 90% zoom: the route sets CSS `zoom` on
 * <html> and exposes it as --page-zoom (see routes/knowledge.tsx).
 */
export const KNOWLEDGE_ZOOM = 0.9;

/**
 * The page's current CSS zoom (1 when none). Needed when turning a getBoundingClientRect() value
 * into a `position: fixed` offset: rects are in screen pixels, but offsets inside a zoomed page
 * are multiplied by the zoom, so divide them by this first.
 */
export function pageZoom(): number {
  if (typeof document === 'undefined') return 1;
  const z = parseFloat(getComputedStyle(document.documentElement).zoom);
  return Number.isFinite(z) && z > 0 ? z : 1;
}
