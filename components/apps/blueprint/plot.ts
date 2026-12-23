/** Where everything goes on the sheet: the first frame, the others in rows, and the lines that join them. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Plot {
  /** The first frame, then the others in order. */
  boxes: Box[];
  /** One path for the way out of the first frame, then one for each row. */
  rails: string[];
  /** The arrowheads. */
  tips: string;
}

const PAD = 26;
const RAIL = 22;
const DROP = 17;
const NAME = 24;
const GAP = 18;
const ROW = 6;
/** Room above the first frame for its measure. */
const DIM = 26;
/** The narrowest a frame's name can be. */
const WORD = 68;
const FIRST = 1.28;
const MOST = 2.1;

interface Size {
  s: number;
  columns: number;
  /** The first frame stands beside the others, or above them. */
  beside: boolean;
  w: number;
  h: number;
  grid: { w: number; h: number };
}

function measure(count: number, [fw, fh]: [number, number], columns: number, beside: boolean, s: number): Size {
  const rows = Math.ceil(count / columns);
  const grid = { w: columns * Math.max(fw * s, WORD) + (columns - 1) * GAP, h: rows * (DROP + fh * s + NAME) + (rows - 1) * ROW };
  const first = { w: fw * s * FIRST, h: DIM + fh * s * FIRST + NAME };
  return beside
    ? { s, columns, beside, grid, w: first.w + 2 * RAIL + grid.w, h: Math.max(first.h, grid.h) }
    : { s, columns, beside, grid, w: RAIL + Math.max(first.w + RAIL, grid.w), h: first.h + grid.h };
}

/** Tries every number of columns and keeps the one with the largest drawings. */
function best(count: number, size: [number, number], w: number, h: number): Size {
  let found: Size | null = null;
  for (const beside of [true, false]) {
    for (let columns = 1; columns <= count; columns++) {
      let [low, high] = [0.05, MOST];
      for (let i = 0; i < 12; i++) {
        const s = (low + high) / 2;
        const tried = measure(count, size, columns, beside, s);
        if (tried.w <= w && tried.h <= h) low = s;
        else high = s;
      }
      if (!found || low > found.s * 1.02) found = measure(count, size, columns, beside, low);
    }
  }
  return found!;
}

const round = (n: number) => Math.round(n * 2) / 2;

export function plot(count: number, size: [number, number], W: number, H: number): Plot {
  const [fw, fh] = size;
  const [w, h] = [Math.max(80, W - 2 * PAD), Math.max(80, H - 2 * PAD)];
  if (!count) {
    const s = Math.min(w / fw, (h - DIM - NAME) / fh, MOST * FIRST);
    return { boxes: [{ x: round((W - fw * s) / 2), y: round((H - fh * s - DIM - NAME) / 2 + DIM), w: fw * s, h: fh * s }], rails: [], tips: "" };
  }
  const { s, columns, beside, grid, ...all } = best(count, size, w, h);
  const [left, top] = [(W - all.w) / 2, (H - all.h) / 2];
  const cell = Math.max(fw * s, WORD);
  const first = { w: fw * s * FIRST, h: fh * s * FIRST };
  const inner = all.w - RAIL;
  const box: Box = beside
    ? { ...first, x: left, y: top + (all.h - first.h - DIM - NAME) / 2 + DIM }
    : { ...first, x: left + RAIL + (inner - first.w) / 2, y: top + DIM };
  const start = beside ? { x: left + first.w + 2 * RAIL, y: top + (all.h - grid.h) / 2 } : { x: left + RAIL + (inner - grid.w) / 2, y: top + DIM + first.h + NAME };
  const trunk = round(beside ? left + first.w + RAIL : left);

  const boxes = [box];
  const buses: { y: number; to: number; drops: number[] }[] = [];
  for (let i = 0; i < count; i++) {
    const [column, row] = [i % columns, Math.floor(i / columns)];
    const x = start.x + column * (cell + GAP) + (cell - fw * s) / 2;
    const y = start.y + row * (DROP + fh * s + NAME + ROW);
    boxes.push({ x, y: y + DROP, w: fw * s, h: fh * s });
    const bus = (buses[row] ??= { y: round(y), to: 0, drops: [] });
    bus.to = round(x + (fw * s) / 2);
    bus.drops.push(bus.to);
  }
  const middle = round(box.y + box.h / 2);
  const ends = [middle, ...buses.map((b) => b.y)];
  return {
    boxes: boxes.map((b) => ({ x: round(b.x), y: round(b.y), w: b.w, h: b.h })),
    rails: [
      `M${round(beside ? box.x + box.w : box.x)} ${middle}H${trunk}M${trunk} ${Math.min(...ends)}V${Math.max(...ends)}`,
      ...buses.map((b) => `M${trunk} ${b.y}H${b.to}${b.drops.map((x) => `M${x} ${b.y}v${DROP - 5}`).join("")}`),
    ],
    tips: buses.flatMap((b) => b.drops.map((x) => `M${x - 3} ${b.y + DROP - 7}h6l-3 6.5Z`)).join(""),
  };
}
