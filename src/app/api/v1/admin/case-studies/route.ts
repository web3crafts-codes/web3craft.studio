import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

const createCaseStudySchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    slug: slugSchema,
    publicClientLabel: z.string().trim().min(2).max(120).default("Confidential Client"),
    summary: z.string().trim().max(1000).default(""),
  })
  .strict();

const patchCaseStudySchema = z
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
    .from("case_studies")
    .select("id, slug, title, public_client_label, consent_status, status, version, updated_at")
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) return apiError(500, "READ_FAILED", "Unable to load case studies.");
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

  const parsed = createCaseStudySchema.safeParse(body);
  if (!parsed.success) return apiError(422, "VALIDATION_ERROR", "Invalid case study fields.");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("case_studies")
    .insert({
      title: parsed.data.title,
      slug: parsed.data.slug,
      public_client_label: parsed.data.publicClientLabel,
      summary: parsed.data.summary,
      status: "draft",
      consent_status: "pending",
    })
    .select("id, slug, title, public_client_label, consent_status, status, version")
    .single();

  if (error) return apiError(409, "CREATE_FAILED", "Unable to create case study (slug may exist).");
  return ok(data, undefined, 201);
}

export async function PATCH(request: Request) {
  if (!assertSameOrigin(request)) return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return apiError(400, "MISSING_ID", "Missing id query parameter.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = patchCaseStudySchema.safeParse(body);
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
      .from("case_studies")
      .select("consent_status")
      .eq("id", id)
      .single();
    const effectiveConsent = parsed.data.consentStatus ?? current?.consent_status;
    if (effectiveConsent !== "approved") {
      return apiError(422, "CONSENT_REQUIRED", "Client consent must be approved before publishing.");
    }
  }

  const { data, error } = await supabase
    .from("case_studies")
    .update({
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.consentStatus ? { consent_status: parsed.data.consentStatus } : {}),
      ...(parsed.data.status === "published" ? { published_at: new Date().toISOString() } : {}),
      version: parsed.data.version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("version", parsed.data.version)
    .select("id, slug, title, public_client_label, consent_status, status, version")
    .single();

  if (error || !data) return apiError(409, "CONFLICT", "Case study not found or version conflict.");
  revalidateTag("public-content");
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath(`/work/${data.slug}`);
  return ok(data);
}
