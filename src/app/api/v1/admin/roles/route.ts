import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ requireAal2: true });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const [{ data: roles }, { data: perms }, { data: rolePerms }] = await Promise.all([
    supabase.from("roles").select("id, key, label, description, protected").order("key"),
    supabase.from("permissions").select("id, key, description").order("key"),
    supabase.from("role_permissions").select("role_id, permission_id"),
  ]);

  return ok({
    roles: roles ?? [],
    permissions: perms ?? [],
    rolePermissions: rolePerms ?? [],
  });
}
