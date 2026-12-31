import { GoogleGenAI } from "@google/genai";
import { splitter } from "@/lib/assistant/actions";
import { LIMITS, MODELS, readTurns, type Line, type Reason } from "@/lib/assistant/config";
import { instructionsFor, rightNow } from "@/lib/assistant/prompt";
import { firstToSpeak } from "@/lib/assistant/race";
import { search } from "@/lib/assistant/search";
import { limiter } from "@/lib/rate-limit";

export const maxDuration = 30;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const perVisitor = limiter([{ max: LIMITS.perMinute, ms: MINUTE }, { max: LIMITS.perDay, ms: DAY }]);
const everyone = limiter([{ max: LIMITS.everyone, ms: DAY }]);

/** The model that answered while the ones before it were busy. It goes first for a while. */
let quick = { id: "", until: 0 };

export async function POST(request: Request) {
  // The key stays here, on the server. The page never sees it.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return refuse(503, "off");
  if (!fromThisSite(request)) return refuse(403, "down");

  const turns = readTurns(await readBody(request));
  if (!turns) return refuse(400, "down");

  const wait = perVisitor(visitor(request)) || everyone("all");
  if (wait) return refuse(429, "limit", wait);

  // Stops paying for a reply nobody is reading any more.
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]);
  const ai = new GoogleGenAI({ apiKey });
  const models = inOrder();
  const asked = Date.now();
  // Retrieval first: find the facts that fit this question, then let the model answer from them.
  const { found, how } = await search(turns, ai, signal);
  console.info(`Found by ${how} in ${Date.now() - asked} ms: ${found.map((p) => p.id).join(", ") || "nothing"}`);
  const system = `${instructionsFor(found)}\n\n${rightNow()}`;
  const reasons: Reason[] = [];
  try {
    const { winner, events } = await firstToSpeak<Event>({
      runners: models.map(({ id, thinking }) => ({
        start: (own) =>
          ai.interactions.create(
            {
              model: id,
              system_instruction: system,
              input: turns.map(({ role, text }) => ({
                type: role === "user" ? ("user_input" as const) : ("model_output" as const),
                content: [{ type: "text" as const, text }],
              })),
              generation_config: { max_output_tokens: LIMITS.output, thinking_level: thinking },
              // Google does not keep the conversation for later.
              store: false,
              stream: true,
            },
            { signal: own, maxRetries: 0 },
          ),
        failed: (error) => {
          reasons.push(reasonFor(error));
          console.error(`The assistant got no answer from ${id}:`, reasonFor(error), statusOf(error) ?? "", detail(error, apiKey));
        },
      })),
      speaks: (event) => Boolean(words(event).trim()),
      headStart: LIMITS.headStart,
      signal,
    });
    const { id } = models[winner];
    if (winner > 0) quick = { id, until: Date.now() + 2 * MINUTE };
    console.info(`The assistant answered with ${id} after ${Date.now() - asked} ms`);
    return new Response(reply(events), {
      headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    if (reasons.includes("off")) return refuse(503, "off");
    return reasons.length && reasons.every((r) => r === "quota") ? refuse(429, "quota") : refuse(502, "down");
  }
}

/** The models to ask, best first, unless a later one was quicker a moment ago. */
function inOrder(): typeof MODELS {
  const own = process.env.GEMINI_MODEL;
  const list = own ? [{ id: own, thinking: "low" as const }, ...MODELS.filter((m) => m.id !== own)] : MODELS;
  if (Date.now() > quick.until) return list;
  return [...list].sort((a, b) => Number(b.id === quick.id) - Number(a.id === quick.id));
}

interface Event {
  event_type: string;
  delta?: { type: string; text?: string };
  error?: { code?: string; message?: string };
}

/** The words in one part of the stream, if it has any. */
function words(event: Event): string {
  if (event.event_type === "error") throw Object.assign(new Error(event.error?.message ?? "stream"), { status: Number(event.error?.code) || undefined });
  return event.event_type === "step.delta" && event.delta?.type === "text" ? (event.delta.text ?? "") : "";
}

/** Passes the reply on as it is written, one JSON object per line. */
function reply(events: AsyncIterable<Event>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const { take, codes, asks } = splitter();
  return new ReadableStream({
    async start(controller) {
      const send = (line: Line) => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
      try {
        for await (const event of events) {
          const text = take(words(event));
          if (text) send({ text });
        }
        const rest = take("", true);
        if (rest) send({ text: rest });
        send({ done: true, actions: codes, asks });
      } catch (error) {
        console.error("The assistant stopped early:", statusOf(error) ?? "");
        send({ error: reasonFor(error) });
      }
      controller.close();
    },
  });
}

const statusOf = (error: unknown) => {
  const { status, statusCode } = (error ?? {}) as { status?: number; statusCode?: number };
  return status ?? statusCode;
};

/** What Google said, for the server log only. The key never goes into it. */
const detail = (error: unknown, key: string) => (error instanceof Error ? error.message.replaceAll(key, "[key]").slice(0, 300) : "");

function reasonFor(error: unknown): Reason {
  const status = statusOf(error);
  if (status === 429) return "quota";
  // A missing or refused key is a setup problem. Trying again will not help.
  return status === 401 || status === 403 ? "off" : "down";
}

function refuse(status: number, reason: Reason, wait?: number) {
  return Response.json({ reason, wait }, { status, headers: { "Cache-Control": "no-store", ...(wait ? { "Retry-After": String(wait) } : {}) } });
}

/** Other websites cannot spend this site's quota from a visitor's browser. */
function fromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

const visitor = (request: Request) => request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

/** Reads at most 40 KB, whatever size the request claims to be. */
async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 40_000) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  try {
    return JSON.parse(new TextDecoder().decode(Buffer.concat(parts)));
  } catch {
    return null;
  }
}
