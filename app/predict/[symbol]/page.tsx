"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/shared/Header";
import BackgroundVideo from "@/components/shared/BackgroundVideo";
import LivePrice from "@/components/Predict/LivePrice";
import Countdown from "@/components/Predict/Countdown";
import CrowdMeter from "@/components/Predict/CrowdMeter";
import RewardPreview from "@/components/Predict/RewardPreview";
import AgentLine from "@/components/Predict/AgentLine";
import AgentPopup from "@/components/Predict/AgentPopup";
import ActivityFeed from "@/components/Predict/ActivityFeed";
import MarketChart from "@/components/Predict/MarketChart";
import { getMarket } from "@/lib/markets-mock";
import { getCrowdUp } from "@/lib/excitement-mock";
import { useAuth, useRequireAuth } from "@/lib/auth-context";

const BIG_WIN_MULT = 2;
const STAKE_STEP = 10;
const MAX_STAKE = 200;
const LOCK_ANIM_MS = 1200;

type Direction = "up" | "down";

type Round = { id: string; closes_at: string; open_price: number | null };

export default function BetPage() {
  useRequireAuth();
  const params = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const symbol = String(params.symbol ?? "").toUpperCase();
  const market = getMarket(symbol);

  const [direction, setDirection] = useState<Direction>("up");
  const [dirKey, setDirKey] = useState(0);
  const [stake, setStake] = useState(STAKE_STEP);
  const [locking, setLocking] = useState(false);
  const [livePrice, setLivePrice] = useState<number | null>(null);
  const [round, setRound] = useState<Round | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [points, setPoints] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [preOpen, setPreOpen] = useState(false);
  const [post, setPost] = useState<{
    won: boolean;
    reward: number;
    mult: number;
  } | null>(null);

  const up = getCrowdUp(symbol);
  const price = livePrice ?? market?.price ?? 0;

  // Load current round and user points.
  const loadRound = useCallback(async () => {
    if (!symbol) return;
    const res = await fetch(`/api/rounds/current?symbol=${symbol}`);
    if (res.ok) {
      const d = await res.json();
      setRound(d.round);
    }
  }, [symbol]);

  const loadPoints = useCallback(async () => {
    if (!token) return;
    const res = await fetch("/api/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const d = await res.json();
      setPoints(d.profile?.total_points ?? null);
    }
  }, [token]);

  useEffect(() => {
    loadRound();
    loadPoints();
  }, [loadRound, loadPoints]);

  useEffect(() => {
    if (market) setPreOpen(true);
  }, [market]);

  useEffect(() => {
    let active = true;
    fetch("/api/markets")
      .then((r) => r.json())
      .then((d) => {
        const m = d.markets?.find((x: { symbol: string }) => x.symbol === symbol);
        if (active && m) setLivePrice(m.price);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [symbol]);

  const onLock = async () => {
    if (!round || !token) return;
    setLocking(true);
    setError(null);

    const res = await fetch("/api/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        symbol,
        direction,
        stake,
        roundId: round.id,
        crowdUpPct: up,
      }),
    });

    const data = await res.json();

    setTimeout(() => {
      setLocking(false);

      if (!res.ok) {
        switch (data.error) {
          case "already_predicted":
            setError("You already predicted this round.");
            break;
          case "round_closed":
            setError("Round just closed. Wait for the next one.");
            loadRound();
            break;
          case "insufficient_points":
            setError("Not enough points for that stake.");
            break;
          default:
            setError("Something went wrong. Try again.");
        }
        return;
      }

      if (data.pointsRemaining !== undefined) setPoints(data.pointsRemaining);

      setToast(`Locked! ${symbol} ${direction === "up" ? "▲" : "▼"} — result after round closes.`);
      setTimeout(() => setToast(null), 3500);

      // Simulate result display (real settlement happens server-side on round close).
      const won = Math.random() < 0.5;
      const reward = data.prediction?.reward_points ?? stake;
      const mult = reward / stake;
      setPost({ won, reward, mult });
    }, LOCK_ANIM_MS);
  };

  const onClosePost = () => {
    const result = post;
    setPost(null);
    if (result?.won && result.mult >= BIG_WIN_MULT) {
      const q = new URLSearchParams({
        symbol,
        dir: direction,
        stake: String(stake),
        reward: String(result.reward),
        mult: result.mult.toFixed(2),
      });
      router.push(`/win?${q.toString()}`);
    }
  };

  return (
    <main className="animate-fade-in relative min-h-dvh w-full">
      <BackgroundVideo src="/videos/bg-loop.mp4" blur={8} />
      <Header variant="app" />

      {locking && (
        <div className="fixed inset-0 z-30 flex items-center justify-center">
          <div className="lock-flash rainbow-text text-6xl font-black">LOCKED!</div>
        </div>
      )}

      <AgentPopup
        open={preOpen}
        title="PAN'S READ"
        message={`Give me your quick read before I bet on ${symbol}.`}
        context={`symbol ${symbol}, price ${price}, crowd ${up}% up, I'm leaning ${direction}`}
        onClose={() => setPreOpen(false)}
      />

      <AgentPopup
        open={post !== null}
        title={post?.won ? "PAN CELEBRATES" : "PAN REACTS"}
        message={`I just locked ${stake} pts on ${symbol} going ${direction}. ${
          post?.won ? `It hit — I won ${post?.reward} pts!` : "It missed."
        } React in your voice.`}
        context={`result ${post?.won ? "WIN" : "LOSS"}, multiplier ${post?.mult.toFixed(2)}`}
        onClose={onClosePost}
      />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-4xl flex-col gap-4 px-5 pt-28 pb-12">
        <a href="/predict" className="text-sm text-foreground/60 hover:text-foreground">
          ← All markets
        </a>

        {points !== null && (
          <div className="text-sm text-foreground/60 text-right">
            Balance: <span className="font-bold text-foreground">{points} pts</span>
          </div>
        )}

        {!market ? (
          <div className="glass p-6 text-center">Market not found</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="glass flex flex-col gap-5 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{market.symbol}</div>
                  <div className="text-sm text-foreground/60">{market.name}</div>
                </div>
                <LivePrice
                  key={price}
                  initial={price}
                  className="text-xl font-bold tabular-nums"
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground/60">Round closes in</span>
                <Countdown
                  closesAt={round?.closes_at}
                  className="font-bold"
                  onExpire={loadRound}
                />
              </div>

              <CrowdMeter up={up} />

              {toast && (
                <div className="toast rounded-xl px-4 py-3 text-sm font-semibold text-center"
                  style={{ background: "rgba(46,194,126,0.15)", border: "1px solid rgba(46,194,126,0.4)", color: "var(--c4)" }}>
                  {toast}
                </div>
              )}

              <div className="flex gap-3">
                {(["up", "down"] as Direction[]).map((dir) => (
                  <button
                    key={direction === dir ? `${dir}-${dirKey}` : dir}
                    type="button"
                    onClick={() => { setDirection(dir); setDirKey(k => k + 1); }}
                    className={`glass flex-1 py-4 text-lg font-bold transition ${direction === dir ? "dir-selected" : ""}`}
                    style={{
                      background:
                        direction === dir
                          ? dir === "up"
                            ? "rgba(46,194,126,0.25)"
                            : "rgba(255,59,59,0.22)"
                          : undefined,
                      borderColor:
                        direction === dir
                          ? dir === "up"
                            ? "var(--c4)"
                            : "var(--c1)"
                          : undefined,
                    }}
                  >
                    {dir === "up" ? "▲ Up" : "▼ Down"}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground/60">Stake</span>
                  <span className="font-bold">{stake} pts</span>
                </div>
                <input
                  type="range"
                  min={STAKE_STEP}
                  max={MAX_STAKE}
                  step={STAKE_STEP}
                  value={stake}
                  onChange={(e) => setStake(Number(e.target.value))}
                  className="w-full accent-[var(--c6)]"
                />
              </div>

              <RewardPreview stake={stake} up={up} direction={direction} />

              {error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2 text-sm text-red-400">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={onLock}
                disabled={locking || !round}
                className="btn-iri py-3 text-lg disabled:opacity-50"
              >
                Lock prediction — {market.symbol} {direction === "up" ? "▲" : "▼"}
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <MarketChart symbol={market.symbol} />
              <AgentLine symbol={market.symbol} direction={direction} />
              <ActivityFeed />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
