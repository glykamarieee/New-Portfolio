"use client";

import { animate, AnimatePresence, motion, useMotionValue } from "motion/react";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { copyText } from "@/lib/actions";
import { canClearEntry, press, print, show, START, type Line } from "@/lib/calculator";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { useMenus } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Lcd } from "./calculator/lcd";

type Look = "digit" | "tool" | "op" | "equals" | "clear";
const KEYS: [key: string, face: string, name: string, look: Look][] = [
  ["clear", "AC", "AC, all clear", "clear"], ["sign", "\u00b1", "Change sign", "tool"], ["%", "%", "Percent", "tool"], ["/", "\u00f7", "Divide", "op"],
  ["7", "7", "7", "digit"], ["8", "8", "8", "digit"], ["9", "9", "9", "digit"], ["*", "\u00d7", "Multiply", "op"],
  ["4", "4", "4", "digit"], ["5", "5", "5", "digit"], ["6", "6", "6", "digit"], ["-", "\u2212", "Subtract", "op"],
  ["1", "1", "1", "digit"], ["2", "2", "2", "digit"], ["3", "3", "3", "digit"], ["+", "+", "Add", "op"],
  ["0", "0", "0", "digit"], [".", ".", "Decimal point", "digit"], ["back", "", "Delete the last digit", "digit"], ["=", "=", "Equals", "equals"],
];
const TYPED: Record<string, string> = { Enter: "=", Backspace: "back", Delete: "clear", x: "*", X: "*", ",": ".", c: "clear" };
const COLORS: Record<Look, [face: string, ink: string]> = {
  digit: ["#3a3735", "#ffffff"],
  tool: ["#5d5550", "#ffffff"],
  op: ["#7a5138", "#ffffff"],
  equals: ["#f1bf2f", "#231b05"],
  clear: ["#a5392b", "#ffffff"],
};
const LINE = 21;

