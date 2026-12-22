import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

const createTeamSchema = z
  .object({
    publicName: z.string().trim().min(2).max(100),
    slug: slugSchema,
    title: z.string().trim().min(2).max(100),
    bio: z.string().trim().max(1000).default(""),
  })
  .strict();

const patchTeamSchema = z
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
    .from("team_members")
    .select("id, slug, public_name, title, status, sort_order, version")
    .order("sort_order", { ascending: true });

  if (error) return apiError(500, "READ_FAILED", "Unable to load team profiles.");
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

  const parsed = createTeamSchema.safeParse(body);
  if (!parsed.success) return apiError(422, "VALIDATION_ERROR", "Invalid team profile fields.");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("team_members")
    .insert({
      public_name: parsed.data.publicName,
      slug: parsed.data.slug,
      title: parsed.data.title,
      bio: parsed.data.bio,
      status: "draft",
    })
    .select("id, slug, public_name, title, status, version")
    .single();

  if (error) return apiError(409, "CREATE_FAILED", "Unable to create team profile.");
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

  const parsed = patchTeamSchema.safeParse(body);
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
    .from("team_members")
    .update({
      status: parsed.data.status,
      ...(parsed.data.status === "published" ? { published_at: new Date().toISOString() } : {}),
      version: parsed.data.version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("version", parsed.data.version)
    .select("id, slug, public_name, title, status, version")
    .single();

  if (error || !data) return apiError(409, "CONFLICT", "Team profile not found or version conflict.");
  revalidateTag("public-content");
  revalidatePath("/");
  revalidatePath("/team");
  revalidatePath(`/team/${data.slug}`);
  return ok(data);
}
