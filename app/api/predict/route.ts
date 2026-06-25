// POST /api/predict — submit a prediction for the current round.
// GET  /api/predict — fetch the current user's open predictions.

import { NextResponse } from "next/server";
import { getProfile } from "@/lib/auth-server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { calcReward, DAILY_POINT_CAP, REFERRAL_ACTIVITY_THRESHOLD } from "@/lib/points";

const MIN_STAKE = 10;
const MAX_STAKE = 200;
const STAKE_STEP = 10;

export async function GET(req: Request) {
  const profile = await getProfile(req);
  if (!profile) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const admin = getSupabaseAdmin();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [{ data: open }, { data: settled }] = await Promise.all([
    admin
      .from("predictions")
      .select("*, rounds(closes_at, open_price, close_price, market_symbol)")
      .eq("username", profile.username)
      .eq("status", "open")
      .order("created_at", { ascending: false }),
    admin
      .from("predictions")
      .select("*, rounds(closes_at, open_price, close_price, market_symbol)")
      .eq("username", profile.username)
      .in("status", ["won", "lost"])
      .gte("settled_at", since)
      .order("settled_at", { ascending: false })
      .limit(10),
  ]);

  const predictions = [...(open ?? []), ...(settled ?? [])];
  return NextResponse.json({ predictions });
}

export async function POST(req: Request) {
  const profile = await getProfile(req);
  if (!profile) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json();
  const { symbol, direction, stake, roundId, crowdUpPct } = body;

  if (!["up", "down"].includes(direction)) {
    return NextResponse.json({ error: "bad_direction" }, { status: 400 });
  }
  if (
    typeof stake !== "number" ||
    stake < MIN_STAKE ||
    stake > MAX_STAKE ||
    stake % STAKE_STEP !== 0
  ) {
    return NextResponse.json({ error: "bad_stake" }, { status: 400 });
  }
  if (!symbol || !roundId) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (profile.total_points < stake) {
    return NextResponse.json({ error: "insufficient_points" }, { status: 400 });
  }

  const admin = getSupabaseAdmin();

  // One prediction per user per round.
  const { data: existing } = await admin
    .from("predictions")
    .select("id")
    .eq("username", profile.username)
    .eq("round_id", roundId)
    .maybeSingle();
  if (existing) return NextResponse.json({ error: "already_predicted" }, { status: 409 });

  // Verify the round is still open.
  const { data: round } = await admin
    .from("rounds")
    .select("status, closes_at")
    .eq("id", roundId)
    .single();
  if (!round || round.status !== "open" || new Date(round.closes_at) <= new Date()) {
    return NextResponse.json({ error: "round_closed" }, { status: 409 });
  }

  const { reward } = calcReward(stake, crowdUpPct ?? 50, direction);

  // Deduct stake from user's balance.
  const { error: deductErr } = await admin
    .from("users")
    .update({ total_points: profile.total_points - stake })
    .eq("username", profile.username);
  if (deductErr) return NextResponse.json({ error: "deduct_failed" }, { status: 500 });

  const { data: prediction, error: predErr } = await admin
    .from("predictions")
    .insert({
      username: profile.username,
      market_symbol: symbol,
      direction,
      stake_points: stake,
      round_id: roundId,
      reward_points: reward,
    })
    .select("*")
    .single();
  if (predErr) {
    await admin
      .from("users")
      .update({ total_points: profile.total_points })
      .eq("username", profile.username);
    return NextResponse.json({ error: "predict_failed" }, { status: 500 });
  }

  // Activate referral once the user has hit the activity threshold.
  if (profile.referred_by) {
    const { count } = await admin
      .from("predictions")
      .select("id", { count: "exact", head: true })
      .eq("username", profile.username);
    if ((count ?? 0) >= REFERRAL_ACTIVITY_THRESHOLD) {
      await admin
        .from("referrals")
        .update({ status: "active", activated_at: new Date().toISOString() })
        .eq("referred_username", profile.username)
        .eq("status", "pending");
    }
  }

  return NextResponse.json({ prediction, pointsRemaining: profile.total_points - stake });
}
