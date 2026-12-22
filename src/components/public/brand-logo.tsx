import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md";
}) {
  const iconSize = size === "sm" ? 26 : 30;
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex shrink-0 items-center gap-2 font-extrabold tracking-tight text-ink whitespace-nowrap",
        size === "sm" ? "text-[17px]" : "text-[19px]",
        className
      )}
      aria-label="Web3Craft home"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M5 7.5C5 6.12 6.12 5 7.5 5H12.2L18 13.8L12.6 22L5 7.5Z"
          fill="#0B7A56"
        />
        <path
          d="M31 7.5C31 6.12 29.88 5 28.5 5H23.8L18 13.8L23.4 22L31 7.5Z"
          fill="#064536"
        />
        <path
          d="M5 28.5C5 29.88 6.12 31 7.5 31H12.2L18 22.2L12.6 14L5 28.5Z"
          fill="#159A70"
        />
        <path
          d="M31 28.5C31 29.88 29.88 31 28.5 31H23.8L18 22.2L23.4 14L31 28.5Z"
          fill="#086747"
        />
        <path d="M12.6 14L18 13.8L23.4 14L18 22.2L12.6 14Z" fill="#2CB589" />
      </svg>
      <span>Web3Craft</span>
    </Link>
  );
}
