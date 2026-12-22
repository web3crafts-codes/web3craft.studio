"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast, StatusPill } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveInsight {
  id: string;
  slug: string;
  type: "article" | "research";
  title: string;
  status: string;
  version: number;
}

export default function AdminInsightsPage() {
  const [items, setItems] = React.useState<LiveInsight[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [type, setType] = React.useState<"article" | "research">("article");
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadItems() {
    const res = await fetch("/api/v1/admin/insights");
    const json = (await res.json()) as { data?: LiveInsight[] };
    if (Array.isArray(json.data)) setItems(json.data);
    setLoading(false);
  }

  React.useEffect(() => {
    loadItems();
  }, []);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, title, slug, excerpt: "" }),
    });
    const json = (await res.json()) as { data?: LiveInsight; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to create insight.");
      return;
    }
    setTitle("");
    setSlug("");
    setVariant("success");
    setToast(`Created draft ${json.data.type} "${json.data.title}".`);
    await loadItems();
  }

  async function updateStatus(item: LiveInsight, status: "published" | "archived") {
    const res = await fetch(`/api/v1/admin/insights?id=${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, version: item.version }),
    });
    const json = (await res.json()) as { data?: LiveInsight; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to update insight.");
      return;
    }
    setVariant("success");
    setToast(`Updated "${json.data.title}" to ${status}.`);
    await loadItems();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Insights"
        description="Live Supabase articles and research notes with draft/publish workflow."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={createItem}
        className="grid gap-2.5 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-4"
      >
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "article" | "research")}
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        >
          <option value="article">Article</option>
          <option value="research">Research</option>
        </select>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
          }}
          placeholder="Insight title"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
          placeholder="insight-slug"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <Button type="submit" variant="primary" size="sm">
          New Draft
        </Button>
      </form>

      <div className="divide-y divide-border-subtle rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading insights...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No insights in Supabase yet.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="text-sm font-bold text-ink">{item.title}</div>
                <div className="text-xs text-muted">
                  {item.type} • /{item.slug} • v{item.version}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={item.status} />
                {item.status !== "published" && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => updateStatus(item, "published")}
                  >
                    Publish
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
