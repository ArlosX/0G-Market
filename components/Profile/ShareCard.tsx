"use client";

import { useRef } from "react";

type ShareCardProps = {
  username: string;
  points: number;
  streak: number;
  rank: number;
};

const SCALE = 3;
const OUT_W = 600 * SCALE;
const OUT_H = 340 * SCALE;

/** A shareable stats card rendered as SVG, downloadable as a crisp PNG. */
export default function ShareCard({
  username,
  points,
  streak,
  rank,
}: ShareCardProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const download = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const src =
      "data:image/svg+xml;base64," +
      btoa(unescape(encodeURIComponent(xml)));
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
      a.download = `0g-${username}.png`;
      a.click();
    };
    img.src = src;
  };

  return (
    <div className="glass flex flex-col gap-3 p-6">
      <h2 className="text-lg font-bold">
        Share <span className="rainbow-text">card</span>
      </h2>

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
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fdeffb" />
            <stop offset="0.5" stopColor="#eef1ff" />
            <stop offset="1" stopColor="#e6fbf6" />
          </linearGradient>
          <linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ff3b3b" />
            <stop offset="0.25" stopColor="#ffd23f" />
            <stop offset="0.5" stopColor="#2ec27e" />
            <stop offset="0.75" stopColor="#2bb3ff" />
            <stop offset="1" stopColor="#b14bff" />
          </linearGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="38" />
          </filter>
          <clipPath id="card">
            <rect width="600" height="340" rx="28" />
          </clipPath>
        </defs>

        <g clipPath="url(#card)">
          <rect width="600" height="340" fill="url(#bg)" />
          <circle cx="560" cy="40" r="90" fill="#b14bff" opacity="0.28" filter="url(#soft)" />
          <circle cx="500" cy="320" r="80" fill="#2bb3ff" opacity="0.25" filter="url(#soft)" />
          <circle cx="30" cy="300" r="70" fill="#ff9f1c" opacity="0.22" filter="url(#soft)" />
          <rect width="600" height="6" fill="url(#rainbow)" />
        </g>
        <rect
          x="1"
          y="1"
          width="598"
          height="338"
          rx="27"
          fill="none"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="2"
        />

        <circle cx="50" cy="62" r="7" fill="url(#rainbow)" />
        <text x="68" y="69" className="d" fill="#0b1220" fontSize="20" fontWeight="700" letterSpacing="1">
          0G MARKET
        </text>
        <text x="40" y="108" className="t" fill="#6b7689" fontSize="18">
          @{username}
        </text>

        <text x="40" y="214" className="d" fill="url(#rainbow)" fontSize="86" fontWeight="800">
          {points.toLocaleString()}
        </text>
        <text x="44" y="244" className="t" fill="#6b7689" fontSize="17" letterSpacing="1">
          TOTAL POINTS
        </text>

        <g className="d" fontSize="20" fontWeight="700" fill="#0b1220">
          <rect x="40" y="278" width="150" height="40" rx="20" fill="rgba(255,255,255,0.65)" stroke="rgba(255,255,255,0.8)" />
          <text x="62" y="304">Rank #{rank}</text>
          <rect x="206" y="278" width="160" height="40" rx="20" fill="rgba(255,255,255,0.65)" stroke="rgba(255,255,255,0.8)" />
          <text x="228" y="304">Streak {streak}</text>
        </g>
      </svg>

      <button type="button" onClick={download} className="btn-iri py-2">
        Download share card
      </button>
    </div>
  );
}
