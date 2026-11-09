'use client';

import React, { useId } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface SwitcherItem<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ComponentType<{ className?: string; size?: number; [key: string]: any }>;
  href?: string;
  disabled?: boolean;
  title?: string;
  badge?: React.ReactNode;
}

export interface AnimatedSwitcherProps<T extends string = string> {
  items: SwitcherItem<T>[];
  value: T;
  onChange?: (value: T) => void;
  layoutId?: string;
  className?: string;
  itemClassName?: string;
  size?: 'sm' | 'default' | 'lg';
  fullWidth?: boolean;
}

export default function AnimatedSwitcher<T extends string = string>({
  items,
  value,
  onChange,
  className,
  itemClassName,
  size = 'default',
  fullWidth = false,
  layoutId,
}: AnimatedSwitcherProps<T>) {
  const generatedId = useId();
  const activeLayoutId = layoutId || `switcher-pill-${generatedId.replace(/:/g, '')}`;

  const sizeClasses = {
    sm: 'px-2.5 py-1 text-[11px] gap-1',
    default: 'px-3.5 py-1.5 text-xs gap-1.5',
    lg: 'px-4 py-2 text-sm gap-2',
  }[size];

  const iconSizes = {
    sm: 13,
    default: 14,
    lg: 16,
  }[size];

  return (
    <div
      className={cn(
        'inline-flex items-center p-1 bg-slate-100/90 dark:bg-neutral-900/90 rounded-full border border-slate-200/90 dark:border-neutral-800 backdrop-blur-md relative',
        fullWidth && 'w-full flex',
        className
      )}
      role="tablist"
    >
      {items.map((item) => {
        const isActive = value === item.value;
        const Icon = item.icon;

        const sharedClassName = cn(
          'flex items-center rounded-full font-medium transition-colors relative cursor-pointer select-none',
          sizeClasses,
          fullWidth ? 'flex-1 justify-center' : 'justify-center',
          isActive
            ? 'text-slate-900 dark:text-foreground'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground',
          item.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          itemClassName
        );

        const content = (
          <>
            {isActive && (
              <motion.span
                layoutId={activeLayoutId}
                className="absolute inset-0 bg-white dark:bg-card rounded-full shadow-sm border border-slate-200/80 dark:border-neutral-700/80 pointer-events-none"
                transition={{
                  type: 'spring',
                  stiffness: 450,
                  damping: 35,
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-1.5 min-w-0">
              {Icon && <Icon size={iconSizes} className="shrink-0" />}
              <span className="truncate">{item.label}</span>
              {item.badge}
            </span>
          </>
        );

        if (item.href) {
          return (
            <Link
              key={item.value}
              href={item.href}
              prefetch={true}
              title={item.title}
              role="tab"
              aria-selected={isActive}
              className={sharedClassName}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={item.value}
            type="button"
            title={item.title}
            role="tab"
            aria-selected={isActive}
            disabled={item.disabled}
            onClick={() => !item.disabled && onChange?.(item.value)}
            className={sharedClassName}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}

export { AnimatedSwitcher };
