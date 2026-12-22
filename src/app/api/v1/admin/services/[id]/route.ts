import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugSchema } from "@/lib/validation/schemas";

const patchServiceSchema = z
  .object({
    title: z.string().trim().min(2).max(120).optional(),
    slug: slugSchema.optional(),
    summary: z.string().trim().max(500).optional(),
    status: z.enum(["draft", "review", "published", "archived"]).optional(),
    version: z.number().int().min(1),
  })
  .strict();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid request origin.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = patchServiceSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(422, "VALIDATION_ERROR", "Invalid service update.");
  }

  const requiredPerm =
    parsed.data.status === "published"
      ? "content.publish"
      : parsed.data.status === "archived"
      ? "content.archive"
      : "content.update";

  const auth = await requireActiveStaff({ permission: requiredPerm });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("services")
    .update({
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.slug !== undefined ? { slug: parsed.data.slug } : {}),
      ...(parsed.data.summary !== undefined ? { summary: parsed.data.summary } : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.status === "published"
        ? { published_at: new Date().toISOString() }
        : {}),
      version: parsed.data.version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("version", parsed.data.version)
    .select("id, slug, title, summary, status, version")
    .single();

  if (error || !data) {
    return apiError(409, "CONFLICT", "Service not found or version conflict.");
  }

  revalidateTag("public-content");
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath(`/services/${data.slug}`);
  return ok(data);
}
