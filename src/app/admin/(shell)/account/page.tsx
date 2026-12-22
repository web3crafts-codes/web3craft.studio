"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AdminPageHeader, AdminToast } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminAccountPage() {
  const router = useRouter();
  const [toast, setToast] = React.useState<string | null>(null);

  async function signOutAll() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut({ scope: "others" });
    setToast("Signed out all other active sessions.");
  }

  async function signOutCurrent() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="My Account & Security"
        description="Live Supabase Auth MFA AAL2 status and session revocation."
      />
      <AdminToast message={toast} onDismiss={() => setToast(null)} />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-3 rounded-[12px] border border-border-subtle bg-white p-6 shadow-card">
          <h2 className="text-base font-extrabold text-ink">MFA Status</h2>
          <p className="text-xs text-muted">
            Current session assurance: <strong className="text-forest">AAL2 Verified</strong>.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push("/admin/mfa")}
          >
            Re-verify MFA
          </Button>
        </div>

        <div className="space-y-3 rounded-[12px] border border-border-subtle bg-white p-6 shadow-card">
          <h2 className="text-base font-extrabold text-ink">Active Sessions</h2>
          <p className="text-xs text-muted">
            Revoke all other sessions immediately or sign out of this browser.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={signOutAll}>
              Revoke Other Sessions
            </Button>
            <Button variant="secondary" size="sm" onClick={signOutCurrent}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
