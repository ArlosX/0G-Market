// Mock "excitement" data: crowd split, live activity, agent quips, reward math,
// and the round clock. Replaced by Supabase + Binance later.
import { MARKETS } from "@/lib/markets-mock";

const NAMES = [
  "ace_22", "panda_77", "luna", "degenX", "mochi",
  "kestrel", "viper", "nori", "z3ro", "quokka",
];

const CROWD_MIN = 40;
const CROWD_RANGE = 41; // → 40..80
const BASE_MULT = 1.2;
const CONTRARIAN_SPREAD = 1.8;

/** Stable-ish % of the crowd predicting "up" for a symbol. */
export function getCrowdUp(symbol: string): number {
  const seed = symbol
    .split("")
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return CROWD_MIN + (seed % CROWD_RANGE);
}

/** Potential reward: betting against the crowd pays a higher multiplier. */
export function rewardFor(stake: number, up: number, direction: "up" | "down") {
  const popularity = direction === "up" ? up : 100 - up;
  const mult = BASE_MULT + (1 - popularity / 100) * CONTRARIAN_SPREAD;
  return { mult, reward: Math.round(stake * mult) };
}

export type Activity = {
  id: number;
  user: string;
  symbol: string;
  dir: "up" | "down";
  won: boolean;
  amount: number;
};

let counter = 0;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export function makeActivity(n: number): Activity[] {
  return Array.from({ length: n }, () => ({
    id: counter++,
    user: pick(NAMES),
    symbol: pick(MARKETS).symbol,
    dir: Math.random() > 0.5 ? "up" : "down",
    won: Math.random() > 0.4,
    amount: (Math.floor(Math.random() * 18) + 3) * 10,
  }));
}

const QUIPS_UP = [
  "Feeling brave on {s}? Up only, they say",
  "{s} to the moon — or to your tears, your call",
  "Bold — I respect the green dream on {s}",
];
const QUIPS_DOWN = [
  "Shorting {s}? Cold-blooded — I like it",
  "Down bad on {s}, or down smart? We'll see",
  "Betting against the hype on {s} — spicy",
];

export function agentLine(symbol: string, direction: "up" | "down") {
  const pool = direction === "up" ? QUIPS_UP : QUIPS_DOWN;
  return pick(pool).replace("{s}", symbol);
}

/** Seconds until the next hourly round close (UTC). */
export function secondsToRoundClose() {
  const now = new Date();
  const next = new Date(now);
  next.setUTCMinutes(0, 0, 0);
  next.setUTCHours(now.getUTCHours() + 1);
  return Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
}
