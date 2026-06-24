// Deterministic mini price chart (a smooth random walk, not noise → looks
// like a real ticker). No randomness at render time → no hydration issues.
// Replaced by real Binance candles later.

const N = 32;
const W = 120;
const H = 40;
const PAD = 4;
const STEP = 0.16;

function seeded(seedStr: string) {
  let s = 0;
  seedStr.split("").forEach((ch) => {
    s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  });
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function seededWalk(seed: string) {
  const rand = seeded(seed);
  let v = 0.5;
  return Array.from({ length: N }, () => {
    v = Math.min(0.95, Math.max(0.05, v + (rand() - 0.5) * STEP));
    return v;
  });
}

/** `data` = real price series (e.g. Binance closes); falls back to a walk. */
export default function Sparkline({
  seed,
  data,
}: {
  seed: string;
  data?: number[];
}) {
  const series = data && data.length > 1 ? data : seededWalk(seed);
  const n = series.length;

  const lo = Math.min(...series);
  const hi = Math.max(...series);
  const span = hi - lo || 1;

  const coords = series.map((value, i) => {
    const x = (i / (n - 1)) * W;
    const y = PAD + (1 - (value - lo) / span) * (H - PAD * 2);
    return [x, y] as const;
  });

  const line = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} ${W},${H} 0,${H}`;

  const up = series[n - 1] >= series[0];
  const color = up ? "var(--c4)" : "var(--c1)";
  const gid = `sl-${seed}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-10 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gid})`} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
