"use client";

import { useEffect, useState } from "react";

const TICK_MS = 1200;
const DRIFT = 0.0008;

/** A price that gently random-walks and flashes green/red on each move. */
export default function LivePrice({
  initial,
  className,
}: {
  initial: number;
  className?: string;
}) {
  const [price, setPrice] = useState(initial);
  const [dir, setDir] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setPrice((p) => {
        const next = Math.max(0, p + (Math.random() - 0.5) * p * DRIFT * 2);
        setDir(next >= p ? 1 : -1);
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  const color =
    dir === 1 ? "var(--c4)" : dir === -1 ? "var(--c1)" : undefined;
  const digits = price < 1 ? 4 : 2;

  return (
    <span
      className={className}
      style={{ color, transition: "color 0.3s ease" }}
    >
      ${price.toLocaleString(undefined, { maximumFractionDigits: digits })}
    </span>
  );
}
