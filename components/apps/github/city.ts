import { stepOf } from "@/lib/github";

export interface Day { date: string; count: number }
/** What to show in color, by day. The rest of the city goes quiet. */
export type Lit = Map<string, number> | null;
export interface Spot { day: Day; x: number; y: number }

type Rgb = [number, number, number];
type Point = [number, number];

interface Look { steps: Rgb[]; plot: Rgb; board: Rgb; edge: Rgb; street: string; ink: string; quiet: Rgb; tree: Rgb; trunk: string; shadow: string; crane: string; night: boolean }

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const LIGHT: Look = {
  steps: ["#84b4f2", "#4f8fe6", "#2366cb", "#0b4197"].map(rgb), plot: rgb("#dfe6ec"), board: rgb("#f7f9fb"), edge: rgb("#bcc8d3"), street: "rgb(120 138 156 / .5)",
  ink: "#4a5663", quiet: rgb("#cdd6de"), tree: rgb("#6fa382"), trunk: "#8a7460", shadow: "rgb(28 50 78 / .2)", crane: "#c98a1c", night: false,
};
const DARK: Look = {
  steps: ["#2a5490", "#3a74c4", "#5f9bec", "#a5ccff"].map(rgb), plot: rgb("#223040"), board: rgb("#192431"), edge: rgb("#0d151e"), street: "rgb(150 172 196 / .3)",
  ink: "#aab7c4", quiet: rgb("#36444f"), tree: rgb("#3c6b57"), trunk: "#4d4238", shadow: "rgb(0 0 0 / .34)", crane: "#e8b04a", night: true,
};

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Rgb;
const css = (c: Rgb, k = 1) => `rgb(${c.map((v) => Math.min(255, Math.round(v * k))).join(" ")})`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - (1 - t) ** 3;
/** The same number for the same plot, every time. */
const some = (n: number, seed: number) => {
  const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Points around the outside, in order. */
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

function inside(points: Point[], x: number, y: number): boolean {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = [points[i], points[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

/** One contribution is one floor. */
const FLOOR = 0.125;
const ALLEY = 0.45;
const AVENUE = 1.9;
/** Room for the title bar above the city, and for the buttons below it. */
const [ABOVE, BELOW] = [40, 46];
/** A narrow city starts below the heading, and the buttons take two lines. */
const NARROW = [132, 90];
const LEAN = Math.PI / 6;
const TURN = -0.4;

interface Plot { day: Day; x: number; z: number; week: number; id: number }

/**
 * A year of contributions as a model city. Every day is a plot, every
 * contribution is a floor. Seen from straight above it is the usual calendar of squares.
 */
export class City {
  #canvas: HTMLCanvasElement;
  #ctx: CanvasRenderingContext2D;
  #frame = 0;
  #last = 0;
  #w = 0;
  #h = 0;
  #look = LIGHT;
  #calm = false;
  #plots: Plot[] = [];
  #weeks: Day[][] = [];
  #nameOf: (date: string) => string = (date) => date;
  #months: { name: string; x: number; z: number }[] = [];
  #streets: { x: number; z: number }[] = [];
  #wide = 53;
  #deep = 7;
  /** How large words on the ground are, so they stay readable at any scale. */
  #sign = 0.8;
  #most = 1;
  #turn = TURN;
  #turnTo = TURN;
  #flat = 0;
  #flatTo = 0;
  #age = 0;
  #lit: Lit = null;
  #dim = 0;
  #over: Plot | null = null;
  #drag: { x: number; from: number; moved: boolean } | null = null;
  #onSpot: (spot: Spot | null) => void;
  // The camera, worked out once per frame.
  #c = 1;
  #s = 0;
  #st = 0.5;
  #ct = 0.8;
  #k = 20;
  #ox = 0;
  #oy = 0;

  constructor(canvas: HTMLCanvasElement, onSpot: (spot: Spot | null) => void) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext("2d")!;
    this.#onSpot = onSpot;
    canvas.addEventListener("pointerdown", this.#down);
    canvas.addEventListener("pointermove", this.#move);
    canvas.addEventListener("pointerup", this.#up);
    canvas.addEventListener("pointercancel", this.#up);
    canvas.addEventListener("pointerleave", this.#leave);
  }

  stop() {
    cancelAnimationFrame(this.#frame);
    this.#canvas.removeEventListener("pointerdown", this.#down);
    this.#canvas.removeEventListener("pointermove", this.#move);
    this.#canvas.removeEventListener("pointerup", this.#up);
    this.#canvas.removeEventListener("pointercancel", this.#up);
    this.#canvas.removeEventListener("pointerleave", this.#leave);
  }

  /** `nameOf` gives a date the short name of its month. */
  fill(weeks: Day[][], nameOf: (date: string) => string) {
    this.#weeks = weeks;
    this.#nameOf = nameOf;
    this.#most = Math.max(1, ...weeks.flat().map((d) => d.count));
    this.#plan();
    this.#wake();
  }

  /** The year is one long quarter. A narrow screen gets two, with the newest half in front. */
  #plan() {
    const weeks = this.#weeks;
    const fold = this.#narrow ? Math.floor(weeks.length / 2) : 0;
    const quarters = fold ? [weeks.slice(0, fold), weeks.slice(fold)] : [weeks];
    this.#plots = [];
    this.#months = [];
    this.#streets = [];
    this.#wide = 0;
    quarters.forEach((quarter, q) => {
      const z = q * (7 + AVENUE);
      const names = quarter.map((week) => this.#nameOf(week[0].date));
      let x = 0;
      quarter.forEach((week, i) => {
        const starts = names[i] !== names[i - 1];
        if (i && starts) {
          this.#streets.push({ x: x - 0.5 + ALLEY / 2, z });
          x += ALLEY;
        }
        // A month too short for its name goes without.
        if (starts && names[i] === names[Math.min(i + 2, names.length - 1)]) this.#months.push({ name: names[i], x: x - 0.42, z });
        const at = q * fold + i;
        week.forEach((day, d) => this.#plots.push({ day, x, z: z + d, week: at, id: at * 7 + d }));
        x += 1;
      });
      this.#wide = Math.max(this.#wide, x - 1);
    });
    this.#deep = quarters.length * (7 + AVENUE) - AVENUE;
  }

  get #narrow() {
    return this.#w < 560;
  }

  /** A narrow screen sees the city from its end, which leaves room for taller towers. */
  get #home() {
    return this.#narrow ? -0.92 : TURN;
  }

  size(w: number, h: number) {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const [before, folded] = [this.#home, this.#narrow];
    this.#w = w;
    if (this.#narrow !== folded) this.#plan();
    if (this.#turnTo === before && !this.#flatTo) this.#turnTo = this.#home;
    if (!this.#age) this.#turn = this.#turnTo;
    this.#h = h;
    this.#canvas.width = Math.round(w * ratio);
    this.#canvas.height = Math.round(h * ratio);
    this.#paint();
    this.#wake();
  }

  dress(night: boolean, calm: boolean) {
    this.#look = night ? DARK : LIGHT;
    this.#calm = calm;
    this.#wake();
  }

  lay(flat: boolean) {
    this.#flatTo = flat ? 1 : 0;
    this.#turnTo = flat ? 0 : this.#home;
    this.#wake();
  }

  light(lit: Lit) {
    if (lit) this.#lit = lit;
    this.#dimTo = lit ? 1 : 0;
    this.#wake();
  }
  #dimTo = 0;

  /** For the arrow keys. */
  spin(by: number) {
    if (this.#flatTo) return;
    this.#turnTo = clamp(this.#turnTo + by, -1.05, 1.05);
    this.#wake();
  }

  #wake() {
    if (this.#frame || !this.#w) return;
    this.#last = performance.now();
    this.#frame = requestAnimationFrame(this.#tick);
  }

  #tick = (now: number) => {
    const dt = Math.min(0.05, (now - this.#last) / 1000);
    this.#last = now;
    const near = (a: number, b: number, speed: number) => (this.#calm || Math.abs(b - a) < 0.0008 ? b : a + (b - a) * (1 - Math.exp(-dt * speed)));
    this.#turn = near(this.#turn, this.#turnTo, this.#drag ? 24 : 6);
    this.#flat = near(this.#flat, this.#flatTo, 6);
    this.#dim = near(this.#dim, this.#dimTo, 11);
    this.#age = this.#calm ? 9 : this.#age + dt;
    this.#paint();
    const moving = this.#age < 2.6 || this.#turn !== this.#turnTo || this.#flat !== this.#flatTo || this.#dim !== this.#dimTo;
    this.#frame = moving ? requestAnimationFrame(this.#tick) : 0;
  };

  #at(x: number, y: number, z: number): Point {
    const [dx, dz] = [x - this.#wide / 2, z - (this.#deep - 1) / 2];
    return [this.#ox + (dx * this.#c - dz * this.#s) * this.#k, this.#oy + (dx * this.#s + dz * this.#c) * this.#k * this.#st - y * this.#k * this.#ct];
  }

  #tall(p: Plot): number {
    return (0.05 + p.day.count * FLOOR * ease(clamp((this.#age - 0.15 - (p.week / this.#weeks.length) * 0.9) / 0.9, 0, 1))) * (1 - this.#flat);
  }

  /** Left, right, back and front of the board everything stands on. */
  get #board(): [number, number, number, number] {
    return [-1, this.#wide + 1, -0.95, this.#deep + 0.24 + this.#sign * 0.72];
  }

  #aim() {
    const lean = LEAN + (Math.PI / 2 - LEAN) * this.#flat;
    const [c, s, st, ct] = [Math.cos(this.#turn), Math.sin(this.#turn), Math.sin(lean), Math.cos(lean)];
    [this.#c, this.#s, this.#st, this.#ct] = [c, s, st, ct];
    const [above, below] = this.#narrow ? [Math.min(NARROW[0], this.#h * 0.29), Math.min(NARROW[1], this.#h * 0.2)] : [ABOVE + 60 * this.#flat, BELOW];
    const [w, h] = [this.#w, this.#h - above - below];
    // The size of the words changes how much has to fit, so this settles in two rounds.
    for (let round = 0; round < 2; round++) {
      let [left, right, top, bottom] = [0, 0, 0, 0];
      const see = (x: number, y: number, z: number) => {
        const [dx, dz] = [x - this.#wide / 2, z - (this.#deep - 1) / 2];
        const [px, py] = [dx * c - dz * s, (dx * s + dz * c) * st - y * ct];
        [left, right, top, bottom] = [Math.min(left, px), Math.max(right, px), Math.min(top, py), Math.max(bottom, py)];
      };
      const [l, r, t, b] = this.#board;
      for (const x of [l, r]) for (const z of [t, b]) for (const y of [0, this.#flat - 1]) see(x, y, z);
      for (const z of [1, this.#deep - 2]) see(-1.18 - this.#sign * 1.85, 0, z);
      for (const p of this.#plots) if (p.day.count) see(p.x, p.day.count * FLOOR, p.z);
      this.#k = Math.min((w - 28) / (right - left), (h - 12) / (bottom - top));
      this.#ox = w / 2 - ((left + right) / 2) * this.#k;
      this.#oy = above + h / 2 - ((top + bottom) / 2) * this.#k;
      this.#sign = clamp(14 / this.#k, 0.58, 1.25);
    }
  }

  #shape(points: Point[], fill: string) {
    const ctx = this.#ctx;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  /** Words painted on the ground. */
  #word(text: string, x: number, z: number, size: number, align: CanvasTextAlign) {
    const ctx = this.#ctx;
    const ratio = this.#canvas.width / this.#w;
    const q = (size / 20) * this.#k * ratio;
    const [px, py] = this.#at(x, 0, z);
    ctx.save();
    ctx.setTransform(this.#c * q, this.#s * this.#st * q, -this.#s * q, this.#c * this.#st * q, px * ratio, py * ratio);
    ctx.font = `600 20px ${getComputedStyle(this.#canvas).fontFamily}`;
    ctx.textAlign = align;
    ctx.fillStyle = this.#look.ink;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  #box(p: Plot, half: number, y0: number, y1: number, color: Rgb, windows: number) {
    const { night } = this.#look;
    const corner = (x: number, y: number, z: number) => this.#at(p.x + x * half, y, p.z + z * half);
    const side = night ? 0.62 : 0.9;
    // The light stands to the left of the viewer.
    const walls: [Point, Point, number][] = [];
    if (this.#c > 0.001 && this.#ct > 0.01) walls.push([[-1, 1], [1, 1], side * (0.86 - 0.16 * this.#s)]);
    if (this.#s > 0.001) walls.push([[1, 1], [1, -1], side * 0.68]);
    if (this.#s < -0.001) walls.push([[-1, -1], [-1, 1], side * 1.02]);
    for (const [a, b, k] of walls) {
      this.#shape([corner(a[0], y0, a[1]), corner(b[0], y0, b[1]), corner(b[0], y1, b[1]), corner(a[0], y1, a[1])], css(color, k));
      if (windows > 0.02 && y1 - y0 > FLOOR * 0.8) this.#windows(p, corner(a[0], 0, a[1]), corner(b[0], 0, b[1]), y0, y1, windows, a[0] + b[0] * 3);
    }
    this.#shape([corner(-1, y1, -1), corner(1, y1, -1), corner(1, y1, 1), corner(-1, y1, 1)], css(color, night ? 1 : 1.04));
  }

  #windows(p: Plot, a: Point, b: Point, y0: number, y1: number, alpha: number, seed: number) {
    const ctx = this.#ctx;
    const ratio = this.#canvas.width / this.#w;
    const high = this.#k * this.#ct;
    // On a small screen floors are thinner than a pixel, so one row stands for several.
    const each = Math.max(1, Math.ceil(2.3 / (FLOOR * high)));
    const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const across = wide < 7 ? 2 : wide < 12 ? 3 : 4;
    ctx.save();
    ctx.setTransform(((b[0] - a[0]) / across) * ratio, ((b[1] - a[1]) / across) * ratio, 0, -FLOOR * each * high * ratio, a[0] * ratio, a[1] * ratio);
    const [from, to] = [Math.round(y0 / FLOOR / each), Math.floor((y1 - 0.02) / FLOOR / each)];
    for (let f = from; f < to; f++)
      for (let i = 0; i < across; i++) {
        const on = some(p.id * 31 + f * 7 + i, seed) > 0.42;
        ctx.fillStyle = this.#look.night ? (on ? "#ffdc96" : "#0e1a29") : "#ffffff";
        ctx.globalAlpha = alpha * (this.#look.night ? (on ? 0.92 : 0.5) : on ? 0.66 : 0.3);
        ctx.fillRect(i + 0.2, f + 0.36, 0.6, 0.46);
      }
    ctx.restore();
  }

  #trees(p: Plot, alpha: number) {
    const n = Math.floor(some(p.id, 1) * 4);
    const ctx = this.#ctx;
    const { tree, trunk } = this.#look;
    ctx.globalAlpha = alpha;
    const spots = Array.from({ length: n }, (_, i) => [p.x + (some(p.id, i + 2) - 0.5) * 0.56, p.z + (some(p.id, i + 6) - 0.5) * 0.56, 0.11 + some(p.id, i + 9) * 0.08] as const);
    spots.sort((a, b) => a[0] * this.#s + a[1] * this.#c - (b[0] * this.#s + b[1] * this.#c));
    for (const [x, z, r] of spots) {
      const [gx, gy] = this.#at(x, 0, z);
      const [tx, ty] = this.#at(x, r * 2.1, z);
      ctx.strokeStyle = trunk;
      ctx.lineWidth = Math.max(0.8, this.#k * 0.04);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      for (const [dx, dy, k, size] of [[0, 0, 0.82, 1], [-0.22, -0.2, 1.1, 0.68]]) {
        ctx.beginPath();
        ctx.arc(tx + dx * r * this.#k, ty + dy * r * this.#k, r * size * this.#k, 0, 7);
        ctx.fillStyle = css(tree, k);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Today is still being built. */
  #crane(p: Plot, high: number, alpha: number) {
    const ctx = this.#ctx;
    const y = high + 1.15;
    const line = (points: [number, number, number][], width: number) => {
      ctx.beginPath();
      points.forEach(([x, h, z], i) => {
        const [px, py] = this.#at(p.x + x, h, p.z + z);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      });
      ctx.lineWidth = Math.max(0.8, width * this.#k);
      ctx.stroke();
    };
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = this.#look.crane;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const foot = 0.44;
    line([[foot, 0, 0.44], [foot, y, 0.44]], 0.09);
    line([[foot + 0.5, y, 0.44], [foot - 1.5, y, 0.44]], 0.07);
    line([[foot + 0.5, y, 0.44], [foot, y + 0.42, 0.44], [foot - 1.5, y, 0.44]], 0.025);
    line([[foot + 0.5, y, 0.44], [foot + 0.5, y - 0.22, 0.44]], 0.15);
    line([[foot - 1.05, y, 0.44], [foot - 1.05, y - 0.5, 0.44]], 0.025);
    ctx.restore();
  }

  #paint() {
    if (!this.#w) return;
    const ctx = this.#ctx;
    const look = this.#look;
    const ratio = this.#canvas.width / this.#w;
    this.#aim();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, this.#w, this.#h);
    const up = 1 - this.#flat;

    // The board it all stands on.
    const [l, r, t, b] = this.#board;
    const deep = 0.5 * up;
    if (up > 0.01) {
      ctx.globalAlpha = up;
      // Many faint layers make a soft edge.
      for (let grow = 1.5; grow > 0; grow -= 0.1) this.#shape([this.#at(l - grow, -deep - 0.15, b + grow), this.#at(r + grow, -deep - 0.15, b + grow), this.#at(r + grow, -deep - 0.15, t - grow), this.#at(l - grow, -deep - 0.15, t - grow)], "rgb(10 24 40 / .014)");
      this.#shape([this.#at(l, 0, b), this.#at(r, 0, b), this.#at(r, -deep, b), this.#at(l, -deep, b)], css(look.edge));
      const x = this.#s > 0 ? r : l;
      this.#shape([this.#at(x, 0, b), this.#at(x, 0, t), this.#at(x, -deep, t), this.#at(x, -deep, b)], css(look.edge, 0.86));
      this.#shape([this.#at(l, 0, t), this.#at(r, 0, t), this.#at(r, 0, b), this.#at(l, 0, b)], css(look.board));
      ctx.strokeStyle = look.street;
      ctx.lineWidth = Math.max(0.7, this.#k * 0.035);
      ctx.setLineDash([this.#k * 0.2, this.#k * 0.2]);
      for (const { x, z } of this.#streets) {
        ctx.beginPath();
        ctx.moveTo(...this.#at(x, 0, z - 0.5));
        ctx.lineTo(...this.#at(x, 0, z + 6.5));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    for (const { name, x, z } of this.#months) this.#word(name, x, z + 6.7 + this.#sign, this.#sign, "left");
    const small = this.#sign * 0.86;
    for (let z = 0; z < this.#deep; z += 7 + AVENUE) ["Mon", "Wed", "Fri"].forEach((name, i) => this.#word(name, -1.18, z + i * 2 + 1 + small * 0.4, small, "right"));

    const half = 0.4 + 0.03 * this.#flat;
    const drawn = this.#plots.map((p) => ({ p, y: this.#tall(p), near: p.x * this.#s + p.z * this.#c })).sort((a, b) => a.near - b.near);
    for (const { p } of drawn) {
      if (p.day.count && !this.#flat) continue;
      this.#shape([this.#at(p.x - half, 0, p.z - half), this.#at(p.x + half, 0, p.z - half), this.#at(p.x + half, 0, p.z + half), this.#at(p.x - half, 0, p.z + half)], css(look.plot));
    }

    if (up > 0.01) {
      // The lamp stays where it is while the model turns, so shadows swing round.
      const [vx, vz] = [0.62, -0.16];
      const [lx, lz] = [vx * this.#c + vz * this.#s, -vx * this.#s + vz * this.#c];
      ctx.save();
      ctx.beginPath();
      [[l, t], [r, t], [r, b], [l, b]].forEach(([x, z], i) => (i ? ctx.lineTo(...this.#at(x, 0, z)) : ctx.moveTo(...this.#at(x, 0, z))));
      ctx.clip();
      ctx.beginPath();
      for (const { p, y } of drawn) {
        if (!p.day.count) continue;
        const ground = [0, y * 0.8].flatMap((k) => [[-half, -half], [half, -half], [half, half], [-half, half]].map(([x, z]) => this.#at(p.x + x + lx * k, 0, p.z + z + lz * k)));
        hull(ground).forEach(([x, y2], i) => (i ? ctx.lineTo(x, y2) : ctx.moveTo(x, y2)));
        ctx.closePath();
      }
      ctx.globalAlpha = up;
      ctx.fillStyle = look.shadow;
      ctx.fill();
      ctx.restore();
    }

    const today = this.#plots[this.#plots.length - 1];
    for (const { p, y } of drawn) {
      const lit = this.#dim ? (this.#lit?.get(p.day.date) ?? 0) : p.day.count;
      if (!p.day.count) {
        if (up > 0.02) this.#trees(p, up * (1 - this.#dim * 0.62));
      } else {
        const own = look.steps[stepOf(p.day.count, this.#most) - 1];
        const over = p === this.#over;
        const color = over ? mix(own, [255, 255, 255], 0.22) : own;
        const still = mix(color, look.quiet, this.#dim);
        const cut = lit >= p.day.count ? y : (y * lit) / p.day.count;
        const glass = up * up;
        if (cut > 0.001 || this.#flat > 0.5) this.#box(p, half, 0, this.#flat > 0.5 ? y : cut, this.#flat > 0.5 && !lit ? still : color, lit ? glass : glass * (1 - this.#dim * 0.8));
        if (y - cut > 0.001 && this.#flat <= 0.5) this.#box(p, half, cut, y, still, glass * (1 - this.#dim * 0.8));
        if (over) {
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = look.night ? "#ffffff" : "#0b2a55";
          ctx.lineJoin = "round";
          ctx.beginPath();
          [[-half, -half], [half, -half], [half, half], [-half, half]].forEach(([x, z], i) => (i ? ctx.lineTo(...this.#at(p.x + x, y, p.z + z)) : ctx.moveTo(...this.#at(p.x + x, y, p.z + z))));
          ctx.closePath();
          ctx.stroke();
        }
      }
      if (p === today && up > 0.02) this.#crane(p, y, up * clamp(this.#age - 1.4, 0, 1));
    }
  }

  #find(x: number, y: number): Plot | null {
    const half = 0.44;
    const order = [...this.#plots].sort((a, b) => b.x * this.#s + b.z * this.#c - (a.x * this.#s + a.z * this.#c));
    return order.find((p) => inside(hull([0, this.#tall(p)].flatMap((h) => [[-half, -half], [half, -half], [half, half], [-half, half]].map(([dx, dz]) => this.#at(p.x + dx, h, p.z + dz)))), x, y)) ?? null;
  }

  #point(e: PointerEvent) {
    const box = this.#canvas.getBoundingClientRect();
    const found = this.#find(((e.clientX - box.left) / box.width) * this.#w, ((e.clientY - box.top) / box.height) * this.#h);
    if (found === this.#over) return;
    this.#over = found;
    const [x, y] = found ? this.#at(found.x, this.#tall(found), found.z) : [0, 0];
    this.#onSpot(found && { day: found.day, x, y });
    this.#paint();
  }

  #down = (e: PointerEvent) => {
    if (e.button || this.#flatTo) return;
    this.#drag = { x: e.clientX, from: this.#turnTo, moved: false };
  };

  #move = (e: PointerEvent) => {
    const drag = this.#drag;
    if (!drag) return this.#point(e);
    const by = e.clientX - drag.x;
    if (!drag.moved && Math.abs(by) < 4) return;
    if (!drag.moved) {
      drag.moved = true;
      this.#canvas.setPointerCapture(e.pointerId);
      this.#leave();
    }
    this.#turnTo = clamp(drag.from - by * 0.0055, -1.05, 1.05);
    this.#wake();
  };

  #up = (e: PointerEvent) => {
    const drag = this.#drag;
    this.#drag = null;
    if (!drag?.moved && e.type === "pointerup") this.#point(e);
  };

  #leave = () => {
    if (!this.#over) return;
    this.#over = null;
    this.#onSpot(null);
    this.#paint();
  };
}
