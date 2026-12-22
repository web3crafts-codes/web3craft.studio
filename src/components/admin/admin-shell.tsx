"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  PanelLeft,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/public/brand-logo";
import { NonProdBanner } from "@/components/admin/admin-ui";
import { MOCK_NOTIFICATIONS } from "@/lib/mock/admin-data";
import { cn } from "@/lib/utils";

interface NavGroup {
  label: string;
  items: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Notifications", href: "/admin/notifications", icon: Bell },
    ],
  },
  {
    label: "Operations & CRM",
    items: [
      { label: "Enquiries", href: "/admin/enquiries", icon: Inbox },
      { label: "Clients", href: "/admin/clients", icon: Briefcase },
      { label: "Projects", href: "/admin/projects", icon: FolderKanban },
    ],
  },
  {
    label: "Content & CMS",
    items: [
      { label: "Categories", href: "/admin/categories", icon: Tag },
      { label: "Services", href: "/admin/services", icon: Layers },
      { label: "Case Studies", href: "/admin/case-studies", icon: Sparkles },
      { label: "Industries", href: "/admin/industries", icon: Globe },
      { label: "Insights", href: "/admin/insights", icon: FileText },
      { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
      { label: "Team Profiles", href: "/admin/team", icon: Users },
      { label: "Media Library", href: "/admin/media", icon: ImageIcon },
      { label: "Pages & FAQ", href: "/admin/pages", icon: PanelLeft },
    ],
  },
  {
    label: "SEO & Governance",
    items: [
      { label: "SEO & Redirects", href: "/admin/seo", icon: Globe },
      { label: "Staff Users", href: "/admin/users", icon: UserCheck },
      { label: "Roles & Matrix", href: "/admin/roles", icon: ShieldCheck },
      { label: "Audit Log", href: "/admin/audit", icon: Lock },
      { label: "Settings", href: "/admin/settings", icon: Settings },
      { label: "My Account", href: "/admin/account", icon: Users },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const currentSegment = pathname.split("/").filter(Boolean)[1] ?? "dashboard";

  function renderNav(isCompact: boolean) {
    return (
      <nav aria-label="Admin navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!isCompact && (
              <div className="mb-1.5 px-2.5 text-[10px] font-extrabold uppercase tracking-[0.09em] text-muted/80">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCompact ? item.label : undefined}
                    className={cn(
                      "flex min-h-[38px] items-center gap-2.5 rounded-[8px] px-2.5 text-[13px] font-semibold transition-colors",
                      active
                        ? "bg-forest text-white"
                        : "text-ink hover:bg-mint/70 hover:text-deep-green",
                      isCompact && "justify-center px-2"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F7F5] text-ink">
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-border-subtle bg-white md:flex transition-all duration-200",
          collapsed ? "w-[68px]" : "w-[240px]"
        )}
      >
        <div className="flex h-[62px] items-center justify-between border-b border-border-subtle px-3">
          {!collapsed && <BrandLogo size="sm" />}
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((c) => !c)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-border-subtle bg-ivory text-ink hover:bg-mint cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {renderNav(collapsed)}
        <div className="border-t border-border-subtle p-3">
          <Link
            href="/admin/login"
            className={cn(
              "flex min-h-[38px] items-center gap-2.5 rounded-[8px] px-2.5 text-xs font-semibold text-muted hover:bg-ivory hover:text-ink",
              collapsed && "justify-center px-2"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Auth Screens Preview</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="fixed inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <div
            ref={drawerRef}
            className="fixed inset-y-0 left-0 flex w-[260px] flex-col bg-white shadow-2xl"
          >
            <div className="flex h-[62px] items-center justify-between border-b border-border-subtle px-4">
              <BrandLogo size="sm" />
              <button
                type="button"
                aria-label="Close admin menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-border-subtle bg-ivory cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav(false)}
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between gap-3 border-b border-border-subtle bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-border-subtle bg-ivory md:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Link href="/admin/dashboard" className="hover:text-forest">
                Admin
              </Link>
              <span>/</span>
              <span className="capitalize text-ink">{currentSegment.replace("-", " ")}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                type="search"
                placeholder="Quick jump..."
                aria-label="Quick jump"
                className="h-9 w-[180px] rounded-[8px] border border-border-subtle bg-ivory pl-8 pr-3 text-xs focus:border-forest focus:bg-white focus:outline-none lg:w-[220px]"
              />
            </div>

            <Link
              href="/admin/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-border-subtle bg-ivory text-ink hover:bg-mint"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/admin/account"
              className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-border-subtle bg-ivory px-2.5 text-xs font-bold text-ink hover:bg-mint"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[10px] text-white">
                MA
              </span>
              <span className="hidden sm:inline">Master Admin</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 space-y-5 p-4 sm:p-6">
          <NonProdBanner />
          {children}
        </main>
      </div>
    </div>
  );
}
