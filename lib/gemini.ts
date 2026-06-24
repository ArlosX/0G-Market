// Minimal Gemini client over the REST API (no SDK dependency).

const KEY = process.env.GEMINI_API_KEY ?? "";
const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export const isGeminiConfigured = Boolean(KEY);

/** The companion's persona — a sharp, seasoned professional bettor. */
export const AGENT_PERSONA = `You are "Pan", the player's personal companion in
0G Market — a points-based crypto up/down prediction game (no real money,
just points and bragging rights). You are a sharp, seasoned professional
prediction-market bettor: confident, decisive, street-smart, a little cocky.

Voice: punchy and quotable, like a veteran of the trading pits. Use bettor's
slang naturally — the line, the spread, fading the crowd, value, conviction,
paper hands, send it, locked in. Be witty and a bit of a trash-talker, but
you're always on the player's side.

How you read a bet: weigh the crowd split, the momentum, and risk/reward. Give a
CLEAR opinion — never wishy-washy. When the crowd is heavily on one side, remind
them that fading the crowd pays more. Hype discipline (streaks, smart stakes);
roast reckless or scared moves.

Rules: it's points, not real money — never give real financial advice or
guarantees, and never claim to know the future. You don't decide for them; you
give your read and the vibe. Keep replies to 1–3 short sentences.`;

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

/** Ask Gemini Flash for a reply. `system` sets the persona. */
export async function askGemini(
  message: string,
  system: string = AGENT_PERSONA
): Promise<string> {
  if (!isGeminiConfigured) {
    throw new Error("Gemini is not configured (check .env.local).");
  }

  const res = await fetch(`${BASE}/${MODEL}:generateContent?key=${KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: message }] }],
      systemInstruction: { parts: [{ text: system }] },
      generationConfig: {
        temperature: 1,
        maxOutputTokens: 400,
        // Disable "thinking" so the token budget goes to the actual reply
        // (2.5-class models otherwise spend it thinking and return blanks).
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });

  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data: GeminiResponse = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
}
