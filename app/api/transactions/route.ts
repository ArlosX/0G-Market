// GET /api/transactions — last 5 point events for the current user.

import { NextResponse } from "next/server";
import { getProfile } from "@/lib/auth-server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: Request) {
  const profile = await getProfile(req);
  if (!profile) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const admin = getSupabaseAdmin();

  const { data: preds } = await admin
    .from("predictions")
    .select("market_symbol, direction, stake_points, reward_points, status, settled_at, created_at")
    .eq("username", profile.username)
    .in("status", ["won", "lost"])
    .order("settled_at", { ascending: false })
    .limit(5);

  const txs = (preds ?? []).map((p) => ({
    label: `${p.market_symbol} ${p.direction === "up" ? "▲" : "▼"}`,
    type: p.status as "won" | "lost",
    points: p.status === "won" ? p.reward_points : -p.stake_points,
    date: p.settled_at ?? p.created_at,
  }));

  return NextResponse.json({ transactions: txs });
}
