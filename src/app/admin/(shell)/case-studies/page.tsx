"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast, StatusPill } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveCaseStudy {
  id: string;
  slug: string;
  title: string;
  public_client_label: string;
  consent_status: "pending" | "approved" | "revoked";
  status: string;
  version: number;
}

export default function AdminCaseStudiesPage() {
  const [items, setItems] = React.useState<LiveCaseStudy[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [clientLabel, setClientLabel] = React.useState("Confidential Client");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadItems() {
    const res = await fetch("/api/v1/admin/case-studies");
    const json = (await res.json()) as { data?: LiveCaseStudy[] };
    if (Array.isArray(json.data)) setItems(json.data);
    setLoading(false);
  }

  React.useEffect(() => {
    loadItems();
  }, []);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/case-studies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, slug, publicClientLabel: clientLabel, summary: "" }),
    });
    const json = (await res.json()) as { data?: LiveCaseStudy; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to create case study.");
      return;
    }
    setTitle("");
    setSlug("");
    setVariant("success");
    setToast(`Created draft case study "${json.data.title}".`);
    await loadItems();
  }

  async function updateItem(
    item: LiveCaseStudy,
    payload: { status?: string; consentStatus?: string }
  ) {
    const res = await fetch(`/api/v1/admin/case-studies?id=${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, version: item.version }),
    });
    const json = (await res.json()) as { data?: LiveCaseStudy; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Update blocked.");
      return;
    }
    setVariant("success");
    setToast(`Updated "${json.data.title}" (v${json.data.version}).`);
    await loadItems();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Case Studies"
        description="Live Supabase case studies. Separate from private projects; publishing requires approved client consent."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={createItem}
        className="grid gap-2.5 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
          }}
          placeholder="Case study title"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
          placeholder="case-study-slug"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={clientLabel}
          onChange={(e) => setClientLabel(e.target.value)}
          placeholder="Public client label"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <Button type="submit" variant="primary" size="sm">
          New Case Study Draft
        </Button>
      </form>

      <div className="divide-y divide-border-subtle rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading case studies...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No case studies in Supabase yet.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="text-sm font-bold text-ink">{item.title}</div>
                <div className="text-xs text-muted">
                  /{item.slug} • {item.public_client_label} • Consent:{" "}
                  <strong className="text-ink">{item.consent_status}</strong> • v{item.version}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={item.status} />
                {item.consent_status !== "approved" && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => updateItem(item, { consentStatus: "approved" })}
                  >
                    Mark Consent Approved
                  </Button>
                )}
                {item.status !== "published" && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => updateItem(item, { status: "published" })}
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
