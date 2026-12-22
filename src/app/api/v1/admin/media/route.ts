import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ permission: "content.update" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("media_assets")
    .select("id, bucket, object_key, mime, bytes, alt, visibility, scan_status, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return apiError(500, "READ_FAILED", "Unable to load media assets.");
  return ok(data ?? []);
}

export async function DELETE(request: Request) {
  if (!assertSameOrigin(request)) return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  const auth = await requireActiveStaff({ permission: "content.archive" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return apiError(400, "MISSING_ID", "Missing id query parameter.");

  const supabase = await createSupabaseServerClient();
  const [{ count: csCount }, { count: insCount }, { count: tmCount }] = await Promise.all([
    supabase.from("case_studies").select("id", { count: "exact", head: true }).eq("cover_id", id),
    supabase.from("insights").select("id", { count: "exact", head: true }).eq("cover_id", id),
    supabase.from("team_members").select("id", { count: "exact", head: true }).eq("photo_id", id),
  ]);

  if ((csCount ?? 0) + (insCount ?? 0) + (tmCount ?? 0) > 0) {
    return apiError(409, "MEDIA_IN_USE", "Cannot delete media asset currently referenced by content.");
  }

  const { error } = await supabase.from("media_assets").delete().eq("id", id);
  if (error) return apiError(500, "DELETE_FAILED", "Unable to delete media asset.");
  return ok({ deleted: true, id });
}
