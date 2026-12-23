"use client";

import { motion, useAnimationFrame, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import type { AppId } from "@/lib/apps";
import { useCalm } from "@/lib/hooks";
import { useDesktop } from "@/lib/store/desktop";
import { useSettings } from "@/lib/store/settings";
import { AppIcon } from "../../icons/app-icons";
import { useSize, useWindow } from "../../system/window-context";
import { Button, Slider, Switch } from "../../ui/bits";
import { Group, Row, stage } from "./parts";

const SHOWN: AppId[] = ["finder", "messages", "notes", "safari", "calendar", "photos", "vscode", "settings"];
const GROW = 0.62;
/** How much an icon grows at a distance from the pointer: the same curve as the real Dock. */
const bell = (distance: number, reach: number) => (Math.abs(distance) < reach ? Math.cos((distance / reach) * (Math.PI / 2)) ** 2 : 0);

export function DockPage() {
  const s = useSettings();
  const { shell } = useWindow();
  return (
    <>
      <Shelf />
      <Group note="Icons get smaller by themselves when the window is too narrow for all of them.">
        <Row label="Size">
          <div className="flex w-[280px] max-w-full items-center gap-3 phone:w-full">
            <AppIcon id="finder" size={18} />
            <Slider label="Dock size" min={36} max={68} value={s.dockSize} text={`${s.dockSize} pixels`} onChange={(dockSize) => s.set({ dockSize })} />
            <AppIcon id="finder" size={30} />
          </div>
        </Row>
        <Row label="Magnification" note={shell === "desktop" ? "Icons grow as the pointer comes near" : "Works with a mouse or trackpad"}>
          <Switch label="Magnification" checked={s.magnify} onChange={(magnify) => s.set({ magnify })} />
        </Row>
      </Group>
      <Group>
        <Row label="Desktop icons" note="Lines them up again if you moved them">
          <Button onClick={() => useDesktop.getState().cleanUp()}>Clean up</Button>
        </Row>
      </Group>
    </>
  );
}

/** A piece of the Dock at its real size, with the magnification curve drawn over it. */
function Shelf() {
  const { wallpaper, dockSize: size, magnify } = useSettings();
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const own = useRef(false);
  const at = useMotionValue(0);
  const gap = Math.max(3, Math.round(size * 0.1));
  const count = Math.min(SHOWN.length, Math.max(3, Math.floor((w - 60) / ((size + gap) * 1.14))));
  const width = count * size + (count - 1) * gap;
  const reach = (size + gap) * 2.7;
  const on = magnify && !calm;
  const goal = useMotionValue(on ? 1 : 0);
  const amount = useSpring(goal, { stiffness: 220, damping: 26 });

  useEffect(() => goal.set(on ? 1 : 0), [goal, on]);
  // Until someone points at it, a slow wave shows what the switch does.
  useAnimationFrame((time) => {
    if (on && !own.current) at.set(width / 2 + Math.sin(time / 1500) * width * 0.44);
  });
  const x = useTransform(at, (v) => w / 2 - width / 2 + v);
  const curve = `M${-reach} 0 ${Array.from({ length: 41 }, (_, i) => -reach + (i / 40) * reach * 2).map((d) => `L${d.toFixed(1)} ${(-bell(d, reach) * size * GROW).toFixed(1)}`).join(" ")}`;
  return (
    <div
      ref={box}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        own.current = true;
        at.set(e.clientX - e.currentTarget.getBoundingClientRect().left - (w / 2 - width / 2));
      }}
      onPointerLeave={() => (own.current = false)}
      className={`h-[216px] ${stage}`}
      aria-hidden="true"
    >
      <div data-wall={wallpaper} className="absolute inset-0" />
      {w > 0 && (
        <>
          <svg className="absolute inset-0 size-full overflow-visible" fill="none">
            <motion.g style={{ x, y: 216 - 14 - 12 - size - 8, opacity: amount }}>
              <path d={curve} stroke="var(--accent-text)" strokeWidth="2" strokeLinecap="round" />
              <path d={`M0 ${-size * GROW}V${size + 6}`} stroke="var(--accent-text)" strokeWidth="1" strokeDasharray="3 4" opacity=".7" />
              <circle cy={-size * GROW} r="4.5" fill="var(--window)" stroke="var(--accent-text)" strokeWidth="2" />
            </motion.g>
          </svg>
          <div className="absolute inset-x-0 bottom-[14px] flex justify-center">
            <div className="flex items-end rounded-[22px] bg-[var(--dock)] px-3 pb-3 pt-[9px] shadow-menu backdrop-blur-xl backdrop-saturate-150" style={{ gap, height: size + 21 }}>
              {SHOWN.slice(0, count).map((id, i) => <Icon key={id} id={id} size={size} center={i * (size + gap) + size / 2} at={at} amount={amount} reach={reach} />)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Icon({ id, size, center, at, amount, reach }: { id: AppId; size: number; center: number; at: MotionValue<number>; amount: MotionValue<number>; reach: number }) {
  const width = useTransform([at, amount], ([v, a]: number[]) => size * (1 + GROW * bell(v - center, reach) * a));
  return (
    <motion.span className="block flex-none" style={{ width, height: width }}>
      <AppIcon id={id} size="100%" />
    </motion.span>
  );
}
