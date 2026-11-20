import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { TextMorph } from 'torph/react';
import { cn } from '@/lib/utils';

// Motion's own drag/animation handlers clash with the DOM ones, and no caller uses them.
type NativeButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'
>;

export interface MorphCopyButtonProps extends NativeButtonProps {
  textToCopy: string;
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  size?: 'xs' | 'sm' | 'default';
  variant?: 'default' | 'ghost' | 'outline' | 'terminal';
  onCopied?: () => void;
}

const COPIED_RESET_MS = 1800;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const SIZES = {
  xs: { text: 'h-6 px-2 gap-1 text-[11px]', icon: 'h-6 w-6' },
  sm: { text: 'h-7 px-2.5 gap-1.5 text-[11px]', icon: 'h-7 w-7' },
  default: { text: 'h-8 px-3 gap-1.5 text-xs', icon: 'h-8 w-8' },
} as const;

// Borderless fills. The surface stays put when copied; the icon, label and a single
// sheen carry the confirmation.
const VARIANTS = {
  default:
    'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70 hover:text-neutral-900 focus-visible:ring-neutral-900 dark:bg-neutral-800/80 dark:text-neutral-300 dark:hover:bg-neutral-700/80 dark:hover:text-neutral-100',
  ghost:
    'bg-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-neutral-900 dark:hover:bg-neutral-800/80 dark:hover:text-neutral-100',
  outline:
    'bg-white text-neutral-700 ring-1 ring-inset ring-neutral-200 hover:bg-neutral-50 hover:text-neutral-900 focus-visible:ring-neutral-900 dark:bg-neutral-950 dark:text-neutral-300 dark:ring-neutral-800 dark:hover:text-neutral-100',
  terminal:
    'bg-white/10 text-neutral-300 hover:bg-white/15 hover:text-white focus-visible:ring-neutral-400 focus-visible:ring-offset-neutral-900',
} as const;

const CHECK_COLOR = {
  default: 'text-emerald-600 dark:text-emerald-400',
  ghost: 'text-emerald-600 dark:text-emerald-400',
  outline: 'text-emerald-600 dark:text-emerald-400',
  terminal: 'text-emerald-400',
} as const;

// The sheen is white on every surface; it just needs to be fainter on dark ones.
const SHEEN_ALPHA = { default: 0.75, ghost: 0.75, outline: 0.75, terminal: 0.22 } as const;

/**
 * Two overlapping sheets of frosted glass: each is a translucent tint of the
 * current colour, so the back sheet's edge shows through the front one.
 * Flat fills and strokes only, no shadow or glow.
 */
