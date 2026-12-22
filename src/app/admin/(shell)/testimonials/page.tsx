"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast, StatusPill } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveTestimonial {
  id: string;
  quote: string;
  public_attribution: string;
  consent_status: "pending" | "approved" | "revoked";
  status: string;
  version: number;
}

export default function AdminTestimonialsPage() {
  const [items, setItems] = React.useState<LiveTestimonial[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [quote, setQuote] = React.useState("");
  const [attribution, setAttribution] = React.useState("");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadItems() {
    const res = await fetch("/api/v1/admin/testimonials");
    const json = (await res.json()) as { data?: LiveTestimonial[] };
    if (Array.isArray(json.data)) setItems(json.data);
    setLoading(false);
  }

  React.useEffect(() => {
    loadItems();
  }, []);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quote, publicAttribution: attribution }),
    });
    const json = (await res.json()) as { data?: LiveTestimonial; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to create testimonial.");
      return;
    }
    setQuote("");
    setAttribution("");
    setVariant("success");
    setToast("Created draft testimonial (consent pending).");
    await loadItems();
  }

  async function updateItem(
    item: LiveTestimonial,
    payload: { status?: string; consentStatus?: string }
  ) {
    const res = await fetch(`/api/v1/admin/testimonials?id=${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, version: item.version }),
    });
    const json = (await res.json()) as { data?: LiveTestimonial; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Update blocked.");
      return;
    }
    setVariant("success");
    setToast("Updated testimonial.");
    await loadItems();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Testimonials"
        description="Live Supabase testimonials. Publishing is blocked until verified client consent is approved."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={createItem}
        className="grid gap-2.5 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-3"
      >
        <input
          type="text"
          required
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Approved client quote (min 10 chars)"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={attribution}
          onChange={(e) => setAttribution(e.target.value)}
          placeholder="Public attribution"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <Button type="submit" variant="primary" size="sm">
          Add Draft Testimonial
        </Button>
      </form>

      <div className="divide-y divide-border-subtle rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading testimonials...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No testimonials yet (never invent fake quotes).
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="max-w-xl">
                <div className="text-sm font-bold text-ink">“{item.quote}”</div>
                <div className="mt-1 text-xs text-muted">
                  — {item.public_attribution} • Consent: <strong>{item.consent_status}</strong>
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
                    Approve Consent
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
