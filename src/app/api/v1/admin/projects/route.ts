import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ permission: "projects.read" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, client_id, enquiry_id, title, brief, status, start_date, due_date, version, clients(name, company), project_milestones(id, title, due_date, status, version)"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return apiError(500, "PROJECTS_READ_FAILED", "Unable to load projects.");
  }

  return ok(data ?? []);
}
