"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { agentLine } from "@/lib/excitement-mock";

/** Automatic one-line take from the AI companion, reacting to your pick. */
export default function AgentLine({
  symbol,
  direction,
}: {
  symbol: string;
  direction: "up" | "down";
}) {
  // Empty on first render (server + client match), picked after mount and on
  // each direction change.
  const [line, setLine] = useState("");

  useEffect(() => {
    setLine(agentLine(symbol, direction));
  }, [symbol, direction]);

  return (
    <div className="glass flex items-center gap-3 p-4">
      <Image
        src="/panda-agent.png"
        alt="Companion"
        width={96}
        height={96}
        unoptimized
        className="h-12 w-12 shrink-0 object-contain"
      />
      <div>
        <div className="text-xs font-semibold text-foreground/50">COMPANION</div>
        <p className="text-sm text-foreground/85">{line}</p>
      </div>
    </div>
  );
}
