import { MENU_BAR } from "./windows/geometry";

export interface Spot {
  x: number;
  y: number;
}
interface Names {
  projects: string[];
  about: string;
  resume: string;
  bin: string;
}

/** The space one desktop icon takes, with its name under it. */
export const CELL = { w: 128, h: 126 };
/** Two icons in one column need this much between their tops. */
const ROW = 112;
/** The sticky note every visitor starts with. It is larger where it is used with a finger. */
export const FIRST_NOTE = { x: 24, y: 48, mouse: { w: 236, h: 231 }, touch: { w: 272, h: 296 } };

/** The space the big title takes in the middle of the desktop, with the line under it. */
export function titleBox(vw: number, vh: number) {
  const size = Math.max(72, Math.min(240, vw * 0.133, vh * 0.28));
  const middle = vh * 0.44;
  return { left: vw / 2 - size * 1.91, right: vw / 2 + size * 1.93, top: middle - size * 0.56, bottom: middle + size * 0.41 + 32 };
}

/** A loose scatter of the desktop icons that covers neither the title, the first note nor another icon. */
export function scatter(vw: number, vh: number, dock: number, note: { w: number; h: number }, ids: Names): Record<string, Spot> {
  const spots: Record<string, Spot> = {};
  const { projects, about, resume, bin } = ids;
  const floor = vh - dock - 18 - CELL.h;
  const wobble = [0, 13, -11, 8, -15, 10, -6, 14];
  const gaps = Math.max(1, projects.length - 1);

  if (vh > vw) {
    const pitch = projects.length > 1 ? (vw - 72 - CELL.w) / gaps : 0;
    const top = vh * 0.56;
    projects.forEach((id, i) => (spots[id] = { x: 36 + i * pitch, y: top + (i % 2) * 64 + wobble[i % 8] }));
    spots[about] = { x: 44, y: Math.min(floor, top + 214) };
    spots[resume] = { x: 172, y: Math.min(floor, top + 226) };
    spots[bin] = { x: vw - CELL.w - 40, y: floor };
    return spots;
  }

  // The projects zigzag down the right side.
  const word = Math.min(250, vw * 0.14, vh * 0.29) * 3.4;
  const spread = Math.max(84, Math.min(250, (vw - word) / 2 - 32 - CELL.w));
  let [inner, outer] = [vw - CELL.w - 26 - spread * 0.86, vw - CELL.w - 26 - spread * 0.14];
  let sway = 1;
  if (outer - inner < 118) {
    // Too narrow for that: two straight columns share the space beside the title.
    const from = titleBox(vw, vh).right - 13;
    const free = vw - CELL.w + 8 - from;
    const pitch = Math.max(104, Math.min(150, free * 0.86));
    inner = from + Math.max(0, free - pitch) / 2;
    outer = inner + pitch;
    sway = 0.2;
  }
  // On a low screen the bin moves over, to leave the whole height to the projects.
  const least = (ROW / 2) * gaps;
  const low = floor - ROW - least < MENU_BAR + 4;
  const end = low ? floor : floor - ROW - 4;
  const top = Math.max(MENU_BAR + 4, Math.min(174, vh * 0.2, end - least));
  const step = Math.min(106, (end - top) / gaps);
  projects.forEach((id, i) => (spots[id] = { x: (i % 2 ? outer : inner) - wobble[i % 8] * sway, y: top + i * step }));
  spots[bin] = { x: low ? inner - ROW : vw - CELL.w - (sway < 1 ? 20 : 40), y: floor };

  // The other two go under the note: one below the other, or side by side where that does not fit.
  const under = Math.max(Math.min(336, vh * 0.42), FIRST_NOTE.y + note.h);
  if (under + ROW <= floor) {
    spots[about] = { x: 34, y: under };
    spots[resume] = { x: 48, y: Math.min(under + 134, floor) };
  } else {
    const beside = under > floor ? FIRST_NOTE.x + note.w : 26;
    const y = Math.min(floor, (under + floor) / 2);
    spots[about] = { x: beside, y };
    spots[resume] = { x: beside + ROW, y };
  }
  return spots;
}
