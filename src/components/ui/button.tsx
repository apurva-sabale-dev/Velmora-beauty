"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "ghost" | "outline" | "secondary" | "light" | "outlineLight";
type Size = "default" | "sm" | "icon";

const variants: Record<Variant, string> = {
  default: "bg-primary text-primary-foreground hover:opacity-90",
  ghost: "bg-transparent hover:bg-secondary/70",
  outline: "border border-border bg-transparent hover:bg-secondary/50",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  light: "rounded-none bg-[#f8eef1] text-[oklch(25%_0.04_350)] hover:bg-white text-xs uppercase tracking-[0.13em]",
  outlineLight:
    "rounded-none border border-[#f8eef1]/55 bg-transparent text-[#f8eef1] hover:bg-white/10 text-xs uppercase tracking-[0.13em]",
};

const sizes: Record<Size, string> = {
  default: "h-10 px-4 py-2",
  sm: "h-8 px-3 text-xs",
  icon: "h-10 w-10 inline-flex items-center justify-center",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      suppressHydrationWarning
      className={cn(
        "inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);

Button.displayName = "Button";
