import type { Rect } from "./geometry";

/**
 * The genie: a window pours into its Dock icon through a funnel, or back out.
 *
 * Only the window itself is moved, never a copy of it. In every frame one
 * perspective matrix narrows it toward the icon, and one outline bends its sides
 * into the curve of the funnel, so a busy window is as smooth as an empty one.
 */

const DURATION = 480;
/** Points along each side of the outline. */
const STEPS = 18;
/** How many times wider the top may be than the mouth. */
const TAPER = 5;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** What the window looks like at `p`, from 0 (open) to 1 (inside the icon). */
export function funnel(box: Rect, icon: Rect, p: number): { transform: string; clipPath: string } {
  const middle = icon.x + icon.w / 2;
  const goal = icon.y + icon.h * 0.5;
  // First the lower edge is drawn into the icon, then the rest slides down after it.
  const pull = smooth(clamp(p / 0.5));
  const slide = smooth(clamp((p - 0.2) / 0.8));
  const top = lerp(box.y, goal, slide);
  const bottom = Math.max(top + 1, lerp(box.y + box.h, goal + 8, pull));
  const reach = Math.max(1, goal - box.y);
  // Nearly straight, with a soft bend at both ends, so the sides squeeze the window and hardly cut it.
  const bend = (y: number) => {
    const t = clamp((y - box.y) / reach);
    return pull * lerp(t, smooth(t), 0.4);
  };
  // The mouth is never much narrower than the top, or the top would be stretched out of shape.
  const slim = icon.w * 0.66;
  const mouth = Math.max(slim, lerp(box.w, slim, bend(top)) / TAPER);
  const sides = (y: number) => {
    const t = bend(y);
    return [lerp(box.x, middle - mouth / 2, t), lerp(box.x + box.w, middle + mouth / 2, t)] as const;
  };

  // The straight sides that the matrix can make.
  const [l0, r0] = sides(top);
  const [l1, r1] = sides(bottom);

  const depth = (r0 - l0) / (r1 - l1);
  const { w, h } = box;
  const [x, y] = [l0 - box.x, top - box.y];
  const [x1, y1] = [l1 - box.x, bottom - box.y];
  const m = [(r0 - l0) / w, 0, 0, 0, (x1 * depth - x) / h, (y1 * depth - y) / h, 0, (depth - 1) / h, 0, 0, 1, 0, x, y, 0, 1];

  // The outline is written in the window's own measure, so the matrix is undone for each point.
  const room = 70 * (1 - clamp(p * 7));
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const at = lerp(top, bottom, i / STEPS);
    const down = (at - top) / (bottom * depth - top - at * (depth - 1));
    const t = (at - top) / (bottom - top);
    const [ql, qr] = [lerp(l0, l1, t), lerp(r0, r1, t)];
    const [cl, cr] = sides(at);
    const yy = down * h + (i === 0 ? -room : i === STEPS ? room : 0);
    left.push(`${(clamp((cl - ql) / (qr - ql)) * w - room).toFixed(1)}px ${yy.toFixed(1)}px`);
    right.push(`${(clamp((cr - ql) / (qr - ql)) * w + room).toFixed(1)}px ${yy.toFixed(1)}px`);
  }
  return { transform: `matrix3d(${m.map((n) => n.toFixed(7)).join(",")})`, clipPath: `polygon(${[...left, ...right.reverse()].join(",")})` };
}

interface Run {
  /** 1 goes into the Dock, -1 comes back out. */
  way: 1 | -1;
  done: Promise<void>;
}
const running = new WeakMap<HTMLElement, Run>();

/** Pressed again halfway, the window turns around from where it is. */
export function toDock(window: HTMLElement, icon: Rect, restore: boolean): Promise<void> {
  const way = restore ? -1 : 1;
  const before = running.get(window);
  if (before) {
    before.way = way;
    return before.done;
  }
  const box = window.getBoundingClientRect();
  if (!box.width || !box.height) return Promise.resolve();
  const from: Rect = { x: box.x, y: box.y, w: box.width, h: box.height };

  const { style } = window;
  const kept = { transform: style.transform, origin: style.transformOrigin };
  window.dataset.moving = "";
  style.willChange = "transform, clip-path, opacity";
  style.transformOrigin = "0 0";

  const run = { way } as Run;
  running.set(window, run);
  run.done = new Promise((resolve) => {
    let p = restore ? 1 : 0;
    let last = 0;
    const draw = () => {
      const { transform, clipPath } = funnel(from, icon, p);
      style.transform = transform;
      style.clipPath = clipPath;
      style.opacity = String(clamp((1 - p) * 12));
    };
    const step = (now: number) => {
      // The first frame can be long, so no frame counts for more than two.
      p = clamp(p + (run.way * (last ? Math.min(34, now - last) : 0)) / DURATION);
      last = now;
      draw();
      if (run.way > 0 ? p < 1 : p > 0) return void requestAnimationFrame(step);
      running.delete(window);
      resolve();
      style.transform = kept.transform;
      style.transformOrigin = kept.origin;
      style.clipPath = style.opacity = style.willChange = "";
      delete window.dataset.moving;
    };
    draw();
    requestAnimationFrame(step);
  });
  return run.done;
}
