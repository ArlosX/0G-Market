"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

type Leader = { username: string; total_points: number; streak_count: number };
type MyRank = { rank: number; username: string; total_points: number; streak_count: number };

function rankColor(rank: number) {
  switch (rank) {
    case 1: return "var(--c3)";
    case 2: return "var(--c5)";
    case 3: return "var(--c2)";
    default: return undefined;
  }
}

function Row({ rank, username, total_points, streak_count, me }: {
  rank: number; username: string; total_points: number; streak_count: number; me?: boolean;
}) {
  return (
    <div className={`glass ${me ? "glass-rainbow" : ""} flex items-center gap-4 p-4`}>
      <div className="w-8 text-center text-lg font-bold" style={{ color: rankColor(rank) }}>
        {rank}
      </div>
      <div className="flex-1">
        <div className="font-bold">{username}</div>
        <div className="text-xs text-foreground/50">Streak {streak_count}</div>
      </div>
      <div className="rainbow-text text-lg font-bold tabular-nums">{total_points}</div>
    </div>
  );
}

export default function LeaderboardView() {
  const { token } = useAuth();
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [myRank, setMyRank] = useState<MyRank | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    fetch("/api/leaderboard", { headers })
      .then((r) => r.json())
      .then((d) => {
        setLeaders(d.leaders ?? []);
        setMyRank(d.myRank ?? null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-3 px-5 pt-28 pb-12">
      <h1 className="text-2xl font-bold">
        <span className="rainbow-text">Leaderboard</span>
      </h1>

      {loading && (
        <>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-16 w-full" style={{ animationDelay: `${i * 0.07}s` }} />
          ))}
        </>
      )}

      {!loading && leaders.length === 0 && (
        <div className="glass p-6 text-center text-sm text-foreground/50">
          No predictions yet — be the first!
        </div>
      )}

      {leaders.map((l, i) => (
        <div key={l.username} className="leaderboard-row" style={{ animationDelay: `${i * 0.06}s` }}>
          <Row rank={i + 1} {...l} />
        </div>
      ))}

      {myRank && (
        <>
          <div className="mt-2 text-xs font-semibold text-foreground/50">YOUR RANK</div>
          <Row {...myRank} me />
        </>
      )}
    </div>
  );
}
