"use client";

import { useEffect, useState } from "react";
import LivePrice from "@/components/Predict/LivePrice";
import Countdown from "@/components/Predict/Countdown";
import Sparkline from "@/components/Predict/Sparkline";
import ActivityFeed from "@/components/Predict/ActivityFeed";
import { MARKETS } from "@/lib/markets-mock";

const USER = { streak: 5 };

type Market = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  spark?: number[];
};

// Deterministic initial = mock (server + client match), then live data.
const INITIAL: Market[] = MARKETS.map((m) => ({ ...m }));

export default function PredictView() {
  const [markets, setMarkets] = useState<Market[]>(INITIAL);

  useEffect(() => {
    let active = true;
    fetch("/api/markets")
      .then((r) => r.json())
      .then((d) => {
        if (active && Array.isArray(d.markets)) setMarkets(d.markets);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col gap-4 px-5 pt-28 pb-12">
      <div className="flex gap-3">
        <div className="glass flex-1 px-4 py-3 text-center">
          <div className="text-xs text-foreground/60">Streak</div>
          <div className="text-xl font-bold">{USER.streak}</div>
        </div>
        <div className="glass flex-1 px-4 py-3 text-center">
          <div className="text-xs text-foreground/60">Round closes</div>
          <Countdown className="text-xl font-bold" />
        </div>
      </div>

      <h1 className="mt-2 text-2xl font-bold">
        Pick a <span className="rainbow-text">market</span>
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {markets.map((m) => (
          <a
            key={m.symbol}
            href={`/predict/${m.symbol}`}
            className="glass flex flex-col gap-3 p-5 transition hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-bold">{m.symbol}</div>
                <div className="text-xs text-foreground/60">{m.name}</div>
              </div>
              <div
                className="text-sm font-medium tabular-nums"
                style={{ color: m.change >= 0 ? "var(--c4)" : "var(--c1)" }}
              >
                {m.change >= 0 ? "▲" : "▼"} {Math.abs(m.change)}%
              </div>
            </div>

            <Sparkline seed={m.symbol} data={m.spark} />

            <LivePrice
              key={m.price}
              initial={m.price}
              className="font-semibold tabular-nums"
            />
          </a>
        ))}
      </div>

      <ActivityFeed />
    </div>
  );
}
