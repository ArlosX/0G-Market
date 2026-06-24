import { NextResponse } from "next/server";
import { fetchMarkets } from "@/lib/markets";
import { MARKETS as MOCK } from "@/lib/markets-mock";

export const revalidate = 30;

export async function GET() {
  try {
    const markets = await fetchMarkets();
    return NextResponse.json({ markets, live: true });
  } catch {
    // Binance unreachable (e.g. geo-blocked) → serve mock so the UI still works.
    const markets = MOCK.map((m) => ({ ...m, spark: [] as number[] }));
    return NextResponse.json({ markets, live: false });
  }
}
