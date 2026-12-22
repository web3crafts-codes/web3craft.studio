import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export interface StaffContext {
  userId: string;
  email: string;
  displayName: string;
  aal: "aal1" | "aal2";
  permissions: string[];
}

export type StaffAuthResult =
  | { ok: true; staff: StaffContext }
  | { ok: false; status: 401 | 403 | 503; code: string; message: string };

/**
 * Verifies:
 * 1. Cryptographically verified JWT via local JWKS (`getClaims()`) — zero auth/v1/user round-trip
 * 2. MFA Assurance Level 2 (`aal === 'aal2'`) from verified JWT claims
 * 3. Active staff profile (`profiles.status === 'active'`) + permission RPC in parallel
 */
export async function requireActiveStaff(options?: {
  permission?: string;
  requireAal2?: boolean;
}): Promise<StaffAuthResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      code: "SUPABASE_NOT_CONFIGURED",
      message: "Supabase environment variables are not configured.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const claims = claimsData?.claims as
    | { sub?: string; email?: string; aal?: string }
    | undefined;

  if (claimsError || !claims?.sub) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Authentication required.",
    };
  }

  const currentAal = claims.aal === "aal2" ? "aal2" : "aal1";
  if ((options?.requireAal2 ?? true) && currentAal !== "aal2") {
    return {
      ok: false,
      status: 403,
      code: "MFA_REQUIRED",
      message: "MFA AAL2 verification is required for admin operations.",
    };
  }

  // Check active staff profile and permission RPC in parallel
  const [{ data: profile }, permResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, display_name, status")
      .eq("id", claims.sub)
      .single(),
    options?.permission
      ? supabase.rpc("app_has_permission", { perm_key: options.permission })
      : Promise.resolve({ data: true }),
  ]);

  if (!profile || profile.status !== "active") {
    return {
      ok: false,
      status: 403,
      code: "STAFF_INACTIVE",
      message: "Active staff profile required.",
    };
  }

  if (options?.permission && !permResult.data) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "Insufficient permissions.",
    };
  }

  return {
    ok: true,
    staff: {
      userId: claims.sub,
      email: claims.email ?? "",
      displayName: profile.display_name,
      aal: currentAal,
      permissions: options?.permission ? [options.permission] : [],
    },
  };
}
