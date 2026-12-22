import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireActiveStaff } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isSupabaseConfigured()) {
    const auth = await requireActiveStaff({ requireAal2: true });
    if (!auth.ok) {
      if (auth.code === "MFA_REQUIRED") {
        redirect("/admin/mfa");
      }
      redirect("/admin/login");
    }
  }

  return <AdminShell>{children}</AdminShell>;
}
