import type { GoogleGenAI } from "@google/genai";
import type { Turn } from "./config";
import { embed, keyOf, unpack } from "./embeddings";
import { passages } from "./knowledge";
import { byMeaning, byWords, join, TOP, TOP_BY_WORDS, type Passage } from "./retrieve";
import stored from "./vectors.json" with { type: "json" };

const saved = stored as Record<string, string>;
const vectors = passages.map((p) => {
  const text = saved[keyOf(p)];
  return text ? unpack(text) : undefined;
});
const hasVectors = vectors.some(Boolean);
const rankByWords = byWords(passages);

/** How long the search by meaning may take before the answer starts without it. */
const PATIENCE = 1200;

/** "And the watch?" only makes sense with the question before it, so both are searched. */
export const searchText = (turns: Turn[]) => turns.filter((t) => t.role === "user").slice(-2).map((t) => t.text).join("\n");

/** The passages that fit the conversation best, and how they were found. */
export async function search(turns: Turn[], ai?: GoogleGenAI, signal?: AbortSignal): Promise<{ found: Passage[]; how: "words and meaning" | "words" }> {
  const text = searchText(turns);
  const rankings = [rankByWords(text)];
  if (ai && hasVectors) {
    try {
      const patience = AbortSignal.timeout(PATIENCE);
      const [question] = await embed(ai, [text], "query", signal ? AbortSignal.any([signal, patience]) : patience);
      rankings.push(byMeaning(vectors, question));
    } catch (error) {
      console.warn("The search by meaning did not answer:", (error as Error)?.name ?? "error");
    }
  }
  const both = rankings.length > 1;
  return { found: join(rankings, both ? TOP : TOP_BY_WORDS).map((i) => passages[i]), how: both ? "words and meaning" : "words" };
}
