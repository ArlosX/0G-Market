import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getProfile } from "@/lib/auth-server";

export async function GET(req: Request) {
  const admin = getSupabaseAdmin();

  const { data: leaders } = await admin
    .from("users")
    .select("username, total_points, streak_count")
    .order("total_points", { ascending: false })
    .limit(10);

  const profile = await getProfile(req).catch(() => null);
  let myRank: { rank: number; username: string; total_points: number; streak_count: number } | null = null;

  if (profile) {
    const { count } = await admin
      .from("users")
      .select("id", { count: "exact", head: true })
      .gt("total_points", profile.total_points);
    myRank = {
      rank: (count ?? 0) + 1,
      username: profile.username,
      total_points: profile.total_points,
      streak_count: profile.streak_count,
    };
  }

  return NextResponse.json({ leaders: leaders ?? [], myRank });
}
