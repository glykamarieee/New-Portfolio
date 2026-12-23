import type { Line, Reason, Turn } from "./config";

/** Thrown when there is no reply, with the reason the server gave. */
export class Unanswered extends Error {
  readonly reason: Reason;
  /** Seconds until asking again makes sense. 0 when unknown. */
  readonly wait: number;
  constructor(reason: Reason, wait = 0) {
    super(reason);
    this.reason = reason;
    this.wait = wait;
  }
}

/** Sends the conversation, hands over the reply as it arrives, and returns its buttons and suggested questions. */
export async function ask(turns: Turn[], onText: (piece: string) => void, signal: AbortSignal): Promise<{ actions: string[]; asks: string[] }> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ turns }),
    signal,
  });
  if (!response.ok || !response.body) {
    const { reason, wait } = (await response.json().catch(() => ({}))) as { reason?: Reason; wait?: number };
    throw new Unanswered(reason ?? "down", wait);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    rest += decoder.decode(value, { stream: !done });
    const lines = rest.split("\n");
    rest = lines.pop() ?? "";
    for (const json of lines) {
      const line = JSON.parse(json) as Line;
      if ("text" in line) onText(line.text);
      else if ("error" in line) throw new Unanswered(line.error);
      else return { actions: line.actions, asks: line.asks ?? [] };
    }
    // The connection closed before the reply was finished.
    if (done) throw new Unanswered("down");
  }
}
