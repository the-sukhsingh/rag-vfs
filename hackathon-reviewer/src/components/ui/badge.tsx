import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-medium transition-colors focus:outline-none shadow-none",
  {
    variants: {
      variant: {
        default:
          "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80",
        secondary:
          "border-border bg-secondary text-secondary-foreground/80 hover:bg-secondary/80",
        outline:
          "border-border bg-transparent text-muted-foreground",
        success:
          "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-[#11ff99]",
        warning:
          "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-[#ffc53d]",
        destructive:
          "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-[#ff2047]",
        indigo:
          "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-[#3b9eff]",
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
