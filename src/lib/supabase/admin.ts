import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

/**
 * Supabase admin client using the service-role key.
 * SERVER-ONLY: bypasses Row Level Security. Must never be imported or used
 * in browser components. The service-role key must never be exposed to the
 * frontend (NEXT_PUBLIC_* variables are the only safe ones there).
 */
export function createAdminClient() {
  const supabaseUrl = process.env.SUPABASE_SERVICE_ROLE_URL
    ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Supabase service-role credentials are not configured. Set SUPABASE_SERVICE_ROLE_KEY (and optionally SUPABASE_SERVICE_ROLE_URL) in .env."
    );
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
