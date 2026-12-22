import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid request origin.");
  }

  const auth = await requireActiveStaff({ requireAal2: true });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("recipient_id", auth.staff.userId)
    .select("id, read_at")
    .single();

  if (error || !data) {
    return apiError(404, "NOT_FOUND", "Notification not found.");
  }

  return ok(data);
}
