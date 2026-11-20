'use client';

import type { ComponentProps } from 'react';
import { TextMorph } from 'torph/react';

/** The one spring every text morph on the site uses. */
export const MORPH_SPRING = { stiffness: 320, damping: 36 };

/**
 * Text that morphs when it changes in place: a button label after a click, a status
 * that moves on, a count that updates. Torph keeps a hidden copy of the full text for
 * screen readers and skips the animation under prefers-reduced-motion.
 */
export function Morph({ ease = MORPH_SPRING, ...props }: ComponentProps<typeof TextMorph>) {
  return <TextMorph ease={ease} {...props} />;
}
