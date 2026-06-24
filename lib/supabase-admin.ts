import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const isAdminConfigured = Boolean(url && serviceKey);

let admin: SupabaseClient | null = null;

/**
 * Server-only Supabase client using the service-role key. Never import this
 * into client components — it bypasses row-level security.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!isAdminConfigured) {
    throw new Error("Supabase admin is not configured (check .env.local).");
  }
  if (!admin) {
    admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return admin;
}
