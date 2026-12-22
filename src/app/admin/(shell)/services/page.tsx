"use client";

import * as React from "react";
import {
  AdminFilterBar,
  AdminPageHeader,
  AdminToast,
  StatusPill,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import type { ContentState } from "@/types/admin";
import { cn } from "@/lib/utils";

interface LiveService {
  id: string;
  category_id: string;
  slug: string;
  title: string;
  summary: string;
  status: ContentState;
  version: number;
}

interface LiveCategory {
  id: string;
  name: string;
}

export default function AdminServicesPage() {
  const [services, setServices] = React.useState<LiveService[]>([]);
  const [categories, setCategories] = React.useState<LiveCategory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState("");
  const [newTitle, setNewTitle] = React.useState("");
  const [newSlug, setNewSlug] = React.useState("");
  const [newCatId, setNewCatId] = React.useState("");
  const [editTitle, setEditTitle] = React.useState("");
  const [editSummary, setEditSummary] = React.useState("");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadAll() {
    const [svcRes, catRes] = await Promise.all([
      fetch("/api/v1/admin/services"),
      fetch("/api/v1/admin/categories"),
    ]);
    const svcJson = (await svcRes.json()) as { data?: LiveService[] };
    const catJson = (await catRes.json()) as { data?: LiveCategory[] };
    if (Array.isArray(svcJson.data)) {
      setServices(svcJson.data);
      if (svcJson.data[0] && !selectedId) {
        setSelectedId(svcJson.data[0].id);
        setEditTitle(svcJson.data[0].title);
        setEditSummary(svcJson.data[0].summary);
      }
    }
    if (Array.isArray(catJson.data)) {
      setCategories(catJson.data);
      if (catJson.data[0] && !newCatId) setNewCatId(catJson.data[0].id);
    }
    setLoading(false);
  }

  React.useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = services.filter((s) => {
    const q = search.trim().toLowerCase();
    return !q || s.title.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q);
  });

  const selected = services.find((s) => s.id === selectedId) ?? filtered[0] ?? null;

  async function createService(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatId) {
      setVariant("warning");
      setToast("Create a Service Category first in /admin/categories.");
      return;
    }
    const res = await fetch("/api/v1/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: newCatId,
        title: newTitle,
        slug: newSlug,
        summary: "",
        body: "",
      }),
    });
    const json = (await res.json()) as {
      data?: LiveService;
      error?: { message?: string };
    };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to create service.");
      return;
    }
    setNewTitle("");
    setNewSlug("");
    setSelectedId(json.data.id);
    setEditTitle(json.data.title);
    setEditSummary(json.data.summary ?? "");
    setVariant("success");
    setToast(`Created draft service "${json.data.title}".`);
    await loadAll();
  }

  async function patchSelected(nextStatus?: ContentState) {
    if (!selected) return;
    const res = await fetch(`/api/v1/admin/services/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        summary: editSummary,
        ...(nextStatus ? { status: nextStatus } : {}),
        version: selected.version,
      }),
    });
    const json = (await res.json()) as {
      data?: LiveService;
      error?: { message?: string };
    };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to update service.");
      return;
    }
    setVariant("success");
    setToast(
      nextStatus
        ? `Updated "${json.data.title}" to ${nextStatus} (v${json.data.version}).`
        : `Saved draft "${json.data.title}" (v${json.data.version}).`
    );
    await loadAll();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Services"
        description="Live Supabase services with draft → review → published → archived workflow and cache revalidation."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={createService}
        className="grid gap-2.5 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-4"
      >
        <select
          value={newCatId}
          onChange={(e) => setNewCatId(e.target.value)}
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        >
          {categories.length === 0 ? (
            <option value="">No categories yet</option>
          ) : (
            categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))
          )}
        </select>
        <input
          type="text"
          required
          value={newTitle}
          onChange={(e) => {
            setNewTitle(e.target.value);
            if (!newSlug) {
              setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
            }
          }}
          placeholder="Service title"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={newSlug}
          onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
          placeholder="service-slug"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <Button type="submit" variant="primary" size="sm">
          New Draft Service
        </Button>
      </form>

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search services..."
      />

      {loading ? (
        <div className="rounded-[12px] border border-border-subtle bg-white p-8 text-center text-sm text-muted">
          Loading services...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-border-subtle bg-white p-8 text-center text-sm text-muted">
          No services in Supabase yet. Create a category first, then add a service above.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setEditTitle(item.title);
                  setEditSummary(item.summary);
                }}
                className={cn(
                  "w-full rounded-[12px] border bg-white p-4 text-left shadow-card cursor-pointer",
                  selected?.id === item.id
                    ? "border-forest ring-1 ring-forest"
                    : "border-border-subtle hover:border-forest/40"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-bold text-ink">{item.title}</div>
                  <StatusPill status={item.status} />
                </div>
                <div className="mt-1 text-xs text-muted">
                  /{item.slug} • v{item.version}
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {selected && (
              <div className="space-y-4 rounded-[12px] border border-border-subtle bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                  <div className="flex items-center gap-2">
                    <StatusPill status={selected.status} />
                    <span className="text-xs text-muted">v{selected.version}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm" onClick={() => patchSelected()}>
                      Save Draft
                    </Button>
                    {selected.status === "draft" && (
                      <Button variant="secondary" size="sm" onClick={() => patchSelected("review")}>
                        Submit Review
                      </Button>
                    )}
                    {selected.status !== "published" && (
                      <Button variant="primary" size="sm" onClick={() => patchSelected("published")}>
                        Publish
                      </Button>
                    )}
                    {selected.status !== "archived" && (
                      <Button variant="ghost" size="sm" onClick={() => patchSelected("archived")}>
                        Archive
                      </Button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink">Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink">Summary</label>
                  <textarea
                    rows={3}
                    value={editSummary}
                    onChange={(e) => setEditSummary(e.target.value)}
                    className="mt-1 w-full rounded-[8px] border border-border-subtle bg-ivory p-3 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
