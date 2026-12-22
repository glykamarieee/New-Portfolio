"use client";

import { useEffect, useRef } from "react";
import { readCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { useBin } from "@/lib/store/bin";
import { PaperBall } from "../icons/app-icons";

const COUNT = 16;
const GRAVITY = 2300;
/** Seconds of freedom before the paper goes home. */
const OUT = 2.3;
const HOME = 0.5;

/** Emptying the Trash works for about three seconds. */
export function Burst() {
  const from = useBin((s) => s.from);
  return from && <Paper from={from} />;
}

function Paper({ from }: { from: { x: number; y: number } }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { refill } = useBin.getState();
    if (readCalm()) {
      const wait = window.setTimeout(refill, 1400);
      return () => window.clearTimeout(wait);
    }
    const nodes = [...(box.current?.children ?? [])] as HTMLElement[];
    const [w, h] = [window.innerWidth, window.innerHeight];
    const reach = Math.min(1, w / 1100);
    const balls = nodes.map((node, i) => {
      const r = 13 + (i % 4) * 4;
      node.style.width = node.style.height = `${r * 2}px`;
      // Leans towards the middle of the screen, where there is room.
      const lean = from.x > w / 2 ? -1 : 1;
      return { node, r, x: from.x, y: from.y, vx: (lean * 420 + (Math.random() - 0.5) * 1100) * reach, vy: -(1000 + Math.random() * 850) * Math.min(1, h / 850), a: 0, va: (Math.random() - 0.5) * 900, back: OUT + i * 0.035, sx: 0, sy: 0 };
    });
    let frame = 0;
    let last = performance.now();
    let time = 0;
    let called = false;
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      time += dt;
      let flying = false;
      for (const b of balls) {
        if (time < b.back) {
          b.vy += GRAVITY * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.a += b.va * dt;
          if (b.y > h - b.r && b.vy > 0) {
            b.y = h - b.r;
            b.vy *= -0.56;
            b.vx *= 0.8;
            b.va *= 0.7;
          }
          if ((b.x < b.r && b.vx < 0) || (b.x > w - b.r && b.vx > 0)) b.vx *= -0.7;
          [b.sx, b.sy] = [b.x, b.y];
          flying = true;
          b.node.style.transform = `translate3d(${b.x - b.r}px,${b.y - b.r}px,0) rotate(${b.a}deg)`;
        } else {
          const t = Math.min(1, (time - b.back) / HOME);
          const e = t * t * (3 - 2 * t);
          // A hop on the way home, so it reads as going back in from above.
          const x = b.sx + (from.x - b.sx) * e;
          const y = b.sy + (from.y - b.sy) * e - Math.sin(Math.PI * t) * 170;
          b.node.style.transform = `translate3d(${x - b.r}px,${y - b.r}px,0) rotate(${b.a * (1 - e)}deg) scale(${1 - 0.55 * e})`;
          b.node.style.opacity = t === 1 ? "0" : "1";
          if (t < 1) flying = true;
          if (!called) {
            called = true;
            play("trash");
          }
        }
      }
      if (flying) frame = requestAnimationFrame(step);
      else refill();
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [from]);

  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[880] overflow-hidden">
      {Array.from({ length: COUNT }, (_, i) => (
        <span key={i} className="absolute left-0 top-0 [transform:translate3d(-99px,-99px,0)] will-change-transform">
          <PaperBall />
        </span>
      ))}
    </div>
  );
}
