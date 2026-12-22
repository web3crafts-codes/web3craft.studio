import { createClient } from "@supabase/supabase-js";

/**
 * PRIVILEGED SERVICE ROLE CLIENT
 * Strict rule (AGENTS.md §4 / Blueprint §6):
 * Use ONLY in isolated server-only invitation, public enquiry rate-limit/insert,
 * or outbox drain operations after explicit server-side checks. NEVER use for general CRUD.
 */
export function createSupabasePrivilegedClient() {
  if (typeof window !== "undefined") {
    throw new Error("Privileged Supabase client must never run in the browser.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server environment."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
