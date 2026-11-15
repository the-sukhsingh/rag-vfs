import React, { useState, useRef, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import { TextMorph } from 'torph/react';
import { cn } from '@/lib/utils';

export interface MorphCopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  textToCopy: string;
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  size?: 'xs' | 'sm' | 'default';
  variant?: 'default' | 'ghost' | 'outline' | 'terminal';
  onCopied?: () => void;
}

const COPIED_RESET_MS = 2000;

// Strong ease-out: the press and the icon swap respond immediately.
// Written as an arbitrary property because tailwindcss-animate takes over the
// `ease-*` prefix here, so `ease-[cubic-bezier(...)]` would emit no CSS.
const EASE_OUT = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]';

const SIZES = {
  xs: { text: 'h-7 px-2.5 gap-1.5 text-[11px]', icon: 'h-7 w-7' },
  sm: { text: 'h-9 px-3.5 gap-2 text-xs', icon: 'h-9 w-9' },
  default: { text: 'h-10 px-4 gap-2 text-xs', icon: 'h-10 w-10' },
} as const;

// The surface stays put when copied; only the icon and label change.
// Repainting the whole button green read as an alert rather than a confirmation.
const VARIANTS = {
  default:
    'border-neutral-200/60 bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70 hover:text-neutral-900 focus-visible:ring-neutral-900 dark:border-neutral-700/60 dark:bg-neutral-800/80 dark:text-neutral-300 dark:hover:bg-neutral-700/80 dark:hover:text-neutral-100',
  ghost:
    'border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-neutral-900 dark:hover:bg-neutral-800/80 dark:hover:text-neutral-100',
  outline:
    'border-neutral-200 bg-white text-neutral-700 shadow-sm hover:bg-neutral-50 hover:text-neutral-900 focus-visible:ring-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-100',
  terminal:
    'border-neutral-700/70 bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700/80 hover:text-white focus-visible:ring-neutral-400 focus-visible:ring-offset-neutral-900',
} as const;

const CHECK_COLOR = {
  default: 'text-emerald-600 dark:text-emerald-400',
  ghost: 'text-emerald-600 dark:text-emerald-400',
  outline: 'text-emerald-600 dark:text-emerald-400',
  terminal: 'text-emerald-400',
} as const;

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
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    onCopied?.();
    // Copying again restarts the timer instead of flickering back early.
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), COPIED_RESET_MS);
  };

  const iconSwap = cn(
    'absolute inset-0 m-auto h-3.5 w-3.5',
    'transition-[opacity,transform,filter] duration-200',
    EASE_OUT,
    'motion-reduce:transition-opacity motion-reduce:!transform-none motion-reduce:!filter-none'
  );
  const iconHidden = 'pointer-events-none scale-50 opacity-0 blur-[2px]';
  const iconShown = 'scale-100 opacity-100 blur-0';

  return (
    <button
      type="button"
      onClick={handleCopy}
      // Text buttons are named by their visible label; icon-only ones need an explicit name.
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-full border font-medium',
        'transition-[color,background-color,border-color,transform] duration-150',
        EASE_OUT,
        'active:scale-[0.97] motion-reduce:active:scale-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
        'disabled:pointer-events-none disabled:opacity-50',
        iconOnly ? SIZES[size].icon : SIZES[size].text,
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {/* Icons share one box and crossfade with a slight blur, so the swap reads as one shape changing. */}
      <span aria-hidden className="relative h-4 w-4 shrink-0">
        <Copy className={cn(iconSwap, copied ? iconHidden : iconShown)} strokeWidth={1.75} />
        <Check
          className={cn(iconSwap, CHECK_COLOR[variant], copied ? iconShown : iconHidden)}
          strokeWidth={2}
        />
      </span>

      {!iconOnly && (
        // Both labels sit in one grid cell, so the button is always as wide as the
        // longer one and never shifts its neighbours when the text morphs.
        <span className="inline-grid justify-items-start leading-none">
          <span aria-hidden className="invisible [grid-area:1/1]">{label}</span>
          <span aria-hidden className="invisible [grid-area:1/1]">{copiedLabel}</span>
          <TextMorph
            as="span"
            duration={220}
            ease="cubic-bezier(0.23, 1, 0.32, 1)"
            className="[grid-area:1/1]"
          >
            {copied ? copiedLabel : label}
          </TextMorph>
        </span>
      )}

      {/* aria-label changes aren't announced; a polite live region is. */}
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </button>
  );
}
