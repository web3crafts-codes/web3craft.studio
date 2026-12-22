import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabasePrivilegedClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const inviteSchema = z
  .object({
    email: z.string().trim().email().max(254),
    displayName: z.string().trim().min(2).max(100),
    roleKey: z.enum(["master_admin", "operations", "content_manager", "seo_manager"]),
  })
  .strict();

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  }

  const auth = await requireActiveStaff({ permission: "users.manage" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(422, "VALIDATION_ERROR", "Provide a valid email, name, and role.");
  }

  const supabase = await createSupabaseServerClient();
  const { data: role } = await supabase
    .from("roles")
    .select("id, key, label")
    .eq("key", parsed.data.roleKey)
    .single();

  if (!role) {
    return apiError(404, "ROLE_NOT_FOUND", "Selected role does not exist.");
  }

  // Isolated privileged client for Supabase Auth staff invitation only
  const adminClient = createSupabasePrivilegedClient();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;

  const { data: invited, error: inviteErr } =
    await adminClient.auth.admin.inviteUserByEmail(parsed.data.email, {
      redirectTo: `${siteUrl}/admin/accept-invite`,
    });

  if (inviteErr || !invited.user) {
    return apiError(
      409,
      "INVITE_FAILED",
      inviteErr?.message ?? "Unable to invite user (email may already exist)."
    );
  }

  await adminClient.from("profiles").upsert({
    id: invited.user.id,
    display_name: parsed.data.displayName,
    status: "active",
  });

  await adminClient.from("user_roles").upsert(
    {
      user_id: invited.user.id,
      role_id: role.id,
    },
    { onConflict: "user_id,role_id" }
  );

  await adminClient.from("audit_logs").insert({
    actor_id: auth.staff.userId,
    action: "users.invited",
    resource_type: "profile",
    resource_id: invited.user.id,
    redacted_metadata: { roleKey: role.key },
    request_id: crypto.randomUUID(),
  });

  return ok(
    {
      id: invited.user.id,
      display_name: parsed.data.displayName,
      role: role.label,
    },
    undefined,
    201
  );
}
