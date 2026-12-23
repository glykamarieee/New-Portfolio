"use client";

import { useEffect, useRef } from "react";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";

const COLS = 104;
const ROWS = 65;
/** The size of one character. */
const CW = 2.95;
const CH = 4.7;
const RAMP = " .:;i1tfLCG0O8B@";
const HAIR = "|/!l1\\";
/** How far the letters step aside for the pointer. */
const REACH = 38;

interface Letter {
  x: number;
  y: number;
  char: string;
  color: string;
  /** When it appears, in milliseconds. */
  born: number;
  dx: number;
  dy: number;
}

/** The portrait, drawn with letters. They move out of the way of the pointer. */
export function Drawing() {
  const calm = useCalm();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const pen = el?.getContext("2d");
    if (!el || !pen) return;
    const sharp = Math.min(3, window.devicePixelRatio || 1);
    el.width = COLS * CW * sharp;
    el.height = ROWS * CH * sharp;
    // Light letters on a dark screen need the opposite order of light and dark.
    const onDark = (getComputedStyle(el).color.match(/\d+/g) ?? []).slice(0, 3).reduce((sum, n) => sum + Number(n), 0) > 380;

    let letters: Letter[] = [];
    let start = 0;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;

    const draw = (now: number) => {
      start ||= now;
      const age = calm ? Infinity : now - start;
      let busy = false;
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      pen.clearRect(0, 0, COLS * CW, ROWS * CH);
      pen.font = `600 ${CH * 1.2}px ui-monospace, "SF Mono", Menlo, "Cascadia Mono", Consolas, monospace`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      for (const letter of letters) {
        if (age < letter.born) {
          busy = true;
          continue;
        }
        let char = letter.char;
        if (age - letter.born < 240) {
          char = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))];
          busy = true;
        }
        let tx = 0;
        let ty = 0;
        if (pointer) {
          const ax = letter.x - pointer.x;
          const ay = letter.y - pointer.y;
          const far = Math.hypot(ax, ay) || 1;
          if (far < REACH) {
            const push = (1 - far / REACH) ** 1.4 * 17;
            tx = (ax / far) * push;
            ty = (ay / far) * push;
          }
        }
        letter.dx += (tx - letter.dx) * 0.2;
        letter.dy += (ty - letter.dy) * 0.2;
        if (Math.abs(tx - letter.dx) + Math.abs(ty - letter.dy) > 0.06) busy = true;
        pen.fillStyle = letter.color;
        pen.fillText(char, letter.x + letter.dx, letter.y + letter.dy);
      }
      frame = busy ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => (frame ||= requestAnimationFrame(draw));

    const picture = new window.Image();
    picture.onload = () => {
      const small = document.createElement("canvas");
      small.width = COLS;
      small.height = ROWS;
      const read = small.getContext("2d");
      if (!read) return;
      read.imageSmoothingQuality = "high";
      read.drawImage(picture, 0, 0, COLS, ROWS);
      const { data } = read.getImageData(0, 0, COLS, ROWS);
      letters = [];
      for (let i = 0; i < COLS * ROWS; i++) {
        const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
        if (a < 120) continue;
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const chance = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1;
        const light = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
        const deep = light < 0.17;
        const show = onDark ? light : 1 - light;
        const char = deep && onDark ? HAIR[Math.floor(chance * HAIR.length)] : RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(show ** (onDark ? 0.5 : 0.9) * (RAMP.length - 1))))];
        const lift = (n: number, base: number) => Math.round(deep && onDark ? base * (0.42 + light * 2.6 + chance * 0.2) : Math.min(255, onDark ? n * 1.06 + 22 : n * 0.86));
        letters.push({ x: (col + 0.5) * CW, y: (row + 0.5) * CH, char, color: `rgb(${lift(r, 104)} ${lift(g, 110)} ${lift(b, 124)})`, born: row * 13 + chance * 220, dx: 0, dy: 0 });
      }
      wake();
    };
    picture.src = "/media/portraits/portrait-cut.webp";

    const move = (e: PointerEvent) => {
      if (calm || e.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      pointer = { x: ((e.clientX - box.left) / box.width) * COLS * CW, y: ((e.clientY - box.top) / box.height) * ROWS * CH };
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      picture.onload = null;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [calm]);

  return <canvas ref={canvas} role="img" aria-label={`${site.profile.firstName}'s portrait, drawn with letters`} className="flex-none" style={{ width: COLS * CW, height: ROWS * CH }} />;
}
