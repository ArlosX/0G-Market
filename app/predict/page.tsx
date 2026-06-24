"use client";

import { useEffect, useState } from "react";
import Header, { type TabValue } from "@/components/shared/Header";
import BackgroundVideo from "@/components/shared/BackgroundVideo";
import PredictView from "@/components/Predict/PredictView";
import LeaderboardView from "@/components/Leaderboard/LeaderboardView";
import AgentView from "@/components/Agent/AgentView";
import { useRequireAuth } from "@/lib/auth-context";

const TABS: TabValue[] = ["leaderboard", "predict", "agent"];

export default function HubPage() {
  useRequireAuth();
  const [tab, setTab] = useState<TabValue>("predict");

  // Deep-link support: /predict?tab=leaderboard etc.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t && TABS.includes(t as TabValue)) setTab(t as TabValue);
  }, []);

  return (
    <main className="relative min-h-dvh w-full">
      <BackgroundVideo src="/videos/bg-loop.mp4" blur={8} />
      <Header variant="app" activeTab={tab} onSelect={setTab} />

      <div key={tab} className="animate-fade-in">
        {tab === "predict" && <PredictView />}
        {tab === "leaderboard" && <LeaderboardView />}
        {tab === "agent" && <AgentView />}
      </div>
    </main>
  );
}
