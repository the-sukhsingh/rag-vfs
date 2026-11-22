/** Where the time went, as a standard Server-Timing header (shown in the browser's network panel). */
export function serverTimingHeader(timings?: Record<string, number>): Record<string, string> {
  if (!timings) return {};
  return {
    'Server-Timing': Object.entries(timings)
      .map(([name, ms]) => `${name};dur=${Math.round(ms)}`)
      .join(', '),
  };
}
