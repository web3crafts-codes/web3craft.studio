import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const createTestimonialSchema = z
  .object({
    quote: z.string().trim().min(10).max(1000),
    publicAttribution: z.string().trim().min(2).max(120),
  })
  .strict();

const patchTestimonialSchema = z
  .object({
    status: z.enum(["draft", "review", "published", "archived"]).optional(),
    consentStatus: z.enum(["pending", "approved", "revoked"]).optional(),
    version: z.number().int().min(1),
  })
  .strict();

export async function GET() {
  const auth = await requireActiveStaff({ permission: "content.update" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, quote, public_attribution, consent_status, status, version, updated_at")
    .order("updated_at", { ascending: false });

  if (error) return apiError(500, "READ_FAILED", "Unable to load testimonials.");
  return ok(data ?? []);
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  const auth = await requireActiveStaff({ permission: "content.create" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = createTestimonialSchema.safeParse(body);
  if (!parsed.success) return apiError(422, "VALIDATION_ERROR", "Invalid testimonial fields.");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("testimonials")
    .insert({
      quote: parsed.data.quote,
      public_attribution: parsed.data.publicAttribution,
      consent_status: "pending",
      status: "draft",
    })
    .select("id, quote, public_attribution, consent_status, status, version")
    .single();

  if (error) return apiError(500, "CREATE_FAILED", "Unable to create testimonial.");
  return ok(data, undefined, 201);
}

export async function PATCH(request: Request) {
  if (!assertSameOrigin(request)) return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return apiError(400, "MISSING_ID", "Missing id query parameter.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = patchTestimonialSchema.safeParse(body);
  if (!parsed.success) return apiError(422, "VALIDATION_ERROR", "Invalid update.");

  const perm =
    parsed.data.status === "published"
      ? "content.publish"
      : parsed.data.status === "archived"
      ? "content.archive"
      : "content.update";
  const auth = await requireActiveStaff({ permission: perm });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  if (parsed.data.status === "published") {
    const { data: current } = await supabase
      .from("testimonials")
      .select("consent_status")
      .eq("id", id)
      .single();
    if ((parsed.data.consentStatus ?? current?.consent_status) !== "approved") {
      return apiError(422, "CONSENT_REQUIRED", "Verified consent is required before publishing.");
    }
  }

  const { data, error } = await supabase
    .from("testimonials")
    .update({
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.consentStatus ? { consent_status: parsed.data.consentStatus } : {}),
      ...(parsed.data.status === "published" ? { published_at: new Date().toISOString() } : {}),
      version: parsed.data.version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("version", parsed.data.version)
    .select("id, quote, public_attribution, consent_status, status, version")
    .single();

  if (error || !data) return apiError(409, "CONFLICT", "Testimonial not found or version conflict.");
  revalidatePath("/");
  return ok(data);
}
