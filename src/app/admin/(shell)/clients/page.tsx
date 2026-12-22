"use client";

import * as React from "react";
import {
  AdminFilterBar,
  AdminPageHeader,
  StatusPill,
} from "@/components/admin/admin-ui";

interface LiveClient {
  id: string;
  name: string;
  company: string;
  status: string;
  consent_notes: string;
  version: number;
  client_contacts?: { name: string; email: string; phone: string | null; is_primary: boolean }[];
  projects?: { id: string }[];
}

export default function AdminClientsPage() {
  const [clients, setClients] = React.useState<LiveClient[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState("");

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/v1/admin/clients")
      .then((r) => r.json())
      .then((json: { data?: LiveClient[] }) => {
        if (mounted && Array.isArray(json.data)) {
          setClients(json.data);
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

  const filtered = clients.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q)
    );
  });

  const selected = clients.find((c) => c.id === selectedId) ?? filtered[0] ?? null;
  const primaryContact =
    selected?.client_contacts?.find((c) => c.is_primary) ??
    selected?.client_contacts?.[0];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Clients"
        description="Live restricted CRM records from Supabase. Convert an enquiry in /admin/enquiries to create a client + project atomically."
      />

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search clients..."
      />

      {loading ? (
        <div className="rounded-[12px] border border-border-subtle bg-white p-8 text-center text-sm text-muted">
          Loading clients...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-border-subtle bg-white p-8 text-center text-sm text-muted">
          No clients yet. Convert an enquiry in Enquiries to create your first client.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="overflow-hidden rounded-[12px] border border-border-subtle bg-white shadow-card lg:col-span-7">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-ivory text-xs font-bold uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Client / Company</th>
                  <th className="px-4 py-3">Projects</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((client) => (
                  <tr
                    key={client.id}
                    onClick={() => setSelectedId(client.id)}
                    className="cursor-pointer hover:bg-ivory/70"
                  >
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{client.company || client.name}</div>
                      <div className="text-xs text-muted">{client.name}</div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-ink">
                      {client.projects?.length ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={client.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5">
            {selected && (
              <div className="space-y-4 rounded-[12px] border border-border-subtle bg-white p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-ink">
                    {selected.company || selected.name}
                  </h2>
                  <StatusPill status={selected.status} />
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-muted">Primary Contact: </span>
                    <span className="text-ink">{primaryContact?.name ?? selected.name}</span>
                  </div>
                  {primaryContact?.email && (
                    <div>
                      <span className="font-bold text-muted">Email: </span>
                      <span className="text-ink">{primaryContact.email}</span>
                    </div>
                  )}
                  {primaryContact?.phone && (
                    <div>
                      <span className="font-bold text-muted">Phone: </span>
                      <span className="text-ink">{primaryContact.phone}</span>
                    </div>
                  )}
                </div>
                <div className="rounded-[8px] bg-ivory p-3 text-xs">
                  <div className="font-bold text-ink">Consent Notes</div>
                  <p className="mt-1 text-muted">{selected.consent_notes || "None recorded."}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