export default function Calculator() {
  const { id, setTitle, active, shell } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const flat = shell === "phone" && w > h;
  /** Too little paper to stack its two buttons beside it. */
  const low = shell === "phone" && !flat && h < 530;
  const [{ calc, tape, roll }, set] = useState<{ calc: typeof START; tape: Line[]; roll: number }>({ calc: START, tape: [], roll: 0 });
  const [hit, setHit] = useState<string | null>(null);
  const timer = useRef(0);
  const text = show(calc.screen);
  const waiting = calc.after === "op" ? calc.waiting.at(-1)?.op : undefined;

  const enter = (key: string) =>
    set((s) => {
      const next = press(s.calc, key);
      return { ...s, calc: next, tape: print(s.tape, s.calc, key, next).slice(-80) };
    });
  const tear = () => {
    play("trash");
    set((s) => ({ ...s, tape: [], roll: s.roll + 1 }));
  };
  const written = tape.map((line) => (line.kind === "clear" ? "-----" : `${line.text} ${line.mark}`.trim())).join("\n");

  useEffect(() => setTitle("Calculator"), [setTitle]);
  useMenus(
    id,
    () => [
      { title: "Edit", items: [{ label: "Copy", run: () => void copyText(calc.screen) }, { label: "Copy Paper Tape", disabled: tape.length === 0, run: () => void copyText(written) }] },
      { title: "Paper", items: [{ label: "Tear Off", disabled: tape.length === 0, run: tear }] },
    ],
    [calc.screen, tape],
  );

  const typed = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const on = e.target as HTMLElement;
    // Leave typing in other fields alone, and let a focused key press itself.
    if (on.closest("input, textarea") || (on.closest("button") && (e.key === "Enter" || e.key === " "))) return;
    const key = TYPED[e.key] ?? e.key;
    if (!KEYS.some(([k]) => k === key)) return;
    e.preventDefault();
    enter(key);
    setHit(key);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHit(null), 110);
  });
  useEffect(() => {
    if (!active) return;
    window.addEventListener("keydown", typed);
    return () => {
      window.removeEventListener("keydown", typed);
      window.clearTimeout(timer.current);
    };
  }, [active]);

  return (
    <div ref={box} className={`flex h-full overflow-hidden bg-[#ddd8cb] dark:bg-[#33302c] ${flat ? "" : "flex-col"}`}>
      <div data-drag className="relative min-h-0 min-w-0 flex-1">
        <div className={`absolute inset-y-0 left-[76px] right-[20px] ${low ? "phone:left-[132px]" : "phone:left-[84px]"} phone:right-[28px]`}>
          <AnimatePresence initial={false}>
            <Paper key={roll} tape={tape} />
          </AnimatePresence>
        </div>
        <div className={`absolute left-[18px] flex gap-1.5 phone:left-[22px] ${low ? "bottom-[9px]" : "bottom-[14px] flex-col"}`}>
          <Tool label="Copy the paper tape" glyph="copy" disabled={tape.length === 0} onClick={() => void copyText(written)} />
          <Tool label="Tear off the paper" glyph="cut" disabled={tape.length === 0} onClick={tear} />
        </div>
      </div>

      <div className={`relative flex-none bg-[linear-gradient(180deg,#322f2d,#1f1d1c_16%,#191817)] ${flat ? "flex w-[54%] flex-col rounded-l-[20px] px-5 pb-3 pt-4 shadow-[-10px_0_20px_-8px_rgb(0_0_0/.5)]" : "rounded-t-[20px] px-[17px] pb-[18px] pt-[22px] shadow-[inset_0_1px_0_rgb(255_255_255/.22),0_-10px_20px_-8px_rgb(0_0_0/.5)] phone:mx-auto phone:w-full phone:max-w-[440px] phone:px-6 phone:pb-7"}`}>
        {!flat && <i aria-hidden="true" className={`absolute left-[70px] right-[14px] top-[7px] h-[5px] rounded-full bg-[#050505] shadow-[0_1px_0_rgb(255_255_255/.16)] ${low ? "phone:left-[126px]" : "phone:left-[78px]"} phone:right-[22px]`} />}
        <output aria-live="polite" aria-label="Result" className="relative block rounded-[7px] bg-[linear-gradient(180deg,#a5b097,#b7c2a8_30%,#bcc6ae)] px-2.5 pb-[7px] pt-[15px] text-[#1c2218] shadow-[inset_0_3px_7px_rgb(0_0_0/.5),0_1px_0_rgb(255_255_255/.14)]">
          <span className="sr-only">{text}</span>
          <span aria-hidden="true" className="absolute left-3 top-[3px] text-[11px] font-bold leading-none">
            {KEYS.find(([k]) => k === calc.waiting.at(-1)?.op)?.[1]}
          </span>
          <Lcd text={text} className={`block w-full ${flat ? "max-h-[38px]" : ""}`} />
        </output>
        <div role="group" aria-label="Keys" className={flat ? "mt-3 grid min-h-0 flex-1 grid-cols-4 gap-[8px]" : "mt-[15px] grid grid-cols-4 justify-items-center gap-[10px] phone:gap-[min(14px,1.7dvh)]"}>
          {KEYS.map(([key, face, name, look]) => {
            const [color, ink] = COLORS[look];
            const entry = key === "clear" && canClearEntry(calc);
            return (
              <button
                key={key}
                type="button"
                aria-label={entry ? "C, clear" : name}
                aria-pressed={look === "op" ? waiting === key : undefined}
                data-hit={hit === key || undefined}
                // Keeps the keyboard with the window, so Enter still means equals.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => enter(key)}
                className={`grid place-items-center rounded-full text-[21px] font-medium leading-none ${flat ? "min-h-0 w-full" : "aspect-square w-[54px] phone:w-[min(74px,8.3dvh)] phone:text-[min(27px,3.4dvh)]"} shadow-[0_3px_4px_rgb(0_0_0/.65),0_0_0_1.5px_#0c0b0b,inset_0_1px_0_rgb(255_255_255/.2)] outline-offset-[3px] transition-[scale,filter] duration-100 hover:brightness-[1.12] active:scale-[0.94] active:brightness-90 data-[hit]:scale-[0.94] data-[hit]:brightness-90`}
                style={{ color: ink, background: `radial-gradient(circle at 50% 22%, color-mix(in srgb, ${color}, white 20%), ${color} 62%, color-mix(in srgb, ${color}, black 20%))`, outlineColor: "#f1bf2f" }}
              >
                {key === "back" ? <Glyph name="left" size={19} /> : entry ? "C" : face}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Tool({ label, glyph, disabled, onClick }: { label: string; glyph: "copy" | "cut"; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid size-[34px] place-items-center rounded-full bg-black/10 text-[#2f2b25] hover:bg-black/[0.17] disabled:opacity-45 dark:bg-white/10 dark:text-[#ece7dc] dark:hover:bg-white/[0.18] touch:size-[44px]">
      <Glyph name={glyph} size={17} />
    </button>
  );
}

/** The paper comes up out of the slot, one line for every key that prints. */
function Paper({ tape }: { tape: Line[] }) {
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const seen = useRef(0);
  const last = tape.at(-1)?.id ?? 0;

  useLayoutEffect(() => {
    const added = last - seen.current;
    seen.current = last;
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
    if (added <= 0 || calm) return;
    const feed = animate(y, [added * LINE, 0], { duration: 0.09 * added + 0.05, ease: "linear" });
    return () => feed.stop();
  }, [last, calm, y]);

  return (
    <motion.div className="absolute inset-0" exit={calm ? { opacity: 0 } : { y: "-105%", x: 26, rotate: 9, transition: { duration: 0.45, ease: [0.5, 0, 0.9, 0.5] } }}>
      <div ref={box} className="no-bar flex size-full flex-col overflow-y-auto overflow-x-hidden">
        <motion.ol
          aria-label="Paper tape"
          className="torn selectable mt-auto flex-none bg-[#fdfcf7] px-3.5 pb-[7px] pt-[17px] font-mono text-[12.5px] text-[#2a2926] shadow-[0_0_0_0.5px_rgb(0_0_0/.12)] dark:bg-[#ece8dd]"
          style={{ y }}
        >
          {tape.map((line) => (
            <li key={line.id} className="flex items-center justify-end gap-2.5" style={{ height: LINE }}>
              {line.kind === "clear" ? (
                <span className="w-full border-t border-dashed border-current/50" aria-label="Cleared" />
              ) : (
                <>
                  <span className={`min-w-0 truncate ${line.kind === "sum" ? "border-t border-current pt-px text-[14px] font-bold" : ""} ${line.text.startsWith("\u2212") ? "text-[#b3261e]" : ""}`}>{line.text}</span>
                  <span className="w-[9px] flex-none text-center">{line.kind === "sum" ? "*" : line.mark}</span>
                </>
              )}
            </li>
          ))}
          {tape.length === 0 && <li className="grid h-[42px] place-items-center text-center font-sans text-xs text-[#5e5b53]">Your sums print here</li>}
        </motion.ol>
      </div>
    </motion.div>
  );
}
