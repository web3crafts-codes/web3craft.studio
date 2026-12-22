import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (val === "") return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or empty." }
  );

const settingsSchema = z
  .object({
    agencyName: z.string().trim().min(2).max(100),
    publicContactEmail: z.string().trim().max(254).optional().default(""),
    socialLinks: z
      .object({
        linkedin: optionalHttpUrlSchema.optional().default(""),
        instagram: optionalHttpUrlSchema.optional().default(""),
        youtube: optionalHttpUrlSchema.optional().default(""),
        x: optionalHttpUrlSchema.optional().default(""),
      })
      .strict()
      .optional()
      .default({
        linkedin: "",
        instagram: "",
        youtube: "",
        x: "",
      }),
  })
  .strict();

export async function GET() {
  const auth = await requireActiveStaff({ permission: "settings.manage" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("key, validated_value, visibility, updated_at");

  if (error) return apiError(500, "READ_FAILED", "Unable to load settings.");
  return ok(data ?? []);
}

export async function PATCH(request: Request) {
  if (!assertSameOrigin(request)) return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  const auth = await requireActiveStaff({ permission: "settings.manage" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      422,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid settings payload."
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("site_settings").upsert(
    {
      key: "agency_profile",
      validated_value: parsed.data,
      visibility: "public",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" }
  );

  if (error) return apiError(500, "SAVE_FAILED", "Unable to save settings.");

  revalidateTag("public-settings");
  revalidatePath("/", "layout");

  return ok(parsed.data);
}
