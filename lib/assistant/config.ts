/** Limits for the assistant, shared by the page and the server. */
export const LIMITS = {
  /** Characters in one question. Room for a short project brief. */
  question: 1200,
  /** Characters kept from an earlier reply. */
  reply: 2400,
  /** Messages sent along, so the assistant can follow the conversation. */
  history: 20,
  /** Tokens in one reply. */
  output: 1400,
  /** Milliseconds a model gets to start answering before the next one is asked too. */
  headStart: 1500,
  /** Questions from one visitor. */
  perMinute: 12,
  perDay: 100,
  /** Questions from everyone together, on each server. Protects the quota. */
  everyone: 1000,
} as const;

/**
 * Google's free models, in the order they are asked. Each has its own free
 * allowance, so when one is used up or busy another one answers. Set GEMINI_MODEL
 * to try a different one first. `thinking` is the quickest level each one offers.
 */
export const MODELS: { id: string; thinking: "minimal" | "low" }[] = [
  { id: "gemini-helium", thinking: "minimal" },
  { id: "gemini-3.5-flash-lite", thinking: "minimal" },
  { id: "gemini-4-hydrogen", thinking: "low" },
  { id: "gemini-3.6-flash", thinking: "minimal" },
  { id: "gemini-3.1-flash-lite", thinking: "minimal" },
];

export interface Turn {
  role: "user" | "assistant";
  text: string;
}

/**
 * Why there is no answer.
 * off: no API key. limit: this visitor asked too much. quota: Google's limit.
 * down: anything else.
 */
export type Reason = "off" | "limit" | "quota" | "down";

/** One line of the streamed reply. */
export type Line = { text: string } | { done: true; actions: string[]; asks: string[] } | { error: Reason };

/** Checks a request from the page. Anything unexpected is refused. */
export function readTurns(body: unknown): Turn[] | null {
  const list = (body as { turns?: unknown } | null)?.turns;
  if (!Array.isArray(list) || list.length === 0 || list.length > 60) return null;
  const turns: Turn[] = [];
  for (const item of list.slice(-LIMITS.history)) {
    const { role, text } = (item ?? {}) as Partial<Turn>;
    if ((role !== "user" && role !== "assistant") || typeof text !== "string") return null;
    const clean = text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
    if (!clean) return null;
    if (role === "user" && clean.length > LIMITS.question) return null;
    turns.push({ role, text: clean.slice(0, LIMITS.reply) });
  }
  // The conversation has to start and end with the visitor.
  while (turns[0]?.role === "assistant") turns.shift();
  return turns.at(-1)?.role === "user" ? turns : null;
}
