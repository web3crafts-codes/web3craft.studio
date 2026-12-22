import { ok } from "@/lib/security/http";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  return ok({
    status: "ok",
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
