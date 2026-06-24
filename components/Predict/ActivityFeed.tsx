"use client";

import { useEffect, useState } from "react";
import { makeActivity, type Activity } from "@/lib/excitement-mock";

const FEED_SIZE = 5;
const ADD_MS = 2500;

/** A live-feeling feed of recent wins/losses across the community. */
export default function ActivityFeed() {
  // Empty on first render (server + client match), filled after mount.
  const [items, setItems] = useState<Activity[]>([]);

  useEffect(() => {
    setItems(makeActivity(FEED_SIZE));
    const id = setInterval(() => {
      setItems((prev) => [makeActivity(1)[0], ...prev].slice(0, FEED_SIZE));
    }, ADD_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="glass flex flex-col gap-2 p-4">
      <div className="text-xs font-semibold tracking-wide text-foreground/60">
        LIVE ACTIVITY
      </div>
      {items.map((it) => (
        <div
          key={it.id}
          className="animate-swap flex items-center justify-between text-sm"
        >
          <span className="text-foreground/80">
            {it.user} · {it.symbol} {it.dir === "up" ? "▲" : "▼"}
          </span>
          <span
            className="font-bold"
            style={{ color: it.won ? "var(--c4)" : "var(--c1)" }}
          >
            {it.won ? `+${it.amount}` : "miss"}
          </span>
        </div>
      ))}
    </div>
  );
}
