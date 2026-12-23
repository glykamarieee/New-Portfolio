/** Every idea is printed on a sheet this big. */
export const SHEET = { w: 420, h: 280 };
/** Half the width of the same sheet, crumpled. */
export const BALL = 118;

type Point = [x: number, y: number];
const seeded = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;

export interface Paper {
  /** The same twenty corners twice, so one outline can turn into the other. */
  flat: string;
  ball: string;
  /** Light and shadow on the folds. */
  folds: string;
  /** Where the blank side of the paper shows. */
  back: string;
}

export function makePaper(seed: number): Paper {
  const next = seeded(seed * 7919 + 11);
  const { w, h } = SHEET;
  const edge: Point[] = [
    ...[0, 1, 2, 3, 4, 5].map((i): Point => [(i * w) / 5, 0]),
    ...[1, 2, 3, 4].map((i): Point => [w, (i * h) / 5]),
    ...[5, 4, 3, 2, 1, 0].map((i): Point => [(i * w) / 5, h]),
    ...[4, 3, 2, 1].map((i): Point => [0, (i * h) / 5]),
  ];
  const outline = (points: Point[]) => `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;

  // A loose net of triangles. Every triangle catches the light its own way.
  const [across, down] = [8, 6];
  const net = Array.from({ length: (across + 1) * (down + 1) }, (_, i): Point => {
    const [x, y] = [i % (across + 1), Math.floor(i / (across + 1))];
    const loose = (k: number, n: number) => (k === 0 || k === n ? 0 : (next() - 0.5) * 0.95);
    return [((x + loose(x, across)) * w) / across, ((y + loose(y, down)) * h) / down];
  });
  let folds = "";
  let back = "";
  for (let y = 0; y < down; y++) {
    for (let x = 0; x < across; x++) {
      const a = y * (across + 1) + x;
      const [b, c, d] = [a + 1, a + across + 1, a + across + 2];
      for (const corners of next() < 0.5 ? [[a, b, c], [b, d, c]] : [[a, b, d], [a, d, c]]) {
        const path = `M${corners.map((k) => net[k].map((n) => n.toFixed(1)).join(" ")).join("L")}Z`;
        const lit = next() - 0.5;
        folds += `<path d="${path}" fill="${lit > 0 ? "#fff" : "#000"}" fill-opacity="${(Math.abs(lit) * 0.92).toFixed(2)}"/>`;
        if (next() < 0.3) back += `<path d="${path}" fill="${["#fbfaf6", "#efece4", "#e2dfd6", "#f5f2eb"][Math.floor(next() * 4)]}"/>`;
      }
    }
  }
  const picture = (body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`;

  return {
    // A sheet that has been in the bin never gets its straight edges back.
    flat: outline(edge.map(([x, y]) => [x + Math.sign(w / 2 - x) * next() * 2.4, y + Math.sign(h / 2 - y) * next() * 2.4])),
    ball: outline(
      edge.map(([x, y]) => {
        const angle = Math.atan2((y - h / 2) / h, (x - w / 2) / w);
        const r = BALL * (0.86 + next() * 0.18);
        return [w / 2 + Math.cos(angle) * r, h / 2 + Math.sin(angle) * r];
      }),
    ),
    folds: picture(folds),
    back: picture(back),
  };
}

/** Rubber stamps never print evenly. */
export const WORN = (() => {
  const next = seeded(77);
  const holes = Array.from({ length: 210 }, () => {
    const r = 0.2 + next() ** 4 * 1.1;
    return `M${(next() * 180).toFixed(1)} ${(next() * 48).toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 .01 0Z`;
  }).join("");
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 48" preserveAspectRatio="none"><path fill-rule="evenodd" d="M0 0h180v48H0Z${holes}"/></svg>`)}")`;
})();
