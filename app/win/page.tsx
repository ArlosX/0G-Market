"use client";

import { useEffect, useState } from "react";
import BackgroundVideo from "@/components/shared/BackgroundVideo";
import WinShareCard from "@/components/Predict/WinShareCard";

type Win = {
  symbol: string;
  direction: "up" | "down";
  stake: number;
  reward: number;
  mult: number;
};

const SAMPLE: Win = {
  symbol: "BTC",
  direction: "up",
  stake: 50,
  reward: 130,
  mult: 2.6,
};

export default function WinPage() {
  const [win, setWin] = useState<Win>(SAMPLE);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const symbol = p.get("symbol");
    if (!symbol) return;
    setWin({
      symbol,
      direction: p.get("dir") === "down" ? "down" : "up",
      stake: Number(p.get("stake")) || SAMPLE.stake,
      reward: Number(p.get("reward")) || SAMPLE.reward,
      mult: Number(p.get("mult")) || SAMPLE.mult,
    });
  }, []);

  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `I just hit a ${win.mult.toFixed(1)}× win on ${win.symbol} in 0G Market! 🌈`
  )}`;

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center px-6 py-16">
      <BackgroundVideo src="/videos/bg-loop.mp4" blur={8} />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-4">
        <h1 className="text-3xl font-bold">
          Big <span className="rainbow-text">win!</span>
        </h1>
        <div className="glass glass-rainbow w-full p-5">
          <WinShareCard {...win} />
        </div>
        <div className="flex gap-3">
          <a href={tweet} target="_blank" rel="noreferrer" className="btn-iri px-6 py-2 font-semibold">
            Share on X
          </a>
          <a href="/predict" className="glass px-6 py-2 font-semibold">
            Back
          </a>
        </div>
      </div>
    </main>
  );
}
