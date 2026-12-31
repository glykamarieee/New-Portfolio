// Prepares the assistant's search by meaning. Runs before each build, and turns
// every passage it can search into a vector. Without a Gemini key, or when Google
// does not answer, the build goes on and the assistant searches by words only.
import { writeFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";

process.env.NODE_ENV ??= "production";
const { passages } = await import("../lib/assistant/knowledge.ts");
const { embed, keyOf, pack } = await import("../lib/assistant/embeddings.ts");

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) console.log("No GEMINI_API_KEY, so the assistant will search by words only.");
else {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const out = {};
    for (let i = 0; i < passages.length; i += 50) {
      const some = passages.slice(i, i + 50);
      const vectors = await embed(ai, some.map((p) => `${p.title}\n${p.text}`), "document", AbortSignal.timeout(30_000));
      some.forEach((p, n) => (out[keyOf(p)] = pack(vectors[n])));
    }
    writeFileSync(new URL("../lib/assistant/vectors.json", import.meta.url), JSON.stringify(out));
    console.log(`Prepared ${passages.length} passages for the assistant to search by meaning.`);
  } catch (error) {
    console.warn("The assistant will search by words only:", String(error?.message ?? error).replaceAll(apiKey, "[key]").slice(0, 200));
  }
}
