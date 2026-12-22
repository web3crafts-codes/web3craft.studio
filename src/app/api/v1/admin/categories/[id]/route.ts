import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const patchCategorySchema = z
  .object({
    status: z.enum(["draft", "review", "published", "archived"]),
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

  const parsed = patchCategorySchema.safeParse(body);
  if (!parsed.success) {
    return apiError(422, "VALIDATION_ERROR", "Invalid category update.");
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

  // Block archiving if non-archived services still depend on this category
  if (parsed.data.status === "archived") {
    const { count } = await supabase
      .from("services")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id)
      .neq("status", "archived");

    if ((count ?? 0) > 0) {
      return apiError(
        409,
        "CATEGORY_IN_USE",
        "Cannot archive category while active services depend on it."
      );
    }
  }

  const { data, error } = await supabase
    .from("service_categories")
    .update({
      status: parsed.data.status,
      version: parsed.data.version + 1,
      updated_at: new Date().toISOString(),
      ...(parsed.data.status === "published"
        ? { published_at: new Date().toISOString() }
        : {}),
    })
    .eq("id", id)
    .eq("version", parsed.data.version)
    .select("id, slug, name, status, version")
    .single();

  if (error || !data) {
    return apiError(409, "CONFLICT", "Category not found or version conflict.");
  }

  revalidateTag("public-content");
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath(`/services/category/${data.slug}`);
  return ok(data);
}
