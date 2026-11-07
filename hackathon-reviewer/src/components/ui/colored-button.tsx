"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const coloredButtonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center font-sans font-medium whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      color: {
        // Resumely signature Royal Blue: rich top-lit bevel with ambient depth
        blue: "text-white bg-gradient-to-b from-[#2A75FF] via-[#1E66F5] to-[#1456E8] hover:from-[#3D82FF] hover:via-[#256BF5] hover:to-[#175CE8] shadow-[0_0_0_1px_rgba(255,255,255,0.22)_inset,0_1px_2px_rgba(0,0,0,0.15),0_4px_14px_rgba(30,102,245,0.32)] focus-visible:outline-[#1E66F5] dark:from-[#2A75FF] dark:to-[#1554D1] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.25)_inset,0_2px_4px_rgba(0,0,0,0.4),0_6px_20px_rgba(30,102,245,0.4)]",

        // Resumely signature Neo Neutral: tactile cream/slate gradient with inset highlight
        neutral: "text-slate-900 bg-gradient-to-b from-white via-slate-50 to-slate-100 hover:from-white hover:to-slate-200/90 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] focus-visible:outline-slate-400 dark:from-slate-800/90 dark:via-slate-850 dark:to-slate-900 dark:hover:from-slate-700/80 dark:hover:to-slate-850 dark:text-slate-100 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),inset_0_1px_0_rgba(255,255,255,0.1),0_2px_8px_rgba(0,0,0,0.35)]",

        // Resumely Dark / Jet Neo:
        dark: "text-neutral-100 bg-gradient-to-b from-neutral-800 via-neutral-900 to-neutral-950 hover:from-neutral-700 hover:to-neutral-900 shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset,0_2px_6px_rgba(0,0,0,0.35)] focus-visible:outline-neutral-400",

        // Resumely Emerald:
        emerald: "text-emerald-950 bg-gradient-to-b from-emerald-100/90 to-emerald-300/90 hover:from-emerald-200/80 hover:to-emerald-300 shadow-[0_0_0_1px_rgba(16,185,129,0.2),0_1px_2px_rgba(0,0,0,0.05)] dark:from-emerald-600/30 dark:to-emerald-700/50 dark:text-emerald-200 dark:shadow-[0_0_0_1px_rgba(16,185,129,0.3)_inset]",

        // Resumely Amber:
        amber: "text-amber-950 bg-gradient-to-b from-amber-100/90 to-amber-300/90 hover:from-amber-200/80 hover:to-amber-300 shadow-[0_0_0_1px_rgba(245,158,11,0.2),0_1px_2px_rgba(0,0,0,0.05)] dark:from-amber-600/30 dark:to-amber-700/50 dark:text-amber-200 dark:shadow-[0_0_0_1px_rgba(245,158,11,0.3)_inset]",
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
