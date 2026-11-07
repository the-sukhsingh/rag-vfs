import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-lg border border-white/[0.14] bg-[#0a0a0c] px-3 py-1.5 text-xs text-[#fcfdff] placeholder:text-[#888e90]/60 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 focus-visible:border-white/40 disabled:cursor-not-allowed disabled:opacity-40 shadow-none",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
