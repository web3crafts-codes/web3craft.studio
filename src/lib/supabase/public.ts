import { createClient } from "@supabase/supabase-js";

/**
 * Stateless anonymous Supabase client for public published-only reads.
 * Does NOT read `cookies()`, allowing Next.js ISR/caching and instant <Link> prefetching.
 * PostgreSQL RLS still strictly enforces `status = 'published'`.
 */
export function createSupabasePublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
