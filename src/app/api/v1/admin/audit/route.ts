import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ permission: "audit.read" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("audit_logs")
    .select("id, actor_id, action, resource_type, resource_id, redacted_metadata, request_id, occurred_at")
    .order("occurred_at", { ascending: false })
    .limit(50);

  if (error) return apiError(500, "AUDIT_READ_FAILED", "Unable to load audit logs.");
  return ok(data ?? []);
}
