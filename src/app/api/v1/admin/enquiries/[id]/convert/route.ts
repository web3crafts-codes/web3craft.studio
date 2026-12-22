import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { convertEnquirySchema } from "@/lib/validation/schemas";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid request origin.");
  }

  const auth = await requireActiveStaff({ permission: "enquiries.convert" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Malformed JSON body.");
  }

  const parsed = convertEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      422,
      "VALIDATION_ERROR",
      "Validation failed.",
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("convert_enquiry_to_project", {
    p_enquiry_id: id,
    p_project_title: parsed.data.projectTitle,
    p_expected_version: parsed.data.expectedVersion,
  });

  if (error) {
    if (error.message.includes("CONFLICT_VERSION")) {
      return apiError(409, "CONFLICT", "Record was modified by another user.");
    }
    if (error.message.includes("ALREADY_CONVERTED")) {
      return apiError(409, "ALREADY_CONVERTED", "Enquiry was already converted.");
    }
    if (error.message.includes("NOT_FOUND")) {
      return apiError(404, "NOT_FOUND", "Enquiry not found.");
    }
    return apiError(500, "CONVERT_FAILED", "Unable to convert enquiry.");
  }

  return ok(data, undefined, 201);
}
