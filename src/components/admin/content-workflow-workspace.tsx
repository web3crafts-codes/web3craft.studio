"use client";

import * as React from "react";
import {
  AdminFilterBar,
  AdminPageHeader,
  AdminToast,
  StatusPill,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import type { AdminContentItem, ContentState } from "@/types/admin";
import { cn } from "@/lib/utils";

const STATES: { key: "all" | ContentState; label: string }[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "review", label: "In Review" },
  { key: "published", label: "Published" },
  { key: "archived", label: "Archived" },
];

export function ContentWorkflowWorkspace({
  title,
  description,
  initialItems,
  extraFieldsNote,
  requiresConsent = false,
}: {
  title: string;
  description: string;
  initialItems: AdminContentItem[];
  extraFieldsNote: string;
  requiresConsent?: boolean;
}) {
  const [items, setItems] = React.useState<AdminContentItem[]>(initialItems);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<"all" | ContentState>("all");
  const [selectedId, setSelectedId] = React.useState(initialItems[0]?.id ?? "");
  const [draftTitle, setDraftTitle] = React.useState(initialItems[0]?.title ?? "");
  const [draftSlug, setDraftSlug] = React.useState(initialItems[0]?.slug ?? "");
  const [dirty, setDirty] = React.useState(false);
  const [confirmArchive, setConfirmArchive] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  const selected = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  function selectItem(item: AdminContentItem) {
    setSelectedId(item.id);
    setDraftTitle(item.title);
    setDraftSlug(item.slug);
    setDirty(false);
    setConfirmArchive(false);
  }

  const filtered = items.filter((item) => {
    const matchState = filter === "all" || item.state === filter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q);
    return matchState && matchQ;
  });

  function saveDraft() {
    if (!selected) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id === selected.id
          ? { ...i, title: draftTitle, slug: draftSlug, version: i.version + 1 }
          : i
      )
    );
    setDirty(false);
    setToast(`Draft saved (version v${selected.version + 1}).`);
  }

  function transitionState(nextState: ContentState) {
    if (!selected) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id === selected.id
          ? { ...i, state: nextState, version: i.version + 1 }
          : i
      )
    );
    setConfirmArchive(false);
    setToast(`Moved "${selected.title}" to ${nextState}.`);
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={title}
        description={description}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              const created: AdminContentItem = {
                id: `new-${Date.now()}`,
                slug: `new-draft-${items.length + 1}`,
                title: `New ${title.slice(0, -1)} Draft`,
                subtitle: "Created in prototype",
                state: "draft",
                updatedAt: "Today",
                author: "Demo Content Manager",
                version: 1,
              };
              setItems((prev) => [created, ...prev]);
              selectItem(created);
              setToast("Created new draft item.");
            }}
          >
            New Draft
          </Button>
        }
      />

      <AdminToast message={toast} onDismiss={() => setToast(null)} />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder={`Search ${title.toLowerCase()}...`}
      >
        <div className="flex flex-wrap gap-1.5">
          {STATES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setFilter(s.key)}
              className={cn(
                "h-8 rounded-[8px] px-2.5 text-xs font-bold cursor-pointer",
                filter === s.key ? "bg-forest text-white" : "bg-ivory text-ink hover:bg-mint"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </AdminFilterBar>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectItem(item)}
              className={cn(
                "w-full rounded-[12px] border bg-white p-4 text-left shadow-card cursor-pointer",
                selected?.id === item.id
                  ? "border-forest ring-1 ring-forest"
                  : "border-border-subtle hover:border-forest/40"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-bold text-ink">{item.title}</div>
                <StatusPill status={item.state} />
              </div>
              <div className="mt-1 text-xs text-muted">
                /{item.slug} • v{item.version}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7">
          {selected && (
            <div className="space-y-5 rounded-[12px] border border-border-subtle bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                <div className="flex items-center gap-2">
                  <StatusPill status={selected.state} />
                  <span className="text-xs font-semibold text-muted">
                    Revision v{selected.version}
                  </span>
                  {dirty && (
                    <span className="rounded bg-[#FDF6E7] px-2 py-0.5 text-[11px] font-bold text-[#7B5208]">
                      Unsaved changes
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={saveDraft}>
                    Save Draft
                  </Button>
                  {selected.state === "draft" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => transitionState("review")}
                    >
                      Submit for Review
                    </Button>
                  )}
                  {(selected.state === "review" || selected.state === "draft") && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => transitionState("published")}
                    >
                      Publish (Perm)
                    </Button>
                  )}
                  {selected.state !== "archived" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmArchive(true)}
                    >
                      Archive
                    </Button>
                  )}
                </div>
              </div>

              {confirmArchive && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  <span>
                    Confirm archive? Removes from public listings and returns 404/410 or approved redirect.
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setConfirmArchive(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => transitionState("archived")}
                    >
                      Confirm Archive
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-ink">Title</label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => {
                      setDraftTitle(e.target.value);
                      setDirty(true);
                    }}
                    className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink">
                    Normalized Slug
                  </label>
                  <input
                    type="text"
                    value={draftSlug}
                    onChange={(e) => {
                      setDraftSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                      setDirty(true);
                    }}
                    className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {requiresConsent && (
                <div className="rounded-[10px] border border-amber/40 bg-[#FDF6E7] p-3 text-xs text-[#6B4606]">
                  <strong>Consent Gate:</strong> Publishing requires verified
                  client consent evidence in Phase 3.
                </div>
              )}

              <div className="rounded-[10px] border border-border-subtle bg-ivory p-4 text-xs text-muted">
                <strong className="text-ink">Structured Schema Fields:</strong>{" "}
                {extraFieldsNote}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
