import { getSupabaseAdmin } from "@/lib/supabase-admin";

export type Profile = {
  id: string;
  auth_id: string;
  username: string;
  email: string | null;
  avatar_url: string | null;
  wallet_address: string | null;
  total_points: number;
  streak_count: number;
  referred_by: string | null;
};

/** Verify the Bearer token and return the Supabase auth user, or null. */
export async function getAuthUser(req: Request) {
  const header = req.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await getSupabaseAdmin().auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

/** Load the profile row for an authenticated request. */
export async function getProfile(req: Request): Promise<Profile | null> {
  const user = await getAuthUser(req);
  if (!user) return null;
  const { data } = await getSupabaseAdmin()
    .from("users")
    .select("*")
    .eq("auth_id", user.id)
    .single();
  return (data as Profile) ?? null;
}
