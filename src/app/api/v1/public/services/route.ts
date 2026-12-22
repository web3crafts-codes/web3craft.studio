import { ok, apiError } from "@/lib/security/http";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SERVICES } from "@/lib/mock/public-data";

export async function GET() {
  if (!isSupabaseConfigured()) {
    // Fallback to mock catalog only while dev Supabase env is not yet configured.
    return ok(SERVICES, { source: "dev-mock", total: SERVICES.length });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("services")
      .select("id, slug, title, summary, sort_order, published_at, category:service_categories(slug, name)")
      .eq("status", "published")
      .order("sort_order", { ascending: true });

    if (error) {
      return apiError(500, "PUBLIC_READ_FAILED", "Unable to load published services.");
    }

    return ok(data ?? [], { source: "supabase", total: data?.length ?? 0 });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load published services.");
  }
}
