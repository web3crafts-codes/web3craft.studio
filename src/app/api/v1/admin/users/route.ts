import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const patchUserSchema = z
  .object({
    userId: z.string().uuid(),
    status: z.enum(["active", "suspended"]).optional(),
    roleKey: z.enum(["master_admin", "operations", "content_manager", "seo_manager"]).optional(),
    version: z.number().int().min(1),
  })
  .strict();

export async function GET() {
  const auth = await requireActiveStaff({ permission: "users.manage" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, status, last_seen_at, version, user_roles(role:roles(key, label))")
    .order("created_at", { ascending: true });

  if (error) return apiError(500, "USERS_READ_FAILED", "Unable to load staff users.");
  return ok(data ?? []);
}

export async function PATCH(request: Request) {
  if (!assertSameOrigin(request)) return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  const auth = await requireActiveStaff({ permission: "users.manage" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) return apiError(422, "VALIDATION_ERROR", "Invalid user update.");

  const supabase = await createSupabaseServerClient();

  // Protect last active master_admin from suspension or demotion
  const { data: masterAdmins } = await supabase
    .from("user_roles")
    .select("user_id, role:roles!inner(key), profile:profiles!inner(status)")
    .eq("role.key", "master_admin")
    .eq("profile.status", "active");

  const activeMasterIds = (masterAdmins ?? []).map((m) => m.user_id);
  const isLastMaster =
    activeMasterIds.length <= 1 && activeMasterIds.includes(parsed.data.userId);

  if (isLastMaster && (parsed.data.status === "suspended" || (parsed.data.roleKey && parsed.data.roleKey !== "master_admin"))) {
    return apiError(409, "LAST_MASTER_ADMIN", "Cannot suspend or demote the last active Master Admin.");
  }

  if (parsed.data.roleKey) {
    const { data: targetRole } = await supabase
      .from("roles")
      .select("id")
      .eq("key", parsed.data.roleKey)
      .single();

    if (!targetRole) return apiError(404, "ROLE_NOT_FOUND", "Role not found.");

    await supabase.from("user_roles").delete().eq("user_id", parsed.data.userId);
    await supabase.from("user_roles").insert({
      user_id: parsed.data.userId,
      role_id: targetRole.id,
    });
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      version: parsed.data.version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.userId)
    .eq("version", parsed.data.version)
    .select("id, display_name, status, version")
    .single();

  if (error || !data) return apiError(409, "CONFLICT", "User not found or version conflict.");
  return ok(data);
}
