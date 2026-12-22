"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast, StatusPill } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

const PAGE_SECTIONS = [
  { id: "sec-hero", page: "Home (/)", section: "Hero Banner", enabled: true, state: "published" },
  { id: "sec-tech", page: "Home (/)", section: "Trusted Technologies Strip", enabled: true, state: "published" },
  { id: "sec-services", page: "Home (/)", section: "Services 8-Tile Grid", enabled: true, state: "published" },
  { id: "sec-cta", page: "Global", section: "Bottom Project CTA Band", enabled: true, state: "published" },
  { id: "sec-privacy", page: "Legal (/privacy)", section: "Privacy Policy (Pending Legal Review)", enabled: true, state: "draft" },
  { id: "sec-terms", page: "Legal (/terms)", section: "Terms of Service (Pending Legal Review)", enabled: true, state: "draft" },
];

export default function AdminPagesPage() {
  const [sections, setSections] = React.useState(PAGE_SECTIONS);
  const [toast, setToast] = React.useState<string | null>(null);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Pages & Structured Sections"
        description="Schema-validated homepage, CTA, FAQ, and legal page blocks. Arbitrary HTML and script injection are prohibited."
      />
      <AdminToast message={toast} onDismiss={() => setToast(null)} />

      <div className="divide-y divide-border-subtle rounded-[12px] border border-border-subtle bg-white shadow-card">
        {sections.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <div className="text-sm font-bold text-ink">{s.section}</div>
              <div className="text-xs text-muted">{s.page}</div>
            </div>
            <div className="flex items-center gap-3">
              <StatusPill status={s.state} />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSections((prev) =>
                    prev.map((item) =>
                      item.id === s.id ? { ...item, enabled: !item.enabled } : item
                    )
                  );
                  setToast(`Toggled "${s.section}" visibility (mock).`);
                }}
              >
                {s.enabled ? "Enabled" : "Hidden"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
