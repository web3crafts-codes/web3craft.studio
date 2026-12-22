import Link from "next/link";
import { ArrowUpRight, FolderKanban, Inbox, Layers, ShieldAlert } from "lucide-react";
import { AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();

  const [
    { count: openEnquiries },
    { count: activeProjects },
    { data: queueServices },
    { data: recentAudit },
  ] = await Promise.all([
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .in("status", ["new", "reviewing", "qualified"]),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("services")
      .select("id, title, slug, status, updated_at")
      .in("status", ["draft", "review"])
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("audit_logs")
      .select("id, action, resource_type, occurred_at")
      .order("occurred_at", { ascending: false })
      .limit(5),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        description="Live permission-scoped operational overview from Supabase."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Open Enquiries",
            value: openEnquiries ?? 0,
            note: "New / reviewing / qualified",
            href: "/admin/enquiries",
            icon: Inbox,
          },
          {
            label: "Active Projects",
            value: activeProjects ?? 0,
            note: "Internal delivery",
            href: "/admin/projects",
            icon: FolderKanban,
          },
          {
            label: "Publishing Queue",
            value: queueServices?.length ?? 0,
            note: "Drafts & in review",
            href: "/admin/services",
            icon: Layers,
          },
          {
            label: "Recent Audit Events",
            value: recentAudit?.length ?? 0,
            note: "Append-only log",
            href: "/admin/audit",
            icon: ShieldAlert,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-[12px] border border-border-subtle bg-white p-5 shadow-card transition-colors hover:border-forest/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-forest" />
              </div>
              <div className="mt-3 text-3xl font-extrabold text-ink">
                {card.value}
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-muted">
                <span>{card.note}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-forest opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-[12px] border border-border-subtle bg-white p-5 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">Publishing Queue (Services)</h2>
            <Link href="/admin/services" className="text-xs font-bold text-forest hover:underline">
              Manage services
            </Link>
          </div>
          {!queueServices || queueServices.length === 0 ? (
            <p className="mt-4 text-xs text-muted">
              No draft or review services queued yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border-subtle">
              {queueServices.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-ink">{item.title}</div>
                    <div className="text-xs text-muted">/{item.slug}</div>
                  </div>
                  <StatusPill status={item.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[12px] border border-border-subtle bg-white p-5 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">Recent Audit Activity</h2>
            <Link href="/admin/audit" className="text-xs font-bold text-forest hover:underline">
              Audit log
            </Link>
          </div>
          {!recentAudit || recentAudit.length === 0 ? (
            <p className="mt-4 text-xs text-muted">
              No audit events recorded yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {recentAudit.map((log) => (
                <div key={log.id} className="rounded-[8px] bg-ivory p-3">
                  <div className="flex items-center justify-between text-xs font-bold text-ink">
                    <span>{log.action}</span>
                    <span className="text-[11px] font-medium text-muted">
                      {new Date(log.occurred_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{log.resource_type}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
