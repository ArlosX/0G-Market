"use client";

import { useEffect, useState } from "react";
import { secondsToRoundClose } from "@/lib/excitement-mock";

const URGENT_SECONDS = 5 * 60;

function format(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

function secondsUntil(isoDate: string): number {
  return Math.max(0, Math.floor((new Date(isoDate).getTime() - Date.now()) / 1000));
}

type Props = {
  className?: string;
  /** ISO date string for the round close time. Falls back to the next UTC hour. */
  closesAt?: string;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
};

/** Round countdown that turns red and pulses as the close approaches. */
export default function Countdown({ className, closesAt, onExpire }: Props) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const getLeft = () =>
      closesAt ? secondsUntil(closesAt) : secondsToRoundClose();

    setLeft(getLeft());

    const id = setInterval(() => {
      const s = getLeft();
      setLeft(s);
      if (s === 0 && onExpire) onExpire();
    }, 1000);

    return () => clearInterval(id);
  }, [closesAt, onExpire]);

  const urgent = left !== null && left <= URGENT_SECONDS;

  return (
    <span
      className={`tabular-nums ${urgent ? "countdown-urgent" : ""} ${className ?? ""}`}
    >
      {left === null ? "--:--:--" : format(left)}
    </span>
  );
}
