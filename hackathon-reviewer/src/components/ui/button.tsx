import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out enabled:active:scale-[0.96] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 select-none",
  {
    variants: {
      variant: {
        // Resend Primary: In light mode solid black with white text; in dark mode solid white with black text
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 border border-transparent shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]",
        primary:
          "bg-primary text-primary-foreground hover:bg-primary/90 border border-transparent shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]",
        // Resend Outline: Hairline border with transparent background
        outline:
          "border border-border bg-transparent text-foreground hover:bg-secondary shadow-none",
        // Resend Ghost: Surface-elevated or transparent with subtle hover
        ghost:
          "bg-transparent text-muted-foreground hover:text-foreground hover:bg-secondary shadow-none",
        // Resend Secondary: Elevated surface with subtle border
        secondary:
          "bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 shadow-none",
        // Resend Destructive: Subtle red wash with translucent border
        destructive:
          "bg-destructive/10 text-destructive border border-destructive/25 hover:bg-destructive/20 shadow-none",
        link: "text-blue-600 dark:text-[#3b9eff] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 text-sm rounded-lg",
        sm: "h-8 px-3 text-xs rounded-md",
        lg: "h-10 px-6 text-base rounded-lg",
        icon: "h-8 w-8 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
