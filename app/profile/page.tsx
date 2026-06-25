"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/shared/Header";
import BackgroundVideo from "@/components/shared/BackgroundVideo";
import ShareCard from "@/components/Profile/ShareCard";
import OpenPositions from "@/components/Profile/OpenPositions";
import { useAuth, useRequireAuth } from "@/lib/auth-context";
import { apiFetch } from "@/lib/session";

export default function ProfilePage() {
  const { profile, loading } = useRequireAuth();
  const { refresh, signOut } = useAuth();
  const router = useRouter();

  const [avatar, setAvatar] = useState<string | null>(null);
  const [walletDraft, setWalletDraft] = useState("");
  const [walletError, setWalletError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAvatar(URL.createObjectURL(file));
  };

  const saveWallet = async (value: string | null) => {
    setWalletError(null);
    const res = await apiFetch("/api/profile", {
      method: "PATCH",
      body: JSON.stringify({ wallet_address: value }),
    });
    if (!res.ok) {
      const { error } = await res.json();
      setWalletError(
        error === "wallet_taken"
          ? "That wallet is already linked to another account"
          : "Could not save the wallet"
      );
      return;
    }
    setWalletDraft("");
    refresh();
  };

  const onSignOut = async () => {
    await signOut();
    router.push("/");
  };

  if (loading || !profile) {
    return (
      <main className="relative flex min-h-dvh items-center justify-center">
        <BackgroundVideo src="/videos/bg-loop.mp4" blur={8} />
        <div className="glass px-6 py-4">Loading…</div>
      </main>
    );
  }

  const referralLink = `https://0g-predict.app/r/${profile.username}`;
  const onCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="animate-fade-in relative min-h-dvh w-full">
      <BackgroundVideo src="/videos/bg-loop.mp4" blur={8} />
      <Header variant="app" />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-5 pt-28 pb-12">
        {/* Summary + avatar */}
        <div className="glass flex items-center gap-4 p-6">
          <label className="group relative h-20 w-20 cursor-pointer overflow-hidden rounded-full">
            <div
              className="grid h-full w-full place-items-center rounded-full text-3xl"
              style={{
                background: avatar
                  ? `center / cover no-repeat url(${avatar})`
                  : "rgba(255,255,255,0.4)",
                border: "1px solid rgba(255,255,255,0.6)",
              }}
            >
              {!avatar && "🐼"}
            </div>
            <span className="absolute inset-0 grid place-items-center bg-black/40 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
              Change
            </span>
            <input type="file" accept="image/*" onChange={onPick} className="hidden" />
          </label>

          <div>
            <div className="text-xl font-bold">{profile.username}</div>
            <div className="text-sm text-foreground/70">{profile.email}</div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3">
          <div className="glass flex-1 px-4 py-3 text-center">
            <div className="text-xs text-foreground/60">Points</div>
            <div className="rainbow-text text-xl font-bold">
              {profile.total_points}
            </div>
          </div>
          <div className="glass flex-1 px-4 py-3 text-center">
            <div className="text-xs text-foreground/60">Streak</div>
            <div className="text-xl font-bold">{profile.streak_count}</div>
          </div>
        </div>

        {/* Referral */}
        <div className="glass flex flex-col gap-3 p-6">
          <h2 className="text-lg font-bold">
            Your <span className="rainbow-text">referral</span>
          </h2>
          <div className="flex gap-2">
            <div className="glass flex-1 truncate px-4 py-3 text-sm text-foreground/70">
              {referralLink}
            </div>
            <button type="button" onClick={onCopy} className="btn-iri px-5">
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="text-xs text-foreground/50">
            Earn 10% of your invites&apos; points (L1) and 3% from their invites
            (L2) — fresh points, nothing is taken from them
          </p>
        </div>

        {/* Wallet address */}
        <div className="glass flex flex-col gap-3 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">
              Wallet <span className="rainbow-text">address</span>
            </h2>
            {profile.wallet_address && (
              <button
                type="button"
                onClick={() => saveWallet(null)}
                className="text-sm font-semibold"
                style={{ color: "var(--c1)" }}
              >
                Remove
              </button>
            )}
          </div>

          {profile.wallet_address ? (
            <div className="glass truncate px-4 py-3 font-mono text-sm text-foreground/80">
              {profile.wallet_address}
            </div>
          ) : (
            <p className="text-xs text-foreground/50">
              No wallet linked — optional, just for your on-chain record later
            </p>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={walletDraft}
              onChange={(e) => setWalletDraft(e.target.value)}
              placeholder="0x..."
              className="glass flex-1 rounded-xl px-4 py-3 font-mono text-sm outline-none placeholder:text-foreground/50"
            />
            <button
              type="button"
              onClick={() => walletDraft.trim() && saveWallet(walletDraft.trim())}
              className="btn-iri px-5"
            >
              {profile.wallet_address ? "Change" : "Add"}
            </button>
          </div>

          {walletError && (
            <p className="text-xs" style={{ color: "var(--c1)" }}>
              {walletError}
            </p>
          )}
        </div>

        <OpenPositions />

        <ShareCard
          username={profile.username}
          points={profile.total_points}
          streak={profile.streak_count}
          rank={0}
        />

        <button
          type="button"
          onClick={onSignOut}
          className="glass py-3 text-center font-semibold transition hover:-translate-y-0.5"
          style={{ color: "var(--c1)" }}
        >
          Log out
        </button>
      </div>
    </main>
  );
}
