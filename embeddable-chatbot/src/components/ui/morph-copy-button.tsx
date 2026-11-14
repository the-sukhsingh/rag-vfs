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
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      if (onCopied) onCopied();

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.warn('Clipboard write error:', err);
    }
  };

  // Base sizing with increased comfortable height
  const sizeClasses = {
    xs: iconOnly ? 'h-7.5 w-7.5 p-1 text-[11px]' : 'h-7.5 px-3 text-[11px] gap-1.5',
    sm: iconOnly ? 'h-9 w-9 p-1.5 text-xs' : 'h-9 px-3.5 text-xs gap-2',
    default: iconOnly ? 'h-10 w-10 p-2 text-xs' : 'h-10 px-4 text-xs gap-2.5',
  }[size];

  // Refined variant styling with clean, subtle colors and transitions
  let variantClasses = '';
  if (variant === 'terminal') {
    variantClasses = copied
      ? 'bg-emerald-950/70 text-emerald-300 border-emerald-600/50 shadow-2xs'
      : 'bg-neutral-800/80 hover:bg-neutral-700/80 text-neutral-300 hover:text-white border-neutral-700/70';
  } else if (variant === 'ghost') {
    variantClasses = copied
      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-transparent'
      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100/80 dark:hover:bg-neutral-800/80 border-transparent';
  } else if (variant === 'outline') {
    variantClasses = copied
      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shadow-2xs dark:border-emerald-500/40'
      : 'bg-white hover:bg-neutral-50/90 text-neutral-700 dark:text-neutral-300 border-neutral-200/80 dark:border-neutral-800 shadow-2xs hover:text-neutral-900 dark:hover:text-neutral-100';
  } else {
    // default
    variantClasses = copied
      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 dark:border-emerald-500/35'
      : 'bg-neutral-100 hover:bg-neutral-200/70 text-neutral-700 hover:text-neutral-900 dark:bg-neutral-800/80 dark:hover:bg-neutral-700/80 dark:text-neutral-300 border-neutral-200/60 dark:border-neutral-700/60';
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      title={copied ? copiedLabel : label}
      className={cn(
        'relative inline-flex items-center justify-center rounded-full font-medium border select-none cursor-pointer',
        'transition-colors duration-200 ease-out active:scale-[0.97]',
        sizeClasses,
        variantClasses,
        className
      )}
      {...props}
    >
      {/* Icon Morph Container */}
      <div className="relative h-4 w-4 shrink-0 flex items-center justify-center">
        {/* Copy Icon (scales down and fades out on copy) */}
        <Copy
          className={cn(
            'w-3.5 h-3.5 transition-all duration-200 ease-out absolute inset-0 m-auto',
            copied
              ? 'scale-75 opacity-0 -rotate-12 pointer-events-none'
              : 'scale-100 opacity-100 rotate-0'
          )}
          strokeWidth={1.75}
        />

        {/* Check Tick Mark Icon (scales up and rotates into view on copy) */}
        <Check
          className={cn(
            'w-3.5 h-3.5 transition-all duration-200 ease-out absolute inset-0 m-auto text-emerald-600 dark:text-emerald-400',
            copied
              ? 'scale-100 opacity-100 rotate-0'
              : 'scale-75 opacity-0 rotate-12 pointer-events-none'
          )}
          strokeWidth={2}
        />
      </div>

      {/* Text Morph Container using torph: stable intrinsic sizing eliminates horizontal slipping */}
      {!iconOnly && (
        <span className="relative inline-flex flex-col items-center justify-center">
          {/* Invisible sizer: guarantees button width is always max(label, copiedLabel) to eliminate horizontal shift */}
          <span
            className="invisible h-0 overflow-hidden flex flex-col pointer-events-none select-none font-medium leading-none"
            aria-hidden="true"
          >
            <span className="whitespace-nowrap">{label}</span>
            <span className="whitespace-nowrap">{copiedLabel}</span>
          </span>

          {/* torph TextMorph for character-level animated morphing */}
          <TextMorph
            as="span"
            duration={220}
            ease="cubic-bezier(0.19, 1, 0.22, 1)"
            className={cn(
              'inline-block whitespace-nowrap text-center font-medium leading-none transition-colors duration-200',
              copied ? 'text-emerald-700 dark:text-emerald-300' : ''
            )}
          >
            {copied ? copiedLabel : label}
          </TextMorph>
        </span>
      )}
    </button>
  );
}
