"use client";

import { useEffect, useRef } from "react";
import { useCalm } from "@/lib/hooks";

type V3 = [number, number, number];
interface Quad { at: V3[]; n: V3; color: V3 }

const TAU = Math.PI * 2;
const [ROUND, TUBE] = [44, 20];
const DOUGH: V3 = [214, 156, 92];
const ICING: V3 = [232, 128, 152];
const SPRINKLES = ["#ffffff", "#f7cf4d", "#5cc3c7", "#d8433b"];

const ring = (u: number, v: number, r: number): V3 => [(1 + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (1 + r * Math.cos(v)) * Math.sin(u)];
/** The icing drips a little lower in some places. */
const iced = (u: number, v: number) => Math.sin(v) > -0.02 + 0.16 * Math.sin(u * 5) + 0.09 * Math.sin(u * 8 + 1);

const quads: Quad[] = Array.from({ length: ROUND * TUBE }, (_, i) => {
  const [a, b] = [Math.floor(i / TUBE), i % TUBE];
  const [u0, u1, v0, v1] = [(a / ROUND) * TAU, ((a + 1) / ROUND) * TAU, (b / TUBE) * TAU, ((b + 1) / TUBE) * TAU];
  const [u, v] = [(u0 + u1) / 2, (v0 + v1) / 2];
  const top = iced(u, v);
  const r = top ? 0.5 : 0.455;
  return { at: [ring(u0, v0, r), ring(u1, v0, r), ring(u1, v1, r), ring(u0, v1, r)], n: [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)], color: top ? ICING : DOUGH };
});
const some = (n: number) => {
  const v = Math.sin(n * 91.7) * 43758.5453;
  return v - Math.floor(v);
};
const sprinkles = Array.from({ length: 64 }, (_, i) => {
  const [u, v, turn] = [some(i + 1) * TAU, 0.55 + some(i + 80) * 2.05, some(i + 160) * TAU];
  const near = 0.045;
  return { a: ring(u - Math.cos(turn) * near, v - Math.sin(turn) * near * 2, 0.515), b: ring(u + Math.cos(turn) * near, v + Math.sin(turn) * near * 2, 0.515), n: [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)] as V3, color: SPRINKLES[i % 4] };
});

/** Everyone's first model. Half of it shows the wires underneath. */
export function Donut() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const calm = useCalm();

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let [yaw, pitch, split, goal, frame, last] = [0.5, 0.62, 0.42, 0.42, 0, 0];
    let grab: { x: number; y: number } | null = null;

    const paint = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!w) return;
      if (el.width !== Math.round(w * ratio)) [el.width, el.height] = [Math.round(w * ratio), Math.round(h * ratio)];
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      const turn = ([x, y, z]: V3): V3 => {
        const [rx, rz] = [x * cy - z * sy, x * sy + z * cy];
        return [rx, y * cp - rz * sp, y * sp + rz * cp];
      };
      const size = Math.min(w / 3.5, h / 2.55);
      const place = (p: V3): [number, number, number] => {
        const [x, y, z] = turn(p);
        const k = (size * 7) / (7 - z);
        return [w / 2 + x * k, h * 0.5 - y * k, z];
      };
      const line = (a: V3, b: V3, color: string, width = 1) => {
        const [p, q] = [place(a), place(b)];
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(q[0], q[1]);
        ctx.stroke();
      };
      ctx.fillStyle = "#393939";
      ctx.fillRect(0, 0, w, h);
      for (let i = -8; i <= 8; i++) {
        if (!i) continue;
        line([i / 2, -0.47, -4], [i / 2, -0.47, 4], "#464646");
        line([-4, -0.47, i / 2], [4, -0.47, i / 2], "#464646");
      }
      line([-4, -0.47, 0], [4, -0.47, 0], "#8d4148", 1.4);
      line([0, -0.47, -4], [0, -0.47, 4], "#5e7f38", 1.4);

      const drawn = quads.map((q) => ({ q, p: q.at.map(place), n: turn(q.n) })).sort((a, b) => a.p[0][2] + a.p[2][2] - b.p[0][2] - b.p[2][2]);
      const cut = w * split;
      const trace = (p: [number, number, number][]) => {
        ctx.beginPath();
        p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
      };
      ctx.save();
      ctx.beginPath();
      ctx.rect(cut, 0, w - cut, h);
      ctx.clip();
      ctx.lineWidth = 0.8;
      for (const { q, p, n } of drawn) {
        if (n[2] < -0.25) continue;
        const lit = 0.42 + 0.62 * Math.max(0, n[0] * -0.42 + n[1] * 0.72 + n[2] * 0.55);
        const shine = q.color === ICING ? Math.max(0, n[0] * -0.3 + n[1] * 0.62 + n[2] * 0.72) ** 26 * 90 : 0;
        ctx.fillStyle = ctx.strokeStyle = `rgb(${q.color.map((c) => Math.min(255, Math.round(c * lit + shine))).join(" ")})`;
        trace(p);
        ctx.fill();
        ctx.stroke();
      }
      ctx.lineCap = "round";
      ctx.lineWidth = size * 0.052;
      for (const s of sprinkles) {
        if (turn(s.n)[2] < 0.12) continue;
        const [a, b] = [place(s.a), place(s.b)];
        ctx.strokeStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, cut, h);
      ctx.clip();
      ctx.lineWidth = 0.7;
      for (const { p, n } of drawn) {
        ctx.strokeStyle = n[2] > 0 ? "rgb(255 255 255 / .62)" : "rgb(255 255 255 / .16)";
        trace(p);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#f08a24";
      ctx.fillRect(cut - 0.75, 0, 1.5, h);

      // Which way is up.
      const axes: [V3, string, string][] = [[[1, 0, 0], "#e5616c", "X"], [[0, 0, 1], "#8bbf3f", "Y"], [[0, 1, 0], "#4d8fe0", "Z"]];
      const [gx, gy] = [w - 30, 30];
      ctx.font = "700 9px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const [axis, color, name] of axes.map((a) => ({ a, z: turn(a[0])[2] })).sort((a, b) => a.z - b.z).map(({ a }) => a)) {
        const [x, y] = turn(axis);
        ctx.strokeStyle = ctx.fillStyle = color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + x * 15, gy - y * 15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(gx + x * 16, gy - y * 16, 6, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#16181a";
        ctx.fillText(name, gx + x * 16, gy - y * 16 + 0.5);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!grab && !calm) yaw += dt * 0.55;
      split += (goal - split) * (calm ? 1 : 1 - Math.exp(-dt * 9));
      paint();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (calm) requestAnimationFrame(tick0);
      else frame = requestAnimationFrame(tick);
    };
    const tick0 = () => {
      split = goal;
      paint();
    };
    const down = (e: PointerEvent) => {
      grab = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (grab) {
        yaw -= (e.clientX - grab.x) * 0.011;
        if (e.pointerType === "mouse") pitch = Math.min(1.45, Math.max(-0.4, pitch + (e.clientY - grab.y) * 0.009));
        grab = { x: e.clientX, y: e.clientY };
      } else goal = Math.min(0.94, Math.max(0.06, (e.clientX - el.getBoundingClientRect().left) / el.clientWidth));
      if (calm) wake();
    };
    const up = () => (grab = null);
    const leave = () => {
      goal = 0.42;
      if (calm) wake();
    };
    // Nothing turns while the window is put away.
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? wake() : cancelAnimationFrame(frame)));
    seen.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
    };
  }, [calm]);

  return <canvas ref={canvas} role="img" aria-label="A turning 3D donut, half of it shown as wires" className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing" />;
}
