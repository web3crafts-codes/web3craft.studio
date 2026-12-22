import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ permission: "enquiries.read" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("enquiries")
    .select("id, name, email, company, phone, brief, source, status, budget_band, timeline, created_at, version")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return apiError(500, "ENQUIRIES_READ_FAILED", "Unable to load enquiries.");
  }

  return ok(data ?? [], { total: data?.length ?? 0 });
}
