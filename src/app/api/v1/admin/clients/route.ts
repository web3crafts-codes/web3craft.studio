import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ permission: "clients.read" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("clients")
    .select(
      "id, name, company, status, consent_notes, created_at, version, client_contacts(name, email, phone, is_primary), projects(id)"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return apiError(500, "CLIENTS_READ_FAILED", "Unable to load clients.");
  }

  return ok(data ?? []);
}
