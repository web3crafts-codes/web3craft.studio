import { revalidatePath } from "next/cache";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminServiceCreateSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireActiveStaff({ permission: "content.update" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("services")
    .select("id, category_id, slug, title, summary, status, sort_order, version")
    .order("sort_order", { ascending: true });

  if (error) {
    return apiError(500, "SERVICES_READ_FAILED", "Unable to load services.");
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

  const parsed = adminServiceCreateSchema.safeParse(body);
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
    .from("services")
    .insert({
      category_id: parsed.data.categoryId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      body: parsed.data.body,
      status: "draft",
    })
    .select("id, slug, title, status, version")
    .single();

  if (error) {
    return apiError(409, "CREATE_FAILED", "Unable to create service.");
  }

  revalidatePath("/services");
  return ok(data, undefined, 201);
}
