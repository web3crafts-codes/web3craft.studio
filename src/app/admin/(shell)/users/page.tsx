"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast, StatusPill } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveUser {
  id: string;
  display_name: string;
  status: "active" | "suspended" | "invited";
  last_seen_at: string | null;
  version: number;
  user_roles?: { role: { key: string; label: string } | null }[];
}

const ROLE_OPTIONS = [
  { key: "master_admin", label: "Master Admin" },
  { key: "operations", label: "Operations" },
  { key: "content_manager", label: "Content Manager" },
  { key: "seo_manager", label: "SEO Manager" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = React.useState<LiveUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteName, setInviteName] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState("operations");
  const [inviting, setInviting] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");

  async function loadUsers() {
    const res = await fetch("/api/v1/admin/users");
    const json = (await res.json()) as { data?: LiveUser[] };
    if (Array.isArray(json.data)) setUsers(json.data);
    setLoading(false);
  }

  React.useEffect(() => {
    loadUsers();
  }, []);

  async function inviteStaff(e: React.FormEvent) {
    e.preventDefault();
    setInviting(true);
    try {
      const res = await fetch("/api/v1/admin/users/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail,
          displayName: inviteName,
          roleKey: inviteRole,
        }),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setVariant("warning");
        setToast(json.error?.message ?? "Unable to invite user.");
        return;
      }
      setInviteEmail("");
      setInviteName("");
      setVariant("success");
      setToast("Invitation sent! Staff member will set password and enroll MFA on first login.");
      await loadUsers();
    } finally {
      setInviting(false);
    }
  }

  async function updateUser(
    u: LiveUser,
    payload: { status?: "active" | "suspended"; roleKey?: string }
  ) {
    const res = await fetch("/api/v1/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, ...payload, version: u.version }),
    });
    const json = (await res.json()) as { data?: LiveUser; error?: { message?: string } };
    if (!res.ok || !json.data) {
      setVariant("warning");
      setToast(json.error?.message ?? "Unable to update staff user.");
      return;
    }
    setVariant("success");
    setToast(`Updated "${u.display_name}".`);
    await loadUsers();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Staff Users & Roles"
        description="Invite team members, assign roles (Master Admin, Operations, Content Manager, SEO Manager), and suspend/reactivate access."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={inviteStaff}
        className="grid gap-2.5 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={inviteName}
          onChange={(e) => setInviteName(e.target.value)}
          placeholder="Full name (e.g. Ops Lead)"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <input
          type="email"
          required
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="staff@web3craft.studio"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value)}
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs font-semibold"
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
        <Button type="submit" variant="primary" size="sm" disabled={inviting}>
          {inviting ? "Inviting..." : "Invite Staff Member"}
        </Button>
      </form>

      <div className="overflow-x-auto rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading staff users...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-ivory text-xs font-bold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {users.map((u) => {
                const currentRoleKey = u.user_roles?.[0]?.role?.key ?? "operations";
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{u.display_name}</div>
                      <div className="font-mono text-[11px] text-muted">{u.id}</div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={currentRoleKey}
                        onChange={(e) => updateUser(u, { roleKey: e.target.value })}
                        aria-label={`Role for ${u.display_name}`}
                        className="h-8 rounded-[8px] border border-border-subtle bg-ivory px-2.5 text-xs font-semibold"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r.key} value={r.key}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={u.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          updateUser(u, {
                            status: u.status === "suspended" ? "active" : "suspended",
                          })
                        }
                      >
                        {u.status === "suspended" ? "Reactivate" : "Suspend"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
