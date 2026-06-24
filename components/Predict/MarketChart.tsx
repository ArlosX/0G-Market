"use client";

import { useEffect, useRef } from "react";

/** Real, live price chart via TradingView's mini symbol widget (no API key). */
export default function MarketChart({ symbol }: { symbol: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbol: `BINANCE:${symbol}USDT`,
      width: "100%",
      height: "100%",
      locale: "en",
      dateRange: "1D",
      colorTheme: "light",
      isTransparent: true,
      autosize: true,
    });
    el.appendChild(script);
  }, [symbol]);

  return (
    <div className="glass overflow-hidden p-2" style={{ height: 320 }}>
      <div ref={ref} style={{ height: "100%" }} />
    </div>
  );
}
