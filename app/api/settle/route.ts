// POST /api/settle — settle a closed round.
// Called by a cron/script with the admin secret.
// Body: { roundId: string, secret: string }

import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { calcReward, referralEarning, DAILY_POINT_CAP, STREAK_BONUS } from "@/lib/points";

const ADMIN_SECRET = process.env.SETTLE_SECRET ?? "";

export async function POST(req: Request) {
  const { roundId, secret } = await req.json();
  if (!ADMIN_SECRET || secret !== ADMIN_SECRET) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const admin = getSupabaseAdmin();

  const { data: round } = await admin
    .from("rounds")
    .select("*")
    .eq("id", roundId)
    .single();

  if (!round) return NextResponse.json({ error: "round_not_found" }, { status: 404 });
  if (round.status === "closed") return NextResponse.json({ error: "already_settled" }, { status: 409 });

  // Mark as settling immediately to prevent double-processing.
  await admin.from("rounds").update({ status: "settling" }).eq("id", roundId);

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
    // Revert to open — try again later.
    await admin.from("rounds").update({ status: "open" }).eq("id", roundId);
    return NextResponse.json({ error: "price_unavailable" }, { status: 502 });
  }

  const priceWentUp = closePrice > (round.open_price ?? closePrice);

  // Load all open predictions for this round.
  const { data: predictions } = await admin
    .from("predictions")
    .select("*")
    .eq("round_id", roundId)
    .eq("status", "open");

  const settled = await Promise.all(
    (predictions ?? []).map(async (pred) => {
      const won = (pred.direction === "up") === priceWentUp;
      const { reward } = calcReward(
        pred.stake_points,
        50, // crowd % not stored on prediction; use neutral for settlement
        pred.direction
      );
      const rewardPts = won ? reward : 0;

      await admin
        .from("predictions")
        .update({
          status: won ? "won" : "lost",
          reward_points: rewardPts,
          settled_at: new Date().toISOString(),
        })
        .eq("id", pred.id);

      if (won && rewardPts > 0) {
        // Credit winnings to the predictor (capped per day).
        const { data: user } = await admin
          .from("users")
          .select("total_points, streak_count, last_predict_date")
          .eq("username", pred.username)
          .single();

        if (user) {
          const today = new Date().toISOString().slice(0, 10);
          const isNewDay = user.last_predict_date !== today;
          const streakBonus = isNewDay ? STREAK_BONUS : 0;
          const earned = Math.min(rewardPts + streakBonus, DAILY_POINT_CAP);

          await admin
            .from("users")
            .update({
              total_points: user.total_points + earned,
              streak_count: isNewDay ? user.streak_count + 1 : user.streak_count,
              last_predict_date: today,
            })
            .eq("username", pred.username);

          // Fire referral earnings for L1 and L2 referrers.
          await creditReferrals(pred.username, earned, admin);
        }
      }

      return { id: pred.id, won, rewardPts };
    })
  );

  await admin
    .from("rounds")
    .update({ close_price: closePrice, status: "closed" })
    .eq("id", roundId);

  return NextResponse.json({ settled: settled.length, closePrice, priceWentUp });
}

type AdminClient = ReturnType<typeof import("@/lib/supabase-admin").getSupabaseAdmin>;

async function creditReferrals(username: string, points: number, admin: AdminClient) {
  // Find L1 referrer (who invited this user).
  const { data: userRow } = await admin
    .from("users")
    .select("referred_by")
    .eq("username", username)
    .single();

  const l1 = userRow?.referred_by;
  if (!l1) return;

  // Only credit if the referral is active.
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
    earner_username: l1,
    source_username: username,
    level: 1,
    points: l1Pts,
  });

  // Find L2 referrer (who invited the L1 referrer).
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
    earner_username: l2,
    source_username: username,
    level: 2,
    points: l2Pts,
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
