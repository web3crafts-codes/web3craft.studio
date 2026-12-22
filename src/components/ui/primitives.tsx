import * as React from "react";
import { cn } from "@/lib/utils";

export function Container({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8",
        className
      )}
      {...props}
    />
  );
}

export function Eyebrow({
  children,
  dark = false,
  className,
}: {
  children: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em]",
        dark ? "text-[#E7D8B6]" : "text-muted",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="inline-block h-[2px] w-4 rounded-full bg-amber"
      />
      <span>{children}</span>
    </div>
  );
}

export function Badge({
  children,
  variant = "mint",
  className,
}: {
  children: React.ReactNode;
  variant?: "mint" | "teal" | "amber" | "forest" | "outline";
  className?: string;
}) {
  const styles = {
    mint: "bg-mint text-deep-green border border-[#CBE4D6]",
    teal: "bg-forest text-white",
    amber: "bg-[#F3DFB5] text-[#6B4606]",
    forest: "bg-deep-green text-white",
    outline: "bg-white text-ink border border-border-subtle",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em]",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
