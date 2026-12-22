import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, Search, X } from "lucide-react";
import { ADMIN_NON_PROD_NOTICE } from "@/lib/mock/admin-data";
import { cn } from "@/lib/utils";

export function NonProdBanner() {
  return (
    <div
      role="note"
      className="flex items-center gap-2.5 rounded-[10px] border border-amber/40 bg-[#FDF6E7] px-3.5 py-2 text-xs font-medium text-[#6B4606]"
    >
      <Info aria-hidden="true" className="h-4 w-4 shrink-0 text-amber" />
      <span>{ADMIN_NON_PROD_NOTICE}</span>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-mint text-deep-green border-[#BEE0CE]",
    active: "bg-mint text-deep-green border-[#BEE0CE]",
    completed: "bg-mint text-deep-green border-[#BEE0CE]",
    validated: "bg-mint text-deep-green border-[#BEE0CE]",
    qualified: "bg-[#E6F0FA] text-[#1D4E89] border-[#C5DCF3]",
    review: "bg-[#FDF3DC] text-[#7B5208] border-[#F2D79B]",
    reviewing: "bg-[#FDF3DC] text-[#7B5208] border-[#F2D79B]",
    on_hold: "bg-[#FDF3DC] text-[#7B5208] border-[#F2D79B]",
    invited: "bg-[#FDF3DC] text-[#7B5208] border-[#F2D79B]",
    new: "bg-forest text-white border-forest",
    converted: "bg-deep-green text-white border-deep-green",
    draft: "bg-ivory text-muted border-border-subtle",
    planned: "bg-ivory text-muted border-border-subtle",
    archived: "bg-[#F1F3F2] text-[#66756E] border-[#DCE4DE]",
    declined: "bg-[#FBEAEA] text-[#8E2A2A] border-[#F0C8C8]",
    cancelled: "bg-[#FBEAEA] text-[#8E2A2A] border-[#F0C8C8]",
    suspended: "bg-[#FBEAEA] text-[#8E2A2A] border-[#F0C8C8]",
    spam: "bg-[#FBEAEA] text-[#8E2A2A] border-[#F0C8C8]",
    quarantined: "bg-[#FBEAEA] text-[#8E2A2A] border-[#F0C8C8]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider",
        map[status] ?? "bg-ivory text-ink border-border-subtle"
      )}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function AdminFilterBar({
  search,
  onSearchChange,
  placeholder = "Search...",
  children,
}: {
  search: string;
  onSearchChange: (val: string) => void;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-white p-3.5 shadow-card sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 sm:max-w-[320px]">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-9 w-full rounded-[8px] border border-border-subtle bg-ivory pl-9 pr-8 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function AdminToast({
  message,
  variant = "success",
  onDismiss,
}: {
  message: string | null;
  variant?: "success" | "warning";
  onDismiss: () => void;
}) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-between gap-3 rounded-[10px] border px-4 py-2.5 text-sm font-medium",
        variant === "success"
          ? "border-[#BEE0CE] bg-mint text-deep-green"
          : "border-amber/40 bg-[#FDF6E7] text-[#6B4606]"
      )}
    >
      <div className="flex items-center gap-2">
        {variant === "success" ? (
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        ) : (
          <AlertTriangle className="h-4 w-4 shrink-0" />
        )}
        <span>{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="text-current/70 hover:text-current cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
