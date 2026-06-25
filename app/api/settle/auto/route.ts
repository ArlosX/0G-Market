// POST /api/settle/auto — finds all expired open rounds and settles them.
// Called automatically when users load their positions.

import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { calcReward, referralEarning, STREAK_BONUS, DAILY_POINT_CAP } from "@/lib/points";

export async function POST() {
  const admin = getSupabaseAdmin();

  // Find all rounds that have closed but aren't settled yet.
  const { data: expired } = await admin
    .from("rounds")
    .select("*")
    .eq("status", "open")
    .lt("closes_at", new Date().toISOString());

  if (!expired || expired.length === 0) {
    return NextResponse.json({ settled: 0 });
  }

  let totalSettled = 0;

  for (const round of expired) {
    // Mark as settling to prevent double-processing.
    await admin.from("rounds").update({ status: "settling" }).eq("id", round.id);

    // Fetch close price from Binance.
    let closePrice: number | null = null;
    try {
      const r = await fetch(
        `https://api.binance.com/api/v3/ticker/price?symbol=${round.market_symbol}USDT`
      );
      const d = await r.json();
      closePrice = d.price ? Number(d.price) : null;
    } catch {
      closePrice = null;
    }

    if (closePrice === null) {
      await admin.from("rounds").update({ status: "open" }).eq("id", round.id);
      continue;
    }

    const priceWentUp = closePrice > (round.open_price ?? closePrice);

    const { data: predictions } = await admin
      .from("predictions")
      .select("*")
      .eq("round_id", round.id)
      .eq("status", "open");

    for (const pred of predictions ?? []) {
      const won = (pred.direction === "up") === priceWentUp;
      const { reward } = calcReward(pred.stake_points, 50, pred.direction);
      const rewardPts = won ? reward : 0;

      // Credit points BEFORE marking prediction settled.
      // If the user update fails, prediction stays "open" and will be retried next load.
      if (won && rewardPts > 0) {
        const { data: user } = await admin
          .from("users")
          .select("total_points, streak_count, last_predict_date")
          .eq("username", pred.username)
          .single();

        if (!user) continue; // skip this pred, leave it open to retry

        const today = new Date().toISOString().slice(0, 10);
        const isNewDay = user.last_predict_date !== today;
        const streakBonus = isNewDay ? STREAK_BONUS : 0;
        const earned = Math.min(rewardPts + streakBonus, DAILY_POINT_CAP);

        const { error: pointsErr } = await admin
          .from("users")
          .update({
            total_points: user.total_points + earned,
            streak_count: isNewDay ? user.streak_count + 1 : user.streak_count,
            last_predict_date: today,
          })
          .eq("username", pred.username);

        if (pointsErr) continue; // leave prediction open to retry

        await creditReferrals(pred.username, earned, admin);
      }

      // Only now mark the prediction settled.
      await admin
        .from("predictions")
        .update({
          status: won ? "won" : "lost",
          reward_points: rewardPts,
          settled_at: new Date().toISOString(),
        })
        .eq("id", pred.id);

      totalSettled++;
    }

    await admin
      .from("rounds")
      .update({ close_price: closePrice, status: "closed" })
      .eq("id", round.id);
  }

  return NextResponse.json({ settled: totalSettled });
}

type AdminClient = ReturnType<typeof import("@/lib/supabase-admin").getSupabaseAdmin>;

async function creditReferrals(username: string, points: number, admin: AdminClient) {
  const { data: userRow } = await admin
    .from("users")
    .select("referred_by")
    .eq("username", username)
    .single();

  const l1 = userRow?.referred_by;
  if (!l1) return;

  const { data: ref } = await admin
    .from("referrals")
    .select("status")
    .eq("referrer_username", l1)
    .eq("referred_username", username)
    .maybeSingle();
  if (ref?.status !== "active") return;

  const l1Pts = referralEarning(points, 1);
  await incrementPoints(l1, l1Pts, admin);
  await admin.from("referral_earnings").insert({
    earner_username: l1, source_username: username, level: 1, points: l1Pts,
  });

  const { data: l1Row } = await admin
    .from("users")
    .select("referred_by")
    .eq("username", l1)
    .single();

  const l2 = l1Row?.referred_by;
  if (!l2) return;

  const l2Pts = referralEarning(points, 2);
  await incrementPoints(l2, l2Pts, admin);
  await admin.from("referral_earnings").insert({
    earner_username: l2, source_username: username, level: 2, points: l2Pts,
  });
}

async function incrementPoints(username: string, delta: number, admin: AdminClient) {
  const { data: u } = await admin
    .from("users")
    .select("total_points")
    .eq("username", username)
    .single();
  if (!u) return;
  await admin
    .from("users")
    .update({ total_points: u.total_points + delta })
    .eq("username", username);
}
