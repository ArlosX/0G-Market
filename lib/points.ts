// Points + referral math — no hardcoded numbers, all constants at the top.

export const SIGNUP_BONUS = 500;
export const DAILY_POINT_CAP = 1000;
export const STREAK_BONUS = 50; // extra pts per active streak day
export const REFERRAL_L1_PCT = 0.10;
export const REFERRAL_L2_PCT = 0.03;
export const REFERRAL_ACTIVITY_THRESHOLD = 3; // predictions before referral activates

// Difficulty multiplier: betting against the crowd pays more.
const BASE_MULT = 1.2;
const CONTRARIAN_SPREAD = 1.8;

export function calcReward(
  stake: number,
  crowdUpPct: number,
  direction: "up" | "down"
): { mult: number; reward: number } {
  const popularity = direction === "up" ? crowdUpPct : 100 - crowdUpPct;
  const mult = BASE_MULT + (1 - popularity / 100) * CONTRARIAN_SPREAD;
  return { mult, reward: Math.round(stake * mult) };
}

export function referralEarning(points: number, level: 1 | 2): number {
  const pct = level === 1 ? REFERRAL_L1_PCT : REFERRAL_L2_PCT;
  return Math.round(points * pct);
}
