"use client";

import * as React from "react";
import { type VariantProps } from "class-variance-authority";
import { coloredButtonVariants } from "./colored-button-variants";
import { cn } from "@/lib/utils";

export { coloredButtonVariants };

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
