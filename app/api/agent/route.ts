// POST /api/agent — ask Pan (the AI companion) a question.
// Loads and saves agent memory from/to 0G Storage.

import { NextResponse } from "next/server";
import { askGemini, AGENT_PERSONA } from "@/lib/gemini";
import { getProfile } from "@/lib/auth-server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { zgUpload, zgDownload } from "@/lib/zg-storage";

type AgentMemory = {
  summary: string;
  lastUpdated: string;
};

export async function POST(req: Request) {
  try {
    const { message, context } = await req.json();
    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "empty_message" }, { status: 400 });
    }

    // Load agent memory (authenticated users only).
    const profile = await getProfile(req).catch(() => null);
    let memory: AgentMemory | null = null;

    if (profile) {
      const admin = getSupabaseAdmin();
      const { data: memRow } = await admin
        .from("agent_memory")
        .select("*")
        .eq("username", profile.username)
        .maybeSingle();

      if (memRow?.storage_ref) {
        // Try to load from 0G Storage first.
        memory = await zgDownload<AgentMemory>(memRow.storage_ref);
      }
      if (!memory && memRow?.summary) {
        // Fall back to Supabase cached summary.
        memory = { summary: memRow.summary, lastUpdated: memRow.updated_at };
      }
    }

    // Build prompt with memory context.
    const memorySnippet = memory?.summary
      ? `\n\n[Player history: ${memory.summary}]`
      : "";
    const contextSnippet = context ? `\n\n[Bet context: ${context}]` : "";
    const prompt = `${message}${memorySnippet}${contextSnippet}`;

    const reply = await askGemini(prompt, AGENT_PERSONA);

    // Update memory asynchronously — don't block the response.
    if (profile && reply) {
      updateMemory(profile.username, message, reply).catch(() => null);
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[agent] error:", err);
    return NextResponse.json({ reply: null, error: "agent_unavailable" });
  }
}

async function updateMemory(username: string, userMsg: string, agentReply: string) {
  const admin = getSupabaseAdmin();

  const { data: memRow } = await admin
    .from("agent_memory")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  const prevSummary = memRow?.summary ?? "";
  const newSummary = await askGemini(
    `Old memory: ${prevSummary || "(none)"}\nNew exchange — user: "${userMsg}" / Pan: "${agentReply}"\nWrite a 2-sentence factual summary of what you now know about this player's prediction style and history. Be concise.`,
    "You are a memory-compression assistant. Write only the summary, no extra text."
  ).catch(() => prevSummary);

  // Upload new summary to 0G Storage.
  const memoryData: AgentMemory = {
    summary: newSummary,
    lastUpdated: new Date().toISOString(),
  };
  const storageRef = await zgUpload(memoryData);

  const upsertData = {
    username,
    summary: newSummary,
    updated_at: new Date().toISOString(),
    ...(storageRef ? { storage_ref: storageRef } : {}),
  };

  if (memRow) {
    await admin.from("agent_memory").update(upsertData).eq("username", username);
  } else {
    await admin.from("agent_memory").insert(upsertData);
  }
}
