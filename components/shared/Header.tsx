"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useState, useEffect, useRef } from "react";

type Tx = { label: string; type: "won" | "lost"; points: number; date: string };

type LinkItem = { label: string; href: string };
export type TabValue = "leaderboard" | "predict" | "agent";

const PUBLIC_LINKS: LinkItem[] = [
  { label: "Docs", href: "https://docs.0g.ai/" },
  { label: "Website", href: "https://0g.ai" },
  { label: "X", href: "https://x.com/0g_labs" },
  { label: "Explorer", href: "https://chainscan.0g.ai" },
];

const APP_TABS: { value: TabValue; label: string }[] = [
  { value: "leaderboard", label: "Leaderboard" },
  { value: "predict", label: "Predict" },
  { value: "agent", label: "Agent" },
];

function Logo() {
  return (
    <Image
      src="/logo-0g.png"
      alt="0G"
      width={320}
      height={176}
      quality={100}
      priority
      unoptimized
      className="logo-glow h-7 w-auto object-contain sm:h-8"
    />
  );
}

function PublicHeader() {
  return (
    <nav className="glass-bar flex items-center px-4 py-3 sm:px-5">
      <Logo />
      <div className="ml-auto flex items-center gap-3 text-sm sm:gap-6 sm:text-base">
        {PUBLIC_LINKS.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="nav-link hidden sm:inline">
            {l.label}
          </a>
        ))}
        <a href="/auth" className="btn-iri px-4 py-1.5 text-sm sm:hidden">Enter</a>
      </div>
    </nav>
  );
}

function AppHeader({
  activeTab,
  onSelect,
}: {
  activeTab?: TabValue;
  onSelect?: (t: TabValue) => void;
}) {
  const pathname = usePathname();
  const { profile, token } = useAuth();
  const [txs, setTxs] = useState<Tx[]>([]);
  const [showTxs, setShowTxs] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!token) return;
    fetch("/api/transactions", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setTxs(d.transactions ?? []))
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowTxs(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);
  // Controlled (hub) uses activeTab; elsewhere highlight by route.
  const current: TabValue | undefined =
    activeTab ?? (pathname.startsWith("/predict") ? "predict" : undefined);
  const activeIndex = APP_TABS.findIndex((t) => t.value === current);
  const isProfile = pathname.startsWith("/profile");

  return (
    <nav className="glass-bar relative flex items-center justify-between px-4 py-3 sm:px-5">
      <div className="flex items-center gap-3">
        <a
          href="/profile"
          aria-label="Profile"
          className={`avatar-ring ${isProfile ? "active" : ""}`}
        >
          <span
            className="grid h-9 w-9 place-items-center rounded-full text-lg"
            style={{ background: "rgba(255,255,255,0.8)" }}
          >
            🐼
          </span>
        </a>
        <Logo />
      </div>

      {/* Center: sliding 3-way switch (equal thirds so the pill aligns) */}
      <div className="glass absolute left-1/2 flex w-[19rem] max-w-[70vw] -translate-x-1/2 rounded-full p-1 text-xs font-semibold sm:w-[22rem] sm:text-sm">
        {activeIndex >= 0 && (
          <span
            className="btn-iri absolute inset-y-1 rounded-full"
            style={{
              width: "calc((100% - 0.5rem) / 3)",
              left: "0.25rem",
              transform: `translateX(${activeIndex * 100}%)`,
              transition: "transform 0.3s ease",
            }}
          />
        )}
        {APP_TABS.map((t) =>
          onSelect ? (
            <button
              key={t.value}
              type="button"
              onClick={() => onSelect(t.value)}
              className={`relative z-10 flex-1 whitespace-nowrap py-1.5 text-center ${
                current === t.value ? "" : "opacity-70"
              }`}
            >
              {t.label}
            </button>
          ) : (
            <a
              key={t.value}
              href={`/predict?tab=${t.value}`}
              className={`relative z-10 flex-1 whitespace-nowrap py-1.5 text-center ${
                current === t.value ? "" : "opacity-70"
              }`}
            >
              {t.label}
            </a>
          )
        )}
      </div>

      <div className="relative text-right leading-none" ref={ref}>
        <button
          type="button"
          className="cursor-pointer text-right leading-none"
          onClick={() => setShowTxs((v) => !v)}
        >
          <div className="rainbow-text text-lg font-bold">
            {profile ? profile.total_points : "—"}
          </div>
          <div className="text-[10px] text-foreground/50">points</div>
        </button>

        {showTxs && (
          <div
            className="glass absolute right-0 top-10 z-50 flex w-56 flex-col gap-1 p-3 text-sm shadow-xl"
            style={{ borderColor: "rgba(255,255,255,0.2)" }}
          >
            <div className="mb-1 text-xs font-bold text-foreground/50">RECENT</div>
            {txs.length === 0 && (
              <div className="text-xs text-foreground/40">No settled bets yet</div>
            )}
            {txs.map((tx, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-foreground/70">{tx.label}</span>
                <span
                  className="font-bold tabular-nums"
                  style={{ color: tx.points > 0 ? "var(--c4)" : "var(--c1)" }}
                >
                  {tx.points > 0 ? "+" : ""}{tx.points} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

export default function Header({
  variant = "public",
  activeTab,
  onSelect,
}: {
  variant?: "public" | "app";
  activeTab?: TabValue;
  onSelect?: (t: TabValue) => void;
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-20">
      {variant === "app" ? (
        <AppHeader activeTab={activeTab} onSelect={onSelect} />
      ) : (
        <PublicHeader />
      )}
    </header>
  );
}
