"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveRedirect {
  id: string;
  source_path: string;
  destination_path: string;
  status_code: number;
  enabled: boolean;
}

export default function AdminSeoPage() {
  const [redirects, setRedirects] = React.useState<LiveRedirect[]>([]);
  const [src, setSrc] = React.useState("");
  const [dest, setDest] = React.useState("");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadRedirects() {
    const res = await fetch("/api/v1/admin/seo");
    const json = (await res.json()) as { data?: LiveRedirect[] };
    if (Array.isArray(json.data)) setRedirects(json.data);
  }

  React.useEffect(() => {
    loadRedirects();
  }, []);

  async function addRedirect(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourcePath: src, destinationPath: dest, statusCode: 301 }),
    });
    const json = (await res.json()) as { error?: { message?: string } };
    if (!res.ok) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to add redirect.");
      return;
    }
    setSrc("");
    setDest("");
    setVariant("success");
    setToast("Saved 301 redirect rule to Supabase.");
    await loadRedirects();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="SEO & Redirects"
        description="Live Supabase redirects (open redirects blocked) and published-only sitemap preview."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-[12px] border border-border-subtle bg-white p-5 shadow-card lg:col-span-7">
          <h2 className="text-base font-extrabold text-ink">Redirect Manager</h2>
          <form onSubmit={addRedirect} className="grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={src}
              onChange={(e) => setSrc(e.target.value)}
              placeholder="/old-path"
              className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
            />
            <input
              type="text"
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              placeholder="/new-path"
              className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
            />
            <Button type="submit" variant="primary" size="sm">
              Add 301 Redirect
            </Button>
          </form>

          {redirects.length === 0 ? (
            <p className="text-xs text-muted">No redirects configured yet.</p>
          ) : (
            <div className="divide-y divide-border-subtle">
              {redirects.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <span className="font-bold text-ink">{r.source_path}</span>{" "}
                    <span className="text-muted">→</span>{" "}
                    <span className="font-semibold text-forest">{r.destination_path}</span>
                  </div>
                  <span className="rounded bg-ivory px-2 py-0.5 font-bold text-muted">
                    {r.status_code}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[12px] border border-border-subtle bg-white p-5 shadow-card lg:col-span-5">
          <h2 className="text-base font-extrabold text-ink">Sitemap Endpoint</h2>
          <p className="mt-1 text-xs text-muted">
            Live at <code>/sitemap.xml</code> (excludes all drafts, archived items, and `/admin`).
          </p>
        </div>
      </div>
    </div>
  );
}
