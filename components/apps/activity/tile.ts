export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Fills a box with one tile for each weight. Areas follow the weights, and the
 * tiles stay as close to square as they can. Give the largest weight first.
 */
export function tile(weights: number[], box: Box): Box[] {
  const unit = (box.w * box.h) / weights.reduce((sum, n) => sum + n, 0);
  const out: Box[] = [];
  let { x, y, w, h } = box;
  while (out.length < weights.length) {
    const side = Math.min(w, h);
    let row: number[] = [];
    let sum = 0;
    let shape = Infinity;
    for (const weight of weights.slice(out.length)) {
      const next = [...row, weight * unit];
      const total = sum + weight * unit;
      const stretch = Math.max((side * side * Math.max(...next)) / total ** 2, total ** 2 / (side * side * Math.min(...next)));
      if (stretch > shape) break;
      [row, sum, shape] = [next, total, stretch];
    }
    const thick = sum / side;
    let along = 0;
    for (const area of row) {
      const long = area / thick;
      out.push(w >= h ? { x, y: y + along, w: thick, h: long } : { x: x + along, y, w: long, h: thick });
      along += long;
    }
    if (w >= h) [x, w] = [x + thick, w - thick];
    else [y, h] = [y + thick, h - thick];
  }
  return out;
}
