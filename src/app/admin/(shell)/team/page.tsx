"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast, StatusPill } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveTeam {
  id: string;
  slug: string;
  public_name: string;
  title: string;
  status: string;
  version: number;
}

export default function AdminTeamPage() {
  const [items, setItems] = React.useState<LiveTeam[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [roleTitle, setRoleTitle] = React.useState("");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadItems() {
    const res = await fetch("/api/v1/admin/team");
    const json = (await res.json()) as { data?: LiveTeam[] };
    if (Array.isArray(json.data)) setItems(json.data);
    setLoading(false);
  }

  React.useEffect(() => {
    loadItems();
  }, []);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicName: name, slug, title: roleTitle, bio: "" }),
    });
    const json = (await res.json()) as { data?: LiveTeam; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to create team profile.");
      return;
    }
    setName("");
    setSlug("");
    setRoleTitle("");
    setVariant("success");
    setToast(`Created draft team profile "${json.data.public_name}".`);
    await loadItems();
  }

  async function updateStatus(item: LiveTeam, status: "published" | "archived") {
    const res = await fetch(`/api/v1/admin/team?id=${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, version: item.version }),
    });
    const json = (await res.json()) as { data?: LiveTeam; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to update team profile.");
      return;
    }
    setVariant("success");
    setToast(`Updated "${json.data.public_name}" to ${status}.`);
    await loadItems();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Team Profiles"
        description="Live Supabase public team profiles (strictly separate from private staff login accounts)."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={createItem}
        className="grid gap-2.5 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
          }}
          placeholder="Public name"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
          placeholder="profile-slug"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="text"
          required
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          placeholder="Public role title"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <Button type="submit" variant="primary" size="sm">
          Add Team Profile
        </Button>
      </form>

      <div className="divide-y divide-border-subtle rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading team profiles...</div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="text-sm font-bold text-ink">{item.public_name}</div>
                <div className="text-xs text-muted">
                  {item.title} • /{item.slug} • v{item.version}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={item.status} />
                {item.status !== "published" && (
                  <Button variant="primary" size="sm" onClick={() => updateStatus(item, "published")}>
                    Publish
                  </Button>
                )}
                {item.status !== "archived" && (
                  <Button variant="secondary" size="sm" onClick={() => updateStatus(item, "archived")}>
                    Archive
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
