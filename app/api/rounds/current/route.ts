// GET /api/rounds/current?symbol=BTC
// Returns the current open round for a symbol, creating one if none exists.

import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const ROUND_DURATION_MS = 60 * 60 * 1000; // 1 hour

function currentHourBoundaries() {
  const now = new Date();
  const opens = new Date(now);
  opens.setUTCMinutes(0, 0, 0);
  const closes = new Date(opens.getTime() + ROUND_DURATION_MS);
  return { opens, closes };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol")?.toUpperCase();
  if (!symbol) return NextResponse.json({ error: "missing_symbol" }, { status: 400 });

  const admin = getSupabaseAdmin();
  const { opens, closes } = currentHourBoundaries();

  // Look for an existing open round in this hour window.
  const { data: existing } = await admin
    .from("rounds")
    .select("*")
    .eq("market_symbol", symbol)
    .eq("status", "open")
    .gte("closes_at", new Date().toISOString())
    .order("opens_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) return NextResponse.json({ round: existing });

  // Create a new round — snapshot open price from Binance.
  let openPrice: number | null = null;
  try {
    const r = await fetch(
      `https://api.binance.com/api/v3/ticker/price?symbol=${symbol}USDT`
    );
    const d = await r.json();
    openPrice = d.price ? Number(d.price) : null;
  } catch {
    openPrice = null;
  }

  const { data: created, error } = await admin
    .from("rounds")
    .insert({
      market_symbol: symbol,
      open_price: openPrice,
      opens_at: opens.toISOString(),
      closes_at: closes.toISOString(),
      status: "open",
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "round_create_failed" }, { status: 500 });
  return NextResponse.json({ round: created });
}
