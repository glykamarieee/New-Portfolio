export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The desktop a window can live in. `top` is the menu bar, `bottom` the Dock. */
export interface Area {
  w: number;
  h: number;
  top: number;
  bottom: number;
}

export type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

export const MENU_BAR = 28;
/** How much of the title bar always stays on screen. */
export const KEEP_X = 110;
export const TITLE_BAR = 36;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

/** Fits a window to the desktop and keeps its title bar within reach. */
export function clampRect(r: Rect, area: Area): Rect {
  const w = Math.min(r.w, area.w);
  const h = Math.min(r.h, area.h - area.top);
  return {
    w,
    h,
    x: clamp(r.x, KEEP_X - w, area.w - KEEP_X),
    y: clamp(r.y, area.top, area.h - area.bottom - TITLE_BAR),
  };
}

export function resizeRect(start: Rect, edge: Edge, dx: number, dy: number, min: [number, number], area: Area): Rect {
  let { x, y, w, h } = start;
  if (edge.includes("e")) w = clamp(start.w + dx, min[0], area.w - start.x);
  if (edge.includes("s")) h = clamp(start.h + dy, min[1], area.h - start.y);
  if (edge.includes("w")) {
    w = clamp(start.w - dx, min[0], start.x + start.w);
    x = start.x + start.w - w;
  }
  if (edge.includes("n")) {
    h = clamp(start.h - dy, min[1], start.y + start.h - area.top);
    y = start.y + start.h - h;
  }
  return { x, y, w, h };
}

/** Centered, a little high, stepping down and right for each open window. */
export function placeRect(size: [number, number], area: Area, open: number): Rect {
  const roomH = area.h - area.top - area.bottom;
  const w = Math.min(size[0], area.w - 24);
  const h = Math.min(size[1], roomH - 16);
  const step = (open % 6) * 26;
  const x = (area.w - w) / 2 + step - 40 * Math.min(1, open);
  const y = area.top + Math.max(8, (roomH - h) * 0.42) + step - 20 * Math.min(1, open);
  return clampRect(
    { w, h, x: Math.round(clamp(x, 8, area.w - w - 8)), y: Math.round(clamp(y, area.top + 6, area.top + roomH - h)) },
    area,
  );
}

export const zoomRect = (area: Area): Rect => ({
  x: 0,
  y: area.top,
  w: area.w,
  h: area.h - area.top - area.bottom,
});

export function tileRect(side: "left" | "right", area: Area): Rect {
  const full = zoomRect(area);
  const w = Math.floor(full.w / 2);
  return { ...full, w, x: side === "left" ? 0 : full.w - w };
}
