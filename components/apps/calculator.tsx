"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { copyText } from "@/lib/actions";
import { canClearEntry, press, show, START } from "@/lib/calculator";
import { useMenus } from "@/lib/store/ui";
import { useWindow } from "../system/window-context";

type Look = "digit" | "tool" | "op";
const KEYS: [key: string, face: string, name: string, look: Look][] = [
  ["clear", "AC", "AC, all clear", "tool"], ["sign", "\u00b1", "Change sign", "tool"], ["%", "%", "Percent", "tool"], ["/", "\u00f7", "Divide", "op"],
  ["7", "7", "7", "digit"], ["8", "8", "8", "digit"], ["9", "9", "9", "digit"], ["*", "\u00d7", "Multiply", "op"],
  ["4", "4", "4", "digit"], ["5", "5", "5", "digit"], ["6", "6", "6", "digit"], ["-", "\u2212", "Subtract", "op"],
  ["1", "1", "1", "digit"], ["2", "2", "2", "digit"], ["3", "3", "3", "digit"], ["+", "+", "Add", "op"],
  ["0", "0", "0", "digit"], [".", ".", "Decimal point", "digit"], ["=", "=", "Equals", "op"],
];
const TYPED: Record<string, string> = { Enter: "=", Backspace: "back", Delete: "clear", x: "*", X: "*", ",": ".", c: "clear" };
const looks: Record<Look, string> = {
  digit: "bg-window shadow-control dark:bg-[#55575e]",
  tool: "bg-fill-2",
  op: "bg-accent text-white",
};

export default function Calculator() {
  const { id, setTitle, active } = useWindow();
  const [calc, setCalc] = useState(START);
  const [hit, setHit] = useState<string | null>(null);
  const timer = useRef(0);
  const text = show(calc.screen);
  const waiting = calc.after === "op" ? calc.waiting.at(-1)?.op : undefined;

  const enter = (key: string) => setCalc((c) => press(c, key));

  useEffect(() => setTitle("Calculator"), [setTitle]);
  useMenus(id, () => [{ title: "Edit", items: [{ label: "Copy", run: () => void copyText(calc.screen) }] }], [calc.screen]);

  const typed = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const on = e.target as HTMLElement;
    // Leave typing in other fields alone, and let a focused key press itself.
    if (on.closest("input, textarea") || (on.closest("button") && (e.key === "Enter" || e.key === " "))) return;
    const key = TYPED[e.key] ?? e.key;
    if (key !== "back" && !KEYS.some(([k]) => k === key)) return;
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
    <div className="flex h-full flex-col bg-window-2">
      <div data-drag className="lights-gap flex h-[36px] flex-none phone:h-[52px]" />
      <output aria-live="polite" aria-label="Result" data-drag className="tnum block truncate px-5 pb-3 pt-1 text-right font-light leading-[1.15] tracking-[-0.02em]" style={{ fontSize: Math.min(46, 420 / Math.max(9, text.length)) }}>
        {text}
      </output>
      <div role="group" aria-label="Keys" className="grid min-h-0 flex-1 grid-cols-4 grid-rows-5 gap-[7px] px-3 pb-3 phone:mx-auto phone:w-full phone:max-w-[400px] phone:flex-none phone:auto-rows-[72px] phone:grid-rows-none phone:gap-3 phone:px-5 phone:pt-6">
        {KEYS.map(([key, face, name, look]) => (
          <button
            key={key}
            type="button"
            aria-label={key === "clear" && canClearEntry(calc) ? "C, clear" : name}
            aria-pressed={look === "op" && key !== "=" ? waiting === key : undefined}
            // Keeps the keyboard with the window, so Enter still means equals.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => enter(key)}
            className={`rounded-[10px] text-lg outline-offset-1 transition-[filter] duration-100 hover:brightness-[0.97] active:brightness-[0.85] dark:hover:brightness-110 phone:rounded-[20px] phone:text-[26px] ${looks[look]} ${key === "0" ? "col-span-2" : ""} ${hit === key ? "!brightness-[0.85]" : ""} ${waiting === key ? "ring-2 ring-inset ring-white/80" : ""}`}
          >
            {key === "clear" && canClearEntry(calc) ? "C" : face}
          </button>
        ))}
      </div>
    </div>
  );
}
