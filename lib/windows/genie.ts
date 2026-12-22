import type { Rect } from "./geometry";

/**
 * The genie effect. The window is copied into thin horizontal strips, and each
 * strip is bent with a 3D matrix so together they follow a curved funnel into
 * the Dock. Only transforms change from frame to frame.
 */

const DURATION = 340;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

type Drawable = HTMLCanvasElement | HTMLVideoElement;

/** Copies the window, leaving out what is scrolled or clipped out of sight. */
function copyVisible(source: HTMLElement): { copy: HTMLElement; pictures: Drawable[]; nodes: number } {
  const frame = source.getBoundingClientRect();
  const copy = source.cloneNode(true) as HTMLElement;
  const pictures: Drawable[] = [];
  let nodes = 0;

  const visit = (from: Element, to: Element) => {
    for (let i = 0; i < from.children.length; i++) {
      const a = from.children[i];
      const b = to.children[i];
      if (!b) return;
      nodes++;
      const r = a.getBoundingClientRect();
      const away = r.bottom <= frame.top || r.top >= frame.bottom || r.right <= frame.left || r.left >= frame.right;
      if (away && r.height > 0 && a instanceof HTMLElement && b instanceof HTMLElement) {
        b.replaceChildren();
        b.style.cssText += `;box-sizing:border-box;flex:none;min-width:0;width:${r.width}px;height:${r.height}px`;
        continue;
      }
      if (a instanceof HTMLCanvasElement) pictures.push(a);
      else if (a instanceof HTMLVideoElement) {
        const still = document.createElement("canvas");
        still.className = a.className;
        still.style.cssText = `width:${a.clientWidth}px;height:${a.clientHeight}px`;
        b.replaceWith(still);
        pictures.push(a);
      } else if (a instanceof HTMLTextAreaElement) b.textContent = a.value;
      else if (a instanceof HTMLInputElement) b.setAttribute("value", a.value);
      if (a.scrollTop || a.scrollLeft) (b as HTMLElement).dataset.scroll = `${a.scrollTop},${a.scrollLeft}`;
      if (a.children.length) visit(a, b);
    }
  };
  visit(source, copy);
  return { copy, pictures, nodes };
}

function paint(copy: HTMLElement, pictures: Drawable[]) {
  copy.querySelectorAll<HTMLElement>("[data-scroll]").forEach((el) => {
    [el.scrollTop, el.scrollLeft] = (el.dataset.scroll ?? "0,0").split(",").map(Number);
  });
  copy.querySelectorAll("canvas").forEach((canvas, i) => {
    const from = pictures[i];
    if (!from) return;
    const video = from instanceof HTMLVideoElement;
    canvas.width = video ? from.videoWidth : from.width;
    canvas.height = video ? from.videoHeight : from.height;
    if (canvas.width && canvas.height) canvas.getContext("2d")?.drawImage(from, 0, 0);
  });
}

/** Bends a w × h strip onto a trapezoid with level top and bottom edges. */
function bend(w: number, h: number, y0: number, l0: number, r0: number, y1: number, l1: number, r1: number): string {
  const top = Math.max(0.5, r0 - l0);
  const bottom = Math.max(0.5, r1 - l1);
  const depth = top / bottom;
  const n = [top / w, 0, 0, 0, (l1 * depth - l0) / h, (y1 * depth - y0) / h, 0, (depth - 1) / h, 0, 0, 1, 0, l0, y0, 0, 1];
  return `matrix3d(${n.map((v) => v.toFixed(6)).join(",")})`;
}

export function genie(source: HTMLElement, icon: Rect, restore: boolean): Promise<void> {
  const root = document.querySelector<HTMLElement>("[data-genie]");
  const box = source.getBoundingClientRect();
  if (!root || !box.width || !box.height) return Promise.resolve();

  const { copy, pictures, nodes } = copyVisible(source);
  copy.style.cssText = "position:absolute;inset:auto;left:0;margin:0;transform:none;opacity:1;visibility:visible;box-shadow:none";
  copy.style.width = `${box.width}px`;
  copy.style.height = `${box.height}px`;

  // Busy windows get fewer strips, so the first frame stays quick.
  const count = Math.round(Math.min(26, Math.max(7, 15000 / (nodes + 1))));
  const strip = box.height / count;
  const stage = document.createElement("div");
  stage.style.cssText = "position:absolute;inset:0";
  const strips = Array.from({ length: count }, (_, i) => {
    const el = document.createElement("div");
    el.style.cssText = `position:absolute;left:0;top:0;width:${box.width}px;height:${strip + 1}px;overflow:hidden;transform-origin:0 0;will-change:transform`;
    const slice = i === count - 1 ? copy : (copy.cloneNode(true) as HTMLElement);
    slice.style.top = `${-i * strip}px`;
    el.append(slice);
    stage.append(el);
    return el;
  });
  root.append(stage);
  strips.forEach((el) => paint(el, pictures));

  const middle = icon.x + icon.w / 2;
  const mouth = icon.w * 0.72;
  const goal = icon.y + icon.h * 0.45;

  const draw = (p: number) => {
    const pull = smooth(clamp(p / 0.46));
    const slide = smooth(clamp((p - 0.16) / 0.84));
    const top = lerp(box.top, goal, slide);
    const bottom = lerp(box.bottom, goal + 6, pull);
    const at = (v: number) => {
      const y = lerp(top, bottom, v);
      const t = pull * smooth(clamp((y - box.top) / Math.max(1, goal - box.top)));
      return [y, lerp(box.left, middle - mouth / 2, t), lerp(box.right, middle + mouth / 2, t)] as const;
    };
    strips.forEach((el, i) => {
      const [y0, l0, r0] = at(i / count);
      const [y1, l1, r1] = at((i + 1) / count);
      // Each strip is a pixel taller than its share, to hide the seams.
      const over = 1 / strip;
      el.style.transform = bend(box.width, strip + 1, y0, l0, r0, y1 + (y1 - y0) * over, l1 + (l1 - l0) * over, r1 + (r1 - r0) * over);
    });
    stage.style.opacity = String(p > 0.9 ? (1 - p) * 10 : 1);
  };

  return new Promise((resolve) => {
    draw(restore ? 1 : 0);
    let begun = 0;
    const step = (now: number) => {
      begun ||= now;
      const t = clamp((now - begun) / DURATION);
      draw(restore ? 1 - t : t);
      if (t < 1) requestAnimationFrame(step);
      else {
        stage.remove();
        resolve();
      }
    };
    requestAnimationFrame(step);
  });
}
