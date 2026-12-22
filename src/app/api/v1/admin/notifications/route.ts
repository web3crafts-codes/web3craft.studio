import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ requireAal2: true });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, type, title, resource_ref, read_at, created_at")
    .eq("recipient_id", auth.staff.userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return apiError(500, "NOTIFICATIONS_READ_FAILED", "Unable to load notifications.");
  }

  return ok(data ?? []);
}
