import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all duration-150 ease-out enabled:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 disabled:pointer-events-none disabled:opacity-40 select-none",
  {
    variants: {
      variant: {
        // Resend Primary: White pill/rectangle, black text - the brightest pixel on the canvas
        default:
          "bg-[#fcfdff] text-[#000000] hover:bg-[#f1f7fe] border border-transparent shadow-none",
        primary:
          "bg-[#fcfdff] text-[#000000] hover:bg-[#f1f7fe] border border-transparent shadow-none",
        // Resend Outline: Canvas background with 14% translucent border
        outline:
          "border border-white/[0.14] bg-transparent text-[#fcfdff] hover:bg-white/[0.05] shadow-none",
        // Resend Ghost: Surface-elevated or transparent with subtle hover
        ghost:
          "bg-transparent text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05] shadow-none",
        // Resend Secondary: Surface-elevated (#101012) with hairline border
        secondary:
          "bg-[#101012] text-[#fcfdff] border border-white/[0.08] hover:bg-[#18181c] hover:border-white/[0.14] shadow-none",
        // Resend Destructive: Subtle red wash with translucent border
        destructive:
          "bg-[#ff2047]/10 text-[#ff2047] border border-[#ff2047]/25 hover:bg-[#ff2047]/20 shadow-none",
        link: "text-[#3b9eff] underline-offset-4 hover:underline",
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
