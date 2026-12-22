/** Limits for the assistant, shared by the page and the server. */
export const LIMITS = {
  /** Characters in one question. */
  question: 600,
  /** Characters kept from an earlier reply. */
  reply: 2400,
  /** Messages sent along, so the assistant can follow the conversation. */
  history: 12,
  /** Tokens in one reply. */
  output: 700,
  /** Questions from one visitor. */
  perMinute: 8,
  perDay: 60,
  /** Questions from everyone together, on each server. Protects the quota. */
  everyone: 1000,
} as const;

/** Google's fast, low-cost model. Set GEMINI_MODEL to use another one. */
export const DEFAULT_MODEL = "gemini-3.5-flash-lite";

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
export type Line = { text: string } | { done: true; actions: string[] } | { error: Reason };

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
