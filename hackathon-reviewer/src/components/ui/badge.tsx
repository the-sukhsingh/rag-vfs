import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-mono font-medium transition-colors focus:outline-none shadow-none",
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
          "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-[#4cc38a]",
        warning:
          "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
        destructive:
          "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-[#e5484d]",
        indigo:
          "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400",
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
