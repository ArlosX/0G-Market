"use client";

import { useRef } from "react";

type WinShareCardProps = {
  symbol: string;
  direction: "up" | "down";
  stake: number;
  reward: number;
  mult: number;
};

const SCALE = 3;
const OUT_W = 600 * SCALE;
const OUT_H = 340 * SCALE;

/** Shareable "big win" card (>2x), rendered as SVG, downloadable as PNG. */
export default function WinShareCard({
  symbol,
  direction,
  stake,
  reward,
  mult,
}: WinShareCardProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const profit = Math.round((mult - 1) * 100);
  const arrow = direction === "up" ? "▲" : "▼";

  const download = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const src =
      "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(xml)));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = OUT_W;
      canvas.height = OUT_H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, OUT_W, OUT_H);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `0g-win-${symbol}.png`;
      a.click();
    };
    img.src = src;
  };

  return (
    <div className="flex flex-col gap-3">
      <svg
        ref={svgRef}
        viewBox="0 0 600 340"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full rounded-2xl"
      >
        <style>{`
          .t { font-family: var(--font-jakarta, 'Segoe UI'), Helvetica, Arial, sans-serif; }
          .d { font-family: var(--font-sora, 'Segoe UI'), Helvetica, Arial, sans-serif; }
        `}</style>
        <defs>
          <linearGradient id="wbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e9fff4" />
            <stop offset="0.5" stopColor="#eef1ff" />
            <stop offset="1" stopColor="#fdeffb" />
          </linearGradient>
          <linearGradient id="wrainbow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ff3b3b" />
            <stop offset="0.25" stopColor="#ffd23f" />
            <stop offset="0.5" stopColor="#2ec27e" />
            <stop offset="0.75" stopColor="#2bb3ff" />
            <stop offset="1" stopColor="#b14bff" />
          </linearGradient>
          <filter id="wsoft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="38" />
          </filter>
          <clipPath id="wcard">
            <rect width="600" height="340" rx="28" />
          </clipPath>
        </defs>

        <g clipPath="url(#wcard)">
          <rect width="600" height="340" fill="url(#wbg)" />
          <circle cx="560" cy="40" r="90" fill="#2ec27e" opacity="0.3" filter="url(#wsoft)" />
          <circle cx="40" cy="320" r="80" fill="#b14bff" opacity="0.22" filter="url(#wsoft)" />
          <rect width="600" height="6" fill="url(#wrainbow)" />
        </g>
        <rect x="1" y="1" width="598" height="338" rx="27" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2" />

        <circle cx="50" cy="62" r="7" fill="url(#wrainbow)" />
        <text x="68" y="69" className="d" fill="#0b1220" fontSize="20" fontWeight="700" letterSpacing="1">
          0G MARKET
        </text>

        <text x="40" y="170" className="d" fill="url(#wrainbow)" fontSize="92" fontWeight="800">
          {mult.toFixed(1)}× WIN
        </text>
        <text x="44" y="206" className="t" fill="#0b1220" fontSize="22" fontWeight="700">
          {symbol} {arrow} · +{profit}% profit
        </text>

        <g className="d" fontSize="20" fontWeight="700" fill="#0b1220">
          <rect x="40" y="262" width="180" height="44" rx="22" fill="rgba(255,255,255,0.65)" stroke="rgba(255,255,255,0.8)" />
          <text x="60" y="290">Stake {stake}</text>
          <rect x="236" y="262" width="200" height="44" rx="22" fill="rgba(46,194,126,0.18)" stroke="rgba(46,194,126,0.5)" />
          <text x="256" y="290" fill="#1c7a4e">Won +{reward}</text>
        </g>
      </svg>

      <button type="button" onClick={download} className="btn-iri py-2">
        Download win card
      </button>
    </div>
  );
}
