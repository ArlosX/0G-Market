"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const FALLBACK = "Charts are a coin toss right now — trust your gut and your stake size";

type AgentPopupProps = {
  open: boolean;
  title: string;
  message: string;
  context?: string;
  onClose: () => void;
};

/** Center popup where the companion jumps in with a take (before/after a bet). */
export default function AgentPopup({
  open,
  title,
  message,
  context,
  onClose,
}: AgentPopupProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setText("");
    fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, context }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (active) setText(typeof d.reply === "string" && d.reply ? d.reply : FALLBACK);
      })
      .catch(() => active && setText(FALLBACK))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [open, message, context]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-6">
      <div className="animate-card-in glass glass-rainbow flex w-full max-w-sm flex-col items-center gap-3 p-6 text-center">
        <Image
          src="/panda-agent.png"
          alt="Pan"
          width={120}
          height={120}
          unoptimized
          className="h-20 w-20 object-contain"
        />
        <div className="text-xs font-semibold tracking-wide text-foreground/50">
          {title}
        </div>
        <p className="min-h-12 text-foreground/90">
          {loading ? "Pan is sizing it up…" : text}
        </p>
        <button type="button" onClick={onClose} className="btn-iri mt-1 px-6 py-2">
          Got it
        </button>
      </div>
    </div>
  );
}
