import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Privileged server-only Supabase client (bypasses RLS via SUPABASE_SERVICE_ROLE_KEY).
 * NEVER import this in client components. Returns null if not configured.
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
