"use client";

import * as React from "react";
import { AdminFilterBar, AdminPageHeader } from "@/components/admin/admin-ui";

interface LiveAuditRow {
  id: string;
  actor_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string;
  request_id: string;
  occurred_at: string;
}

export default function AdminAuditPage() {
  const [logs, setLogs] = React.useState<LiveAuditRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    fetch("/api/v1/admin/audit")
      .then((r) => r.json())
      .then((json: { data?: LiveAuditRow[] }) => {
        if (Array.isArray(json.data)) setLogs(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter((log) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      log.action.toLowerCase().includes(q) ||
      log.resource_type.toLowerCase().includes(q) ||
      log.resource_id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Audit Log"
        description="Live append-only security and governance log from Supabase."
      />
      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Filter by action or resource..."
      />

      <div className="overflow-x-auto rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading audit logs...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No audit events recorded yet. Convert an enquiry or run a privileged action to generate an audit entry.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-subtle bg-ivory font-bold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Request ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 text-muted">
                    {new Date(log.occurred_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-forest">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-ink">
                    {log.resource_type} ({log.resource_id})
                  </td>
                  <td className="px-4 py-3 font-mono text-muted">{log.request_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
