"use client";

import { motion, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, type PointerEvent } from "react";
import { useCalm } from "@/lib/hooks";
import { ACCENTS, useSettings, type Accent, type SettingsState } from "@/lib/store/settings";
import { Glyph, type GlyphName } from "../../icons/glyphs";
import { Slider } from "../../ui/bits";
import { Choice, Group, Row, stage } from "./parts";

type Look = SettingsState["appearance"];
/** Where the line between day and night stops for each choice. */
const STOPS: Record<Look, number> = { light: 0.945, auto: 0.5, dark: 0.055 };
const LOOKS: { id: Look; name: string; glyph: GlyphName }[] = [
  { id: "light", name: "Light", glyph: "sun" },
  { id: "auto", name: "Auto", glyph: "reload" },
  { id: "dark", name: "Dark", glyph: "moon" },
];
const ACCENT_FILL: Record<Accent, string> = { blue: "#0a63e0", purple: "#8a3fc4", pink: "#c72a6d", red: "#cf2b2b", orange: "#b4540a", green: "#1c7d3a", graphite: "#5c5e66" };

export function Appearance() {
  const s = useSettings();
  return (
    <>
      <DayAndNight />
      <section className="rounded-[14px] bg-window-2 p-4 shadow-[inset_0_0_0_0.5px_var(--hairline)]">
        <h3 className="font-medium">Accent color</h3>
        <div role="radiogroup" aria-label="Accent color" className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(64px,1fr))] gap-2">
          {ACCENTS.map((a) => {
            const name = a[0].toUpperCase() + a.slice(1);
            return (
              <Choice key={a} label={name} checked={s.accent === a} onPick={() => s.set({ accent: a })} className="rounded-[10px]">
                {/* A paint chip: the color, then its name on the white strip. */}
                <span className="block overflow-hidden rounded-[10px] bg-white text-[#1d1d1f] shadow-[0_0_0_.5px_rgb(0_0_0/.16),0_1px_2px_rgb(0_0_0/.1)] transition-[translate,box-shadow] duration-300 ease-out group-hover:-translate-y-0.5 group-aria-checked:-translate-y-1.5 group-aria-checked:shadow-[0_0_0_.5px_rgb(0_0_0/.16),0_12px_18px_-8px_rgb(0_0_0/.45)]">
                  <span className="grid h-[50px] place-items-center text-white" style={{ background: ACCENT_FILL[a] }}>
                    <span className="scale-50 opacity-0 transition-[scale,opacity] duration-200 group-aria-checked:scale-100 group-aria-checked:opacity-100"><Glyph name="check" size={20} /></span>
                  </span>
                  <span className="block truncate px-1 py-1.5 text-2xs font-medium">{name}</span>
                </span>
              </Choice>
            );
          })}
        </div>
      </section>
      <Group>
        <Row label="Brightness">
          <div className="flex w-[260px] max-w-full items-center gap-2.5 phone:w-full text-label-2">
            <Glyph name="sun" size={14} />
            <Slider label="Brightness" min={40} value={s.brightness} text={`${s.brightness} percent`} onChange={(brightness) => s.set({ brightness })} />
            <Glyph name="sun" size={21} />
          </div>
        </Row>
      </Group>
    </>
  );
}

/** One place at two times. The line between them is the setting: pull it to day, to night, or leave it between. */
function DayAndNight() {
  const { appearance, set } = useSettings();
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null);
  const pulling = useRef(false);
  const at = useSpring(STOPS[appearance], { stiffness: 130, damping: 21 });
  const night = useTransform(at, (v) => `polygon(${v * 100 + 5}% 0, 100% 0, 100% 100%, ${v * 100 - 5}% 100%)`);
  const x1 = useTransform(at, (v) => v * 100 + 5);
  const x2 = useTransform(at, (v) => v * 100 - 5);
  const left = useTransform(at, (v) => `${v * 100}%`);

  useEffect(() => {
    if (calm) at.jump(STOPS[appearance]);
    else at.set(STOPS[appearance]);
  }, [appearance, at, calm]);

  const pull = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (r && pulling.current) at.jump(Math.min(0.96, Math.max(0.04, (e.clientX - r.left) / r.width)));
  };
  const drop = () => {
    if (!pulling.current) return;
    pulling.current = false;
    const v = at.get();
    const look: Look = v > 0.7 ? "light" : v < 0.3 ? "dark" : "auto";
    if (look === appearance) at.set(STOPS[look]);
    else set({ appearance: look });
  };
  return (
    <div
      ref={box}
      onPointerDown={(e) => {
        pulling.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        pull(e);
      }}
      onPointerMove={pull}
      onPointerUp={drop}
      onPointerCancel={drop}
      className={`h-[256px] cursor-ew-resize touch-pan-y select-none phone:h-[230px] ${stage}`}
    >
      <Image src="/wallpapers/bridge-day.webp" alt="" fill sizes="640px" loading="eager" draggable={false} className="object-cover object-[50%_58%]" />
      <motion.div className="absolute inset-0" style={{ clipPath: night }}>
        <Image src="/wallpapers/bridge-night.webp" alt="" fill sizes="640px" draggable={false} className="object-cover object-[50%_58%]" />
      </motion.div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
        <motion.line x1={x1} x2={x2} y1="0" y2="100" stroke="#fff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <motion.span aria-hidden="true" style={{ left }} className="absolute top-1/2 grid size-[38px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#1d1d1f] shadow-[0_2px_10px_rgb(0_0_0/.4)]">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7.5 5.5 3 10l4.5 4.5M12.5 5.5 17 10l-4.5 4.5" /></svg>
      </motion.span>
      <div role="radiogroup" aria-label="Appearance" onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-3 left-1/2 flex -translate-x-1/2 cursor-default rounded-full bg-[rgb(18_22_28/.62)] p-1 text-white shadow-[inset_0_0_0_.5px_rgb(255_255_255/.28)] backdrop-blur-md">
        {LOOKS.map((l) => (
          <button key={l.id} type="button" role="radio" aria-checked={appearance === l.id} onClick={() => set({ appearance: l.id })} className="flex min-h-[32px] items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 aria-checked:bg-white aria-checked:text-[#17191c] touch:min-h-[42px]">
            <Glyph name={l.glyph} size={15} />
            {l.name}
          </button>
        ))}
      </div>
      <span className="sr-only">Auto follows your device.</span>
    </div>
  );
}
