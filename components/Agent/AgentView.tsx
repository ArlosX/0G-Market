"use client";

import { useState } from "react";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";

type Msg = { from: "agent" | "user"; text: string };

const BANTER = [
  "Bold move — I'd respect it more if it works",
  "The crowd's leaning hard — going against them pays double, you know",
  "I've seen this chart wiggle before — trust your gut, not your fear",
  "Streak's looking healthy — don't ruin it on a coin flip",
  "You sure? Last time you said that, I had to console you",
  "Now THAT'S a degen call — I'm into it",
];

const INTRO: Msg = {
  from: "agent",
  text: "Back already? Let's find you a winner — what are you eyeing?",
};

function reply() {
  return BANTER[Math.floor(Math.random() * BANTER.length)];
}

export default function AgentView() {
  const [msgs, setMsgs] = useState<Msg[]>([INTRO]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const { token } = useAuth();

  const send = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    setMsgs((m) => [...m, { from: "user", text }]);
    setDraft("");
    setBusy(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch("/api/agent", {
        method: "POST",
        headers,
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      const answer =
        typeof data.reply === "string" && data.reply ? data.reply : reply();
      setMsgs((m) => [...m, { from: "agent", text: answer }]);
    } catch {
      setMsgs((m) => [...m, { from: "agent", text: reply() }]);
    } finally {
      setBusy(false);
    }
  };

  const TypingIndicator = () => (
    <div className="flex items-end gap-2">
      <Image src="/panda-agent.png" alt="" width={64} height={64} unoptimized className="h-8 w-8 shrink-0 object-contain" />
      <div className="glass flex items-center gap-1.5 rounded-2xl px-4 py-3">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-5 pt-28 pb-12">
      {/* Character */}
      <div className="glass flex flex-col items-center gap-2 p-6 text-center">
        <h1 className="text-2xl font-bold">
          Your <span className="rainbow-text">companion</span>
        </h1>
        <p className="text-sm text-foreground/60">
          Talk, banter, get a read on the market (smarter once wired to the
          brain)
        </p>
      </div>

      {/* Chat */}
      <div className="glass flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-2">
          {busy && <TypingIndicator />}
          {msgs.map((m, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${
                m.from === "user" ? "flex-row-reverse" : ""
              }`}
            >
              {m.from === "agent" && (
                <Image
                  src="/panda-agent.png"
                  alt=""
                  width={64}
                  height={64}
                  unoptimized
                  className="h-8 w-8 shrink-0 object-contain"
                />
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                  m.from === "user"
                    ? "btn-iri"
                    : "glass text-foreground/85"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Say something to your companion..."
            className="glass flex-1 rounded-xl px-4 py-3 text-sm outline-none placeholder:text-foreground/50"
          />
          <button type="button" onClick={send} className="btn-iri px-5">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
