"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const coloredButtonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center font-sans font-medium whitespace-nowrap transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out-emil outline-none select-none cursor-pointer focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      color: {
        // Royal Blue: crisp, vivid fill with subtle border, and signature inset shadow
        blue: "text-white bg-[#1E66F5] hover:bg-[#1556E8] border border-blue-400/25 focus-visible:outline-[#1E66F5] dark:bg-[#1E66F5] dark:hover:bg-[#1556E8] dark:border-blue-300/25 shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]",

        // Neo Neutral: clean bordered pill with subtle hover state, zero outer shadow
        neutral: "text-slate-800 bg-white hover:bg-slate-50 border border-slate-200/90 focus-visible:outline-slate-400 dark:bg-slate-900/90 dark:hover:bg-slate-800 dark:text-slate-100 dark:border-white/15",

        // Jet Dark:
        dark: "text-neutral-100 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700/60 focus-visible:outline-neutral-400 dark:bg-neutral-900 dark:border-white/15",

        // Emerald:
        emerald: "text-emerald-950 bg-emerald-100/90 hover:bg-emerald-200 border border-emerald-500/30 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-600/40",

        // Amber:
        amber: "text-amber-950 bg-amber-100/90 hover:bg-amber-200 border border-amber-500/30 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-600/40",
      },
      size: {
        xl: "h-11 px-6 rounded-full text-sm font-semibold gap-2.5 [&_svg]:size-4",
        lg: "h-10 px-5 rounded-full text-sm font-semibold gap-2 [&_svg]:size-4",
        default: "h-9 px-4 rounded-full text-xs font-semibold gap-1.5 [&_svg]:size-3.5",
        sm: "h-8 px-3 rounded-full text-xs font-medium gap-1 [&_svg]:size-3",
        icon: "size-9 p-0 rounded-full [&_svg]:size-4",
      },
    },
    defaultVariants: {
      color: "blue",
      size: "xl",
    },
  }
);

export type ColoredButtonColor = NonNullable<
  VariantProps<typeof coloredButtonVariants>["color"]
>;
export type ColoredButtonSize = NonNullable<
  VariantProps<typeof coloredButtonVariants>["size"]
>;

export interface ColoredButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    Omit<VariantProps<typeof coloredButtonVariants>, "color"> {
  color?: ColoredButtonColor;
}

export const ColoredButton = React.forwardRef<
  HTMLButtonElement,
  ColoredButtonProps
>(({ className, color, size, children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(coloredButtonVariants({ color, size, className }))}
      {...props}
    >
      {children}
    </button>
  );
});

ColoredButton.displayName = "ColoredButton";

export default ColoredButton;
