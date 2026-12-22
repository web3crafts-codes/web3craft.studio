import { revalidatePath } from "next/cache";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminCategoryCreateSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ permission: "content.update" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("service_categories")
    .select("id, slug, name, description, status, sort_order, version")
    .order("sort_order", { ascending: true });

  if (error) {
    return apiError(500, "CATEGORIES_READ_FAILED", "Unable to load categories.");
  }
  return ok(data ?? []);
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid request origin.");
  }

  const auth = await requireActiveStaff({ permission: "content.create" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = adminCategoryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      422,
      "VALIDATION_ERROR",
      "Validation failed.",
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("service_categories")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      sort_order: parsed.data.sortOrder,
      status: "draft",
    })
    .select("id, slug, name, status, version")
    .single();

  if (error) {
    return apiError(409, "CREATE_FAILED", "Unable to create category (slug may already exist).");
  }

  revalidatePath("/services");
  return ok(data, undefined, 201);
}
