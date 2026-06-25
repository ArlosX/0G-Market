"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";

type Position = {
  id: string;
  market_symbol: string;
  direction: "up" | "down";
  stake_points: number;
  reward_points: number;
  status: "open" | "won" | "lost";
  created_at: string;
  settled_at: string | null;
  rounds: {
    closes_at: string;
    open_price: number | null;
    close_price: number | null;
  } | null;
};

function timeLeft(closesAt: string): string {
  const secs = Math.max(0, Math.floor((new Date(closesAt).getTime() - Date.now()) / 1000));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function fmt(price: number | null) {
  if (price === null) return "—";
  return price < 1 ? `$${price.toFixed(4)}` : `$${price.toLocaleString()}`;
}

export default function OpenPositions({ onPointsChange }: { onPointsChange?: () => void }) {
  const { token, refresh } = useAuth();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [, tick] = useState(0);

  const load = useCallback(async () => {
    if (!token) return;
    // Trigger auto-settlement first.
    const settleRes = await fetch("/api/settle/auto", { method: "POST" }).catch(() => null);
    const settled = settleRes ? await settleRes.json().catch(() => ({ settled: 0 })) : { settled: 0 };

    // If any rounds were settled, refresh the profile so header points update.
    if (settled.settled > 0) {
      await refresh();
    }

    const res = await fetch("/api/predict", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const d = await res.json();
    // Show open + recently settled (last 24h).
    setPositions(d.predictions ?? []);
    setLoading(false);
    onPointsChange?.();
  }, [token, refresh, onPointsChange]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (loading || positions.length === 0) return null;

  return (
    <div className="glass flex flex-col gap-3 p-6">
      <h2 className="text-lg font-bold">
        Open <span className="rainbow-text">positions</span>
      </h2>
      <div className="flex flex-col gap-2">
        {positions.map((p) => {
          const isOpen = p.status === "open";
          const won = p.status === "won";
          const lost = p.status === "lost";

          return (
            <div
              key={p.id}
              className="flex flex-col gap-2 rounded-xl px-4 py-3"
              style={{ background: "rgba(255,255,255,0.06)" }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold">{p.market_symbol}</span>
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-bold"
                    style={{
                      background: p.direction === "up" ? "rgba(46,194,126,0.2)" : "rgba(255,59,59,0.2)",
                      color: p.direction === "up" ? "var(--c4)" : "var(--c1)",
                    }}
                  >
                    {p.direction === "up" ? "▲ UP" : "▼ DOWN"}
                  </span>
                  {!isOpen && (
                    <span
                      className="rounded-full px-2 py-0.5 text-xs font-bold"
                      style={{
                        background: won ? "rgba(46,194,126,0.15)" : "rgba(255,59,59,0.15)",
                        color: won ? "var(--c4)" : "var(--c1)",
                      }}
                    >
                      {won ? "✓ WON" : "✗ LOST"}
                    </span>
                  )}
                </div>

                {isOpen && p.rounds?.closes_at && (
                  <span className="text-xs tabular-nums text-foreground/50">
                    closes {timeLeft(p.rounds.closes_at)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div>
                  <div className="text-foreground/50">Stake</div>
                  <div className="font-bold">{p.stake_points} pts</div>
                </div>
                <div>
                  <div className="text-foreground/50">Entry</div>
                  <div className="font-bold tabular-nums">{fmt(p.rounds?.open_price ?? null)}</div>
                </div>
                <div>
                  <div className="text-foreground/50">Close</div>
                  <div className="font-bold tabular-nums">
                    {isOpen ? "—" : fmt(p.rounds?.close_price ?? null)}
                  </div>
                </div>
                <div>
                  <div className="text-foreground/50">{isOpen ? "To win" : "Result"}</div>
                  <div
                    className="font-bold"
                    style={{
                      color: isOpen
                        ? "var(--c6)"
                        : won
                        ? "var(--c4)"
                        : "var(--c1)",
                    }}
                  >
                    {isOpen
                      ? `+${p.reward_points} pts`
                      : won
                      ? `+${p.reward_points} pts`
                      : `-${p.stake_points} pts`}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
