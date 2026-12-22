"use client";

import * as React from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";

interface RoleRow {
  id: string;
  key: string;
  label: string;
  protected: boolean;
}
interface PermRow {
  id: string;
  key: string;
}
interface RolePermRow {
  role_id: string;
  permission_id: string;
}

export default function AdminRolesPage() {
  const [roles, setRoles] = React.useState<RoleRow[]>([]);
  const [perms, setPerms] = React.useState<PermRow[]>([]);
  const [links, setLinks] = React.useState<RolePermRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/v1/admin/roles")
      .then((r) => r.json())
      .then((json: { data?: { roles: RoleRow[]; permissions: PermRow[]; rolePermissions: RolePermRow[] } }) => {
        if (json.data) {
          setRoles(json.data.roles);
          setPerms(json.data.permissions);
          setLinks(json.data.rolePermissions);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Roles & Permission Matrix"
        description="Live RBAC permission matrix read directly from Supabase."
      />

      <div className="overflow-x-auto rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading roles & permissions...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-subtle bg-ivory font-bold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Permission</th>
                {roles.map((r) => (
                  <th key={r.id} className="px-4 py-3 text-center">
                    {r.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {perms.map((perm) => (
                <tr key={perm.id} className="hover:bg-ivory/50">
                  <td className="px-4 py-2.5 font-mono font-semibold text-ink">{perm.key}</td>
                  {roles.map((role) => {
                    const has = links.some(
                      (l) => l.role_id === role.id && l.permission_id === perm.id
                    );
                    return (
                      <td key={role.id} className="px-4 py-2.5 text-center">
                        <span className={has ? "font-bold text-forest" : "text-muted/40"}>
                          {has ? "✓" : "—"}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
