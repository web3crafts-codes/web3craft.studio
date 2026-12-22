import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "white" | "amber" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-forest text-white hover:bg-deep-green border border-transparent shadow-xs",
  secondary:
    "bg-white text-ink border border-[#C6D2CA] hover:bg-mint/50 hover:border-forest/40",
  white:
    "bg-white text-deep-green border border-white hover:bg-mint",
  amber:
    "bg-[#F3C873] text-ink border border-[#E5B85D] hover:bg-[#EBB854]",
  ghost:
    "bg-transparent text-ink hover:bg-mint/60 border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-[8px]",
  md: "h-11 px-5 text-sm gap-2 rounded-[8px]",
  lg: "h-12 px-6 text-[15px] gap-2 rounded-[8px]",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}

export interface LinkButtonProps
  extends React.ComponentPropsWithoutRef<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={cn(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap font-semibold transition-colors duration-200",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
