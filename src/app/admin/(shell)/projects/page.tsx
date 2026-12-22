"use client";

import * as React from "react";
import Link from "next/link";
import {
  AdminFilterBar,
  AdminPageHeader,
  StatusPill,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import type { ProjectStatus } from "@/types/admin";
import { cn } from "@/lib/utils";

interface LiveProject {
  id: string;
  title: string;
  brief: string;
  status: ProjectStatus;
  start_date: string | null;
  due_date: string | null;
  version: number;
  clients?: { name: string; company: string } | null;
  project_milestones?: { id: string; title: string; due_date: string | null; status: string }[];
}

const STATUSES: ProjectStatus[] = ["planned", "active", "on_hold", "completed", "cancelled"];

export default function AdminProjectsPage() {
  const [projects, setProjects] = React.useState<LiveProject[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [view, setView] = React.useState<"list" | "board">("list");
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState("");

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/v1/admin/projects")
      .then((r) => r.json())
      .then((json: { data?: LiveProject[] }) => {
        if (mounted && Array.isArray(json.data)) {
          setProjects(json.data);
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

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    const clientLabel = p.clients?.company || p.clients?.name || "";
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      clientLabel.toLowerCase().includes(q)
    );
  });

  const selected = projects.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Projects"
        description="Live private delivery workspace from Supabase. Private projects never directly become public."
        actions={
          <div className="flex rounded-[8px] border border-border-subtle bg-white p-0.5">
            {(["list", "board"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={cn(
                  "h-8 rounded-[6px] px-3 text-xs font-bold capitalize cursor-pointer",
                  view === mode ? "bg-forest text-white" : "text-ink"
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        }
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search projects..."
      />

      {loading ? (
        <div className="rounded-[12px] border border-border-subtle bg-white p-8 text-center text-sm text-muted">
          Loading projects...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-border-subtle bg-white p-8 text-center text-sm text-muted">
          No projects yet. Convert an enquiry in Enquiries to create a project.
        </div>
      ) : view === "board" ? (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {STATUSES.map((status) => (
            <div key={status} className="rounded-[12px] border border-border-subtle bg-white p-3 shadow-card">
              <div className="mb-3 flex items-center justify-between">
                <StatusPill status={status} />
                <span className="text-xs font-bold text-muted">
                  {filtered.filter((p) => p.status === status).length}
                </span>
              </div>
              <div className="space-y-2.5">
                {filtered
                  .filter((p) => p.status === status)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(p.id);
                        setView("list");
                      }}
                      className="w-full rounded-[8px] border border-border-subtle bg-ivory p-3 text-left text-xs hover:border-forest cursor-pointer"
                    >
                      <div className="font-bold text-ink">{p.title}</div>
                      <div className="mt-1 text-muted">
                        {p.clients?.company || p.clients?.name || "Client"}
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={cn(
                  "w-full rounded-[12px] border bg-white p-4 text-left shadow-card cursor-pointer",
                  selected?.id === p.id
                    ? "border-forest ring-1 ring-forest"
                    : "border-border-subtle hover:border-forest/40"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-bold text-ink">{p.title}</div>
                  <StatusPill status={p.status} />
                </div>
                <div className="mt-1 text-xs text-muted">
                  {p.clients?.company || p.clients?.name || "Client"}
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {selected && (
              <div className="space-y-5 rounded-[12px] border border-border-subtle bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-ink">{selected.title}</h2>
                    <p className="text-xs text-muted">
                      Client: {selected.clients?.company || selected.clients?.name || "Client"} • v{selected.version}
                    </p>
                  </div>
                  <Link href="/admin/case-studies">
                    <Button variant="secondary" size="sm">
                      Curate Separate Case Study
                    </Button>
                  </Link>
                </div>

                <p className="text-sm text-muted">{selected.brief}</p>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                    Milestones ({selected.project_milestones?.length ?? 0})
                  </h3>
                  {!selected.project_milestones || selected.project_milestones.length === 0 ? (
                    <p className="mt-2 text-xs text-muted">No milestones added yet.</p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {selected.project_milestones.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between rounded-[8px] bg-ivory px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-ink">{m.title}</span>
                          <StatusPill status={m.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
