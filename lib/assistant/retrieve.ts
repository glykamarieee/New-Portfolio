/**
 * The search half of retrieval-augmented generation (RAG).
 *
 * The facts about the work are split into passages. For each question, the ones
 * that fit best are found and given to the model, and it answers from those.
 * Two searches run side by side: one by words, one by meaning. Their rankings
 * are joined, so a passage that does well in both comes first.
 */
export interface Passage {
  /** Short and readable, such as "safetrack/how-it-works". Shown in the server log. */
  id: string;
  title: string;
  text: string;
}
export type Vector = ArrayLike<number>;

/** Passages given to the model for one question. */
export const TOP = 8;
/** Words alone miss more, so more passages are given when there is no search by meaning. */
export const TOP_BY_WORDS = 18;

const STOP = new Set("a an and any are as at be been but by can could did do does for from has have had he her his how i in into is it its me my of on or our she so some than that the their them there these they this to use used uses using was we were what when where which who why will with would you your about tell know glyka marie amahan".split(" "));
const stem = (word: string) => (word.length > 4 ? word.replace(/(?:ings?|ers?|ed|es|s)$/, "") : word.length > 3 ? word.replace(/s$/, "") : word);

/** The words that carry meaning, without accents or endings: "NÚU's maps" gives "nuu", "map". */
export const wordsOf = (text: string) =>
  (text.toLowerCase().normalize("NFD").replace(/\p{M}|['’]s\b/gu, "").match(/[a-z0-9][a-z0-9+#]*/g) ?? []).filter((w) => !STOP.has(w)).map(stem);

/** Ranks by words, with BM25: rare words count for more, and long passages get no head start. */
export function byWords(passages: Passage[]): (question: string) => number[] {
  const bags = passages.map((p) => {
    // The title says what a passage is about, so its words count twice.
    const words = wordsOf(`${p.title} ${p.title} ${p.text}`);
    const counts = new Map<string, number>();
    for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
    return { counts, length: words.length };
  });
  const usual = bags.reduce((sum, b) => sum + b.length, 0) / (bags.length || 1);
  const inHowMany = new Map<string, number>();
  for (const { counts } of bags) for (const w of counts.keys()) inHowMany.set(w, (inHowMany.get(w) ?? 0) + 1);

  return (question) => {
    const asked = new Set(wordsOf(question));
    return ranking(
      bags.map(({ counts, length }) => {
        let score = 0;
        for (const w of asked) {
          const n = counts.get(w) ?? 0;
          const df = inHowMany.get(w) ?? 0;
          if (n) score += Math.log(1 + (bags.length - df + 0.5) / (df + 0.5)) * ((n * 2.2) / (n + 1.2 * (0.25 + (0.75 * length) / usual)));
        }
        return score;
      }),
    );
  };
}

/** Ranks by meaning: how closely each passage points the same way as the question. */
export function byMeaning(vectors: (Vector | undefined)[], question: Vector): number[] {
  return ranking(vectors.map((v) => (v && v.length === question.length ? cosine(v, question) : 0)));
}

export function cosine(a: Vector, b: Vector): number {
  let dot = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    aa += a[i] * a[i];
    bb += b[i] * b[i];
  }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}

/** Places in the list, best first. Anything without a match is left out. */
const ranking = (scores: number[]) => scores.map((score, i) => ({ score, i })).filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.i);

/** Joins rankings by place, not by score, because the two searches measure differently. */
export function join(rankings: number[][], top = TOP): number[] {
  const points = new Map<number, number>();
  for (const list of rankings) list.forEach((i, place) => points.set(i, (points.get(i) ?? 0) + 1 / (60 + place)));
  return [...points].sort((a, b) => b[1] - a[1]).slice(0, top).map(([i]) => i);
}
