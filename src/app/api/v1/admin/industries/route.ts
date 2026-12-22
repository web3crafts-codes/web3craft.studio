import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

const createIndustrySchema = z
  .object({
    title: z.string().trim().min(2).max(120),
    slug: slugSchema,
    summary: z.string().trim().max(500).default(""),
  })
  .strict();

const patchIndustrySchema = z
  .object({
    status: z.enum(["draft", "review", "published", "archived"]),
    version: z.number().int().min(1),
  })
  .strict();

export async function GET() {
  const auth = await requireActiveStaff({ permission: "content.update" });
  if (!auth.ok) return apiError(auth.status, auth.code, auth.message);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("industries")
    .select("id, slug, title, summary, status, version, updated_at")
    .order("title", { ascending: true });

  if (error) return apiError(500, "READ_FAILED", "Unable to load industries.");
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

  const parsed = createIndustrySchema.safeParse(body);
  if (!parsed.success) return apiError(422, "VALIDATION_ERROR", "Invalid industry fields.");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("industries")
    .insert({
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      status: "draft",
    })
    .select("id, slug, title, status, version")
    .single();

  if (error) return apiError(409, "CREATE_FAILED", "Unable to create industry.");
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

  const parsed = patchIndustrySchema.safeParse(body);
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
  const { data, error } = await supabase
    .from("industries")
    .update({
      status: parsed.data.status,
      ...(parsed.data.status === "published" ? { published_at: new Date().toISOString() } : {}),
      version: parsed.data.version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("version", parsed.data.version)
    .select("id, slug, title, status, version")
    .single();

  if (error || !data) return apiError(409, "CONFLICT", "Industry not found or version conflict.");
  revalidateTag("public-content");
  revalidatePath("/");
  revalidatePath("/industries");
  revalidatePath(`/industries/${data.slug}`);
  return ok(data);
}
