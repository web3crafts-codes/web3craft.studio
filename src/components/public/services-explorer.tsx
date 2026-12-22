"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { ServiceIcon } from "@/components/public/service-icon";
import { Button } from "@/components/ui/button";
import { SERVICE_CATEGORIES, SERVICES } from "@/lib/mock/public-data";
import { cn } from "@/lib/utils";

export function ServicesExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "all";
  const query = searchParams.get("q") ?? "";
  const [searchInput, setSearchInput] = React.useState(query);

  React.useEffect(() => {
    setSearchInput(query);
  }, [query]);

  function updateFilters(nextCategory: string, nextQuery: string) {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== "all") params.set("category", nextCategory);
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    const qs = params.toString();
    router.replace(qs ? `/services?${qs}` : "/services", { scroll: false });
  }

  const filtered = SERVICES.filter((service) => {
    const matchesCategory =
      activeCategory === "all" || service.categorySlug === activeCategory;
    const term = query.trim().toLowerCase();
    const matchesQuery =
      !term ||
      service.title.toLowerCase().includes(term) ||
      service.summary.toLowerCase().includes(term) ||
      service.categoryName.toLowerCase().includes(term);
    return matchesCategory && matchesQuery;
  });

  const hasFilters = activeCategory !== "all" || query.trim().length > 0;

  return (
    <div>
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 rounded-[14px] border border-border-subtle bg-white p-4 shadow-card md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Service categories"
          className="flex flex-wrap gap-2"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeCategory === "all"}
            onClick={() => updateFilters("all", searchInput)}
            className={cn(
              "h-9 rounded-[8px] px-3.5 text-xs font-bold transition-colors cursor-pointer",
              activeCategory === "all"
                ? "bg-forest text-white"
                : "bg-ivory text-ink hover:bg-mint"
            )}
          >
            All ({SERVICES.length})
          </button>
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              role="tab"
              type="button"
              aria-selected={activeCategory === cat.slug}
              onClick={() => updateFilters(cat.slug, searchInput)}
              className={cn(
                "h-9 rounded-[8px] px-3.5 text-xs font-bold transition-colors cursor-pointer",
                activeCategory === cat.slug
                  ? "bg-forest text-white"
                  : "bg-ivory text-ink hover:bg-mint"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateFilters(activeCategory, searchInput);
          }}
          className="relative flex w-full items-center md:w-[280px]"
        >
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              updateFilters(activeCategory, e.target.value);
            }}
            placeholder="Search services..."
            aria-label="Search services"
            className="h-10 w-full rounded-[8px] border border-border-subtle bg-ivory pl-9 pr-9 text-sm text-ink placeholder:text-muted/70 focus:border-forest focus:bg-white focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchInput("");
                updateFilters(activeCategory, "");
              }}
              className="absolute right-2.5 text-muted hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-[14px] border border-dashed border-border-subtle bg-white p-10 text-center">
          <h3 className="text-lg font-bold text-ink">No matching services</h3>
          <p className="mt-1.5 text-sm text-muted">
            Try clearing your search or selecting a different category.
          </p>
          {hasFilters && (
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchInput("");
                updateFilters("all", "");
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.slug}`}
              className="group flex flex-col justify-between rounded-[12px] border border-border-subtle bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card-hover"
            >
              <div>
                <div
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[10px]"
                  style={{
                    backgroundColor: service.iconBg,
                    color: service.iconColor,
                  }}
                >
                  <ServiceIcon name={service.iconName} />
                </div>
                <div className="mt-3 text-[11px] font-bold uppercase tracking-wider text-forest">
                  {service.categoryName}
                </div>
                <h3 className="mt-1 text-[16px] font-bold leading-snug text-ink group-hover:text-forest">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {service.summary}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border-subtle/70 pt-3 text-xs font-bold text-forest">
                <span>View details</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
