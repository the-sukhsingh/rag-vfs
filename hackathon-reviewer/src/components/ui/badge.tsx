import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-medium transition-colors focus:outline-none shadow-none",
  {
    variants: {
      variant: {
        // Resend badge-pill default
        default:
          "border-white/[0.08] bg-[#101012] text-[#fcfdff]/80 hover:bg-[#18181c]",
        secondary:
          "border-white/[0.08] bg-[#101012] text-[#fcfdff]/70 hover:bg-[#18181c]",
        outline:
          "border-white/[0.14] bg-transparent text-[#888e90]",
        // Resend accent glows applied to status pills
        success:
          "border-[#11ff99]/25 bg-[#11ff99]/10 text-[#11ff99]",
        warning:
          "border-[#ffc53d]/25 bg-[#ffc53d]/10 text-[#ffc53d]",
        destructive:
          "border-[#ff2047]/25 bg-[#ff2047]/10 text-[#ff2047]",
        indigo:
          "border-[#3b9eff]/25 bg-[#3b9eff]/10 text-[#3b9eff]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
