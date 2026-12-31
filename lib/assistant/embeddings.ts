import { createHash } from "node:crypto";
import type { GoogleGenAI } from "@google/genai";
import type { Passage } from "./retrieve";

/** Turns text into numbers that stand for its meaning. */
export const EMBEDDER = "gemini-embedding-001";
const SIZE = 768;

/** Changes when the words or the model change, so an old vector is never used for new text. */
export const keyOf = (p: Passage) => createHash("sha256").update(`${EMBEDDER} ${SIZE}\n${p.title}\n${p.text}`).digest("hex").slice(0, 16);

export async function embed(ai: GoogleGenAI, texts: string[], as: "document" | "query", signal?: AbortSignal): Promise<number[][]> {
  const { embeddings } = await ai.models.embedContent({
    model: EMBEDDER,
    contents: texts,
    config: { taskType: as === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT", outputDimensionality: SIZE, abortSignal: signal },
  });
  const vectors = (embeddings ?? []).map((e) => e.values ?? []);
  if (vectors.length !== texts.length || vectors.some((v) => v.length !== SIZE)) throw new Error("The embeddings came back incomplete");
  return vectors;
}

/** Vectors are kept as text in vectors.json, four bytes a number. */
export const pack = (vector: number[]) => Buffer.from(new Float32Array(vector).buffer).toString("base64");
export const unpack = (text: string) => new Float32Array(new Uint8Array(Buffer.from(text, "base64")).buffer);
