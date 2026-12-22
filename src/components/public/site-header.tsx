"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/public/brand-logo";
import { Container } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { SERVICE_CATEGORIES } from "@/lib/mock/public-data";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [servicesOpen, setServicesOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    setDrawerOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setServicesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const drawerEl = drawerRef.current;
    const focusables = drawerEl?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border-subtle/80 bg-ivory/92 backdrop-blur-md">
      <Container className="flex h-[70px] items-center justify-between gap-4">
        <BrandLogo />

        <nav
          aria-label="Primary"
          className="hidden lg:flex lg:items-center lg:gap-1"
        >
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              onClick={() => setServicesOpen((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setServicesOpen(false);
              }}
              className={cn(
                "inline-flex h-10 items-center gap-1 rounded-[8px] px-3 text-[14px] font-semibold transition-colors cursor-pointer",
                pathname.startsWith("/services")
                  ? "text-forest"
                  : "text-ink hover:bg-mint/60 hover:text-forest"
              )}
            >
              Services
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  servicesOpen && "rotate-180"
                )}
              />
            </button>

            {servicesOpen && (
              <div
                role="menu"
                className="absolute left-0 top-[calc(100%+8px)] w-[300px] rounded-[12px] border border-border-subtle bg-white p-2 shadow-card-hover"
              >
                <Link
                  role="menuitem"
                  href="/services"
                  className="block rounded-[8px] px-3 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-mint/60"
                >
                  All Digital Services
                </Link>
                <div className="my-1 border-t border-border-subtle/70" />
                {SERVICE_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    role="menuitem"
                    href={`/services/category/${cat.slug}`}
                    className="block rounded-[8px] px-3 py-2 transition-colors hover:bg-ivory"
                  >
                    <div className="text-sm font-semibold text-ink">
                      {cat.name}
                    </div>
                    <div className="text-xs text-muted line-clamp-1">
                      {cat.description}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex h-10 items-center rounded-[8px] px-3 text-[14px] font-semibold transition-colors",
                  active
                    ? "text-forest"
                    : "text-ink hover:bg-mint/60 hover:text-forest"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex lg:items-center lg:gap-2.5">
          <LinkButton href="/contact" variant="secondary" size="sm" className="h-10 px-4">
            Get a Quote
          </LinkButton>
          <LinkButton href="/start-a-project" variant="primary" size="sm" className="h-10 px-4">
            Start a Project
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </LinkButton>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-border-subtle bg-white text-ink transition-colors hover:bg-mint/60 lg:hidden cursor-pointer"
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
        </button>
      </Container>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            className="fixed inset-y-0 right-0 flex w-full max-w-[320px] flex-col bg-ivory shadow-2xl"
          >
            <div className="flex h-[70px] items-center justify-between border-b border-border-subtle px-4">
              <BrandLogo size="sm" />
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setDrawerOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-border-subtle bg-white text-ink hover:bg-mint/60 cursor-pointer"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-5">
              <div className="flex flex-col gap-1">
                <Link
                  href="/services"
                  className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-semibold text-ink hover:bg-mint/70"
                >
                  Services
                </Link>
                <Link
                  href="/industries"
                  className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-semibold text-ink hover:bg-mint/70"
                >
                  Industries
                </Link>
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-semibold text-ink hover:bg-mint/70"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/team"
                  className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-semibold text-ink hover:bg-mint/70"
                >
                  Team
                </Link>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 border-t border-border-subtle pt-5">
                <LinkButton href="/start-a-project" variant="primary" className="w-full">
                  Start a Project
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <LinkButton href="/contact" variant="secondary" className="w-full">
                  Get a Quote
                </LinkButton>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
