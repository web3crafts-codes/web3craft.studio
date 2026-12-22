"use client";

import * as React from "react";
import {
  AdminPageHeader,
  AdminToast,
  StatusPill,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  status: string;
  sort_order: number;
  version: number;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = React.useState<LiveCategory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadCategories() {
    const res = await fetch("/api/v1/admin/categories");
    const json = (await res.json()) as { data?: LiveCategory[] };
    if (Array.isArray(json.data)) setCategories(json.data);
    setLoading(false);
  }

  React.useEffect(() => {
    loadCategories();
  }, []);

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug,
        description: "",
        sortOrder: categories.length + 1,
      }),
    });
    const json = (await res.json()) as {
      data?: LiveCategory;
      error?: { message?: string };
    };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to create category.");
      return;
    }
    setName("");
    setSlug("");
    setVariant("success");
    setToast(`Created draft category "${json.data.name}".`);
    await loadCategories();
  }

  async function updateStatus(cat: LiveCategory, status: "published" | "archived") {
    const res = await fetch(`/api/v1/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, version: cat.version }),
    });
    const json = (await res.json()) as {
      data?: LiveCategory;
      error?: { message?: string };
    };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to update category.");
      return;
    }
    setVariant("success");
    setToast(`Updated "${cat.name}" to ${status}.`);
    await loadCategories();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Service Categories"
        description="Live Supabase categories. Archiving is blocked while active services depend on a category."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={createCategory}
        className="grid gap-2.5 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-3"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slug) {
              setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
            }
          }}
          placeholder="Category name (e.g. Engineering)"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
          placeholder="slug (e.g. engineering)"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <Button type="submit" variant="primary" size="sm">
          Create Category
        </Button>
      </form>

      <div className="overflow-x-auto rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No categories yet. Create your first category above.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-ivory text-xs font-bold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-4 py-3 text-xs font-bold text-muted">#{cat.sort_order}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-ink">{cat.name}</div>
                    <div className="text-xs text-muted">/{cat.slug} • v{cat.version}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={cat.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      {cat.status !== "published" && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => updateStatus(cat, "published")}
                        >
                          Publish
                        </Button>
                      )}
                      {cat.status !== "archived" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => updateStatus(cat, "archived")}
                        >
                          Archive
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
