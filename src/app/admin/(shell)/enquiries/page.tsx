"use client";

import * as React from "react";
import {
  AdminFilterBar,
  AdminPageHeader,
  AdminToast,
  StatusPill,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import type { EnquiryStatus } from "@/types/admin";
import { cn } from "@/lib/utils";

interface LiveEnquiry {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  brief: string;
  source: "start-a-project" | "contact";
  status: EnquiryStatus;
  budget_band: string | null;
  timeline: string | null;
  created_at: string;
  version: number;
}

const STATUS_TABS: { key: "all" | EnquiryStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "reviewing", label: "Reviewing" },
  { key: "qualified", label: "Qualified" },
  { key: "converted", label: "Converted" },
  { key: "spam", label: "Spam" },
  { key: "archived", label: "Archived" },
];

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = React.useState<LiveEnquiry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | EnquiryStatus>("all");
  const [selectedId, setSelectedId] = React.useState<string>("");
  const [toast, setToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/v1/admin/enquiries")
      .then((r) => r.json())
      .then((json: { data?: LiveEnquiry[] }) => {
        if (mounted && Array.isArray(json.data)) {
          setEnquiries(json.data);
          if (json.data[0]) setSelectedId(json.data[0].id);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = enquiries.filter((e) => {
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      e.name.toLowerCase().includes(q) ||
      (e.company ?? "").toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const selected = enquiries.find((e) => e.id === selectedId) ?? filtered[0] ?? null;

  async function convertToProject(item: LiveEnquiry) {
    const res = await fetch(`/api/v1/admin/enquiries/${item.id}/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectTitle: `${item.company || item.name} Project`,
        expectedVersion: item.version,
      }),
    });
    const json = (await res.json()) as {
      data?: { projectId: string };
      error?: { message?: string };
    };
    if (!res.ok) {
      setToast(json.error?.message ?? "Unable to convert enquiry.");
      return;
    }
    setEnquiries((prev) =>
      prev.map((e) =>
        e.id === item.id
          ? { ...e, status: "converted", version: e.version + 1 }
          : e
      )
    );
    setToast(`Converted to client & project (${json.data?.projectId ?? "created"}).`);
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Enquiries"
        description="Live Supabase enquiry inbox protected by RLS and MFA AAL2."
      />

      <AdminToast message={toast} onDismiss={() => setToast(null)} />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search enquiries by name, company, email..."
      >
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                "h-8 rounded-[8px] px-2.5 text-xs font-bold transition-colors cursor-pointer",
                statusFilter === tab.key
                  ? "bg-forest text-white"
                  : "bg-ivory text-ink hover:bg-mint"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </AdminFilterBar>

      {loading ? (
        <div className="rounded-[12px] border border-border-subtle bg-white p-8 text-center text-sm text-muted">
          Loading enquiries...
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-border-subtle bg-white p-8 text-center text-sm text-muted">
                No enquiries yet. Submit a test enquiry at /contact or /start-a-project.
              </div>
            ) : (
              filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={cn(
                    "w-full rounded-[12px] border bg-white p-4 text-left shadow-card transition-colors cursor-pointer",
                    selected?.id === item.id
                      ? "border-forest ring-1 ring-forest"
                      : "border-border-subtle hover:border-forest/40"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-ink">{item.name}</div>
                      <div className="text-xs text-muted">
                        {item.company || item.email}
                      </div>
                    </div>
                    <StatusPill status={item.status} />
                  </div>
                  <div className="mt-2 text-[11px] text-muted">
                    {new Date(item.created_at).toLocaleString()} • {item.source}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7">
            {selected ? (
              <div className="space-y-5 rounded-[12px] border border-border-subtle bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold text-ink">{selected.name}</h2>
                      <StatusPill status={selected.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {selected.company ? `${selected.company} • ` : ""}
                      {selected.email}
                      {selected.phone ? ` • ${selected.phone}` : ""} • v{selected.version}
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={selected.status === "converted"}
                    onClick={() => convertToProject(selected)}
                  >
                    {selected.status === "converted"
                      ? "Converted"
                      : "Convert to Client & Project"}
                  </Button>
                </div>

                <div className="grid gap-4 text-xs sm:grid-cols-3">
                  <div className="rounded-[8px] bg-ivory p-3">
                    <span className="font-bold text-muted">Budget Band</span>
                    <div className="mt-1 font-semibold text-ink">
                      {selected.budget_band || "Not specified"}
                    </div>
                  </div>
                  <div className="rounded-[8px] bg-ivory p-3">
                    <span className="font-bold text-muted">Timeline</span>
                    <div className="mt-1 font-semibold text-ink">
                      {selected.timeline || "Not specified"}
                    </div>
                  </div>
                  <div className="rounded-[8px] bg-ivory p-3">
                    <span className="font-bold text-muted">Source</span>
                    <div className="mt-1 font-semibold text-ink">{selected.source}</div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                    Project Brief
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">
                    {selected.brief}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-[12px] border border-border-subtle bg-white p-8 text-center text-sm text-muted">
                Select an enquiry to view details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
