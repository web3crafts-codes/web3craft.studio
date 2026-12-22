import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const createRedirectSchema = z
  .object({
    sourcePath: z
      .string()
      .trim()
      .regex(/^\/[a-zA-Z0-9/_-]*$/, "Must be a relative internal path starting with '/'."),
    destinationPath: z
      .string()
      .trim()
      .regex(/^\/[a-zA-Z0-9/_-]*$/, "Open redirects blocked: must start with '/'."),
    statusCode: z.union([z.literal(301), z.literal(308)]).default(301),
  })
  .strict();

export async function GET() {
  const auth = await requireActiveStaff({ permission: "seo.manage" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("redirects")
    .select("id, source_path, destination_path, status_code, enabled, created_at")
    .order("created_at", { ascending: false });

  if (error) return apiError(500, "READ_FAILED", "Unable to load redirects.");
  return ok(data ?? []);
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  const auth = await requireActiveStaff({ permission: "seo.manage" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = createRedirectSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(422, "VALIDATION_ERROR", "Invalid redirect path (open redirects blocked).");
  }
  if (parsed.data.sourcePath === parsed.data.destinationPath) {
    return apiError(422, "REDIRECT_LOOP", "Source and destination cannot be identical.");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("redirects")
    .insert({
      source_path: parsed.data.sourcePath,
      destination_path: parsed.data.destinationPath,
      status_code: parsed.data.statusCode,
      enabled: true,
    })
    .select("id, source_path, destination_path, status_code, enabled")
    .single();

  if (error) return apiError(409, "CREATE_FAILED", "Unable to create redirect.");
  return ok(data, undefined, 201);
}