function GlassCopyIcon({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <defs>
        <linearGradient id={`${id}-back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.26" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`${id}-front`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      {/* Back sheet */}
      <rect
        x="5.6" y="1.6" width="8.8" height="8.8" rx="2.4"
        fill={`url(#${id}-back)`} stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.2"
      />
      {/* Front sheet */}
      <rect
        x="1.6" y="5.6" width="8.8" height="8.8" rx="2.4"
        fill={`url(#${id}-front)`} stroke="currentColor" strokeWidth="1.2"
      />
    </svg>
  );
}

/** A frosted disc with a crisp check, in the same flat glass style as the copy icon. */
function GlassCheckIcon({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <defs>
        <linearGradient id={`${id}-disc`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.24" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="8" r="6.4" fill={`url(#${id}-disc)`} stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
      <path d="M5.3 8.2l1.85 1.85L10.8 6.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Clipboard API first; falls back to execCommand where it's unavailable (plain-http previews, older browsers). */
export async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Permission denied or insecure context: try the fallback below.
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function MorphCopyButton({
  textToCopy,
  label = 'Copy',
  copiedLabel = 'Copied',
  iconOnly = false,
  size = 'sm',
  variant = 'default',
  className,
  onCopied,
  onClick,
  ...props
}: MorphCopyButtonProps) {
  const [copied, setCopied] = useState(false);
  // Bumped on every copy so the sheen replays even while already "copied".
  const [copyCount, setCopyCount] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useReducedMotion();

  // Widths of both labels, measured after mount so the label wrapper can animate between them.
  const labelMeasure = useRef<HTMLSpanElement>(null);
  const copiedMeasure = useRef<HTMLSpanElement>(null);
  const [labelWidths, setLabelWidths] = useState<{ label: number; copied: number } | null>(null);

  useLayoutEffect(() => {
    if (iconOnly) return;
    let cancelled = false;
    const measure = () => {
      const a = labelMeasure.current?.getBoundingClientRect().width;
      const b = copiedMeasure.current?.getBoundingClientRect().width;
      if (!cancelled && a && b) setLabelWidths({ label: a, copied: b });
    };
    measure();
    // A web font that finishes loading changes the widths; measure again then.
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [iconOnly, label, copiedLabel, size]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    if (!(await writeClipboard(textToCopy))) {
      console.warn('Clipboard write failed');
      return;
    }

    setCopied(true);
    setCopyCount((n) => n + 1);
    onCopied?.();
    // Copying again restarts the timer instead of flickering back early.
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), COPIED_RESET_MS);
  };

  // Icons swap through scale, opacity and blur, so it reads as one shape changing.
  const iconMotion = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.4, filter: 'blur(4px)' },
        animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
        exit: { opacity: 0, scale: 0.4, filter: 'blur(4px)' },
      };

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      // Text buttons are named by their visible label; icon-only ones need an explicit name.
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', duration: 0.25, bounce: 0 }}
      className={cn(
        'relative isolate inline-flex shrink-0 cursor-pointer select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-full font-sans font-medium',
        'transition-[color,background-color] duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
        'disabled:pointer-events-none disabled:opacity-50',
        iconOnly ? SIZES[size].icon : SIZES[size].text,
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {/* One sheen sweeps across on each successful copy. */}
      {!reduceMotion && copyCount > 0 && (
        <motion.span
          key={copyCount}
          aria-hidden
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          // Ease-in-out so the sheen is visible as it crosses the label, not just a flash.
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          // Above the content, so the sweep reads as a shimmer across the label; on a
          // near-white fill a sheen behind the text would be invisible.
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background: `linear-gradient(100deg, transparent 30%, rgba(255,255,255,${SHEEN_ALPHA[variant]}) 50%, transparent 70%)`,
          }}
        />
      )}

      <span aria-hidden className="relative h-3.5 w-3.5 shrink-0">
        <AnimatePresence initial={false}>
          <motion.span
            key={copied ? 'check' : 'copy'}
            {...iconMotion}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className={cn('absolute inset-0', copied && CHECK_COLOR[variant])}
          >
            {copied ? <GlassCheckIcon className="h-full w-full" /> : <GlassCopyIcon className="h-full w-full" />}
          </motion.span>
        </AnimatePresence>
      </span>

      {!iconOnly && (
        // Only the current label takes space. Both labels are measured off-layout (one span per
        // character, matching TextMorph's segments, so kerning doesn't skew the number) and the
        // wrapper's width animates between them while TextMorph morphs the letters. Before the
        // first measurement (server render) the width is auto, so nothing is reserved.
        <motion.span
          initial={false}
          animate={{ width: labelWidths ? (copied ? labelWidths.copied : labelWidths.label) : 'auto' }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
          className="relative inline-flex items-center leading-none"
        >
          <span
            ref={labelMeasure}
            aria-hidden
            className="invisible pointer-events-none absolute left-0 top-0 select-none whitespace-nowrap"
          >
            {label.split('').map((c, i) => (
              <span key={i} className="inline-block">
                {c === ' ' ? '\u00A0' : c}
              </span>
            ))}
          </span>
          <span
            ref={copiedMeasure}
            aria-hidden
            className="invisible pointer-events-none absolute left-0 top-0 select-none whitespace-nowrap"
          >
            {copiedLabel.split('').map((c, i) => (
              <span key={i} className="inline-block">
                {c === ' ' ? '\u00A0' : c}
              </span>
            ))}
          </span>
          <TextMorph
            as="span"
            duration={220}
            ease="cubic-bezier(0.23, 1, 0.32, 1)"
            className="whitespace-nowrap"
          >
            {copied ? copiedLabel : label}
          </TextMorph>
        </motion.span>
      )}

      {/* aria-label changes aren't announced; a polite live region is. */}
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </motion.button>
  );
}
