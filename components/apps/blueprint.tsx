"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { copyText, openApp } from "@/lib/actions";
import { kindOf, kinds, letterOf, newPlan, partsOf, WHEN, type Plan } from "@/lib/blueprint";
import { useMounted } from "@/lib/hooks";
import { leaveLetter } from "@/lib/mail";
import { useMenus } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Swipe } from "../ui/swipe";
import { PAPER, PENCIL, Sheet } from "./blueprint/sheet";

const KEY = "gm.plan";
const isKind = (id: unknown) => kinds.some((k) => k.id === id);

/** The plan this visitor left here, if it still makes sense. */
function load(): Plan {
  const plan = newPlan();
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "") as Partial<Plan>;
    for (const field of ["project", "from"] as const) if (typeof saved[field] === "string") plan[field] = saved[field].slice(0, 80);
    if (WHEN.some((w) => w === saved.when)) plan.when = saved.when!;
    if (isKind(saved.kind)) plan.kind = saved.kind!;
    for (const kind of kinds) {
      const picked = saved.picked?.[kind.id];
      if (Array.isArray(picked)) plan.picked[kind.id] = kind.parts.filter((p) => picked.includes(p.id)).map((p) => p.id);
    }
  } catch {}
  return plan;
}

/** A client picks the parts of a project, sees them drawn, and sends the plan as a letter. */
export default function Blueprint() {
  const { id, params, setParams, setTitle, shell } = useWindow();
  const [kept, setPlan] = useState(load);
  const [near, setNear] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const wide = w >= 740 && h >= 440;
  const phone = shell === "phone";

  const plan: Plan = isKind(params.item) ? { ...kept, kind: params.item! } : kept;
  const kind = kindOf(plan);
  const parts = partsOf(plan);
  const picked = plan.picked[kind.id] ?? [];

  useEffect(() => setTitle("Blueprint"), [setTitle]);
  useEffect(() => sessionStorage.setItem(KEY, JSON.stringify(kept)), [kept]);

  const change = (part: Partial<Plan>) => setPlan((was) => ({ ...was, ...part }));
  const turn = (to: string) => {
    setNear("");
    change({ kind: to });
    setParams({ item: to });
  };
  const pick = (list: string[]) => setPlan((was) => ({ ...was, kind: kind.id, picked: { ...was.picked, [kind.id]: list } }));
  const toggle = (part: string) => pick(picked.includes(part) ? picked.filter((p) => p !== part) : [...picked, part]);
  const send = (from?: Element) => {
    leaveLetter(letterOf(plan));
    openApp("mail", undefined, from);
  };

  useMenus(
    id,
    () => [
      { title: "Plan", items: kinds.map((k) => ({ label: k.name, checked: k.id === kind.id, run: () => turn(k.id) })) },
      {
        title: "Sheet",
        items: [
          { label: "Continue in Mail", run: () => send() },
          { label: "Copy as Text", run: () => void copyText(letterOf(plan).body) },
          "divider",
          { label: "Add Everything", run: () => pick(kind.parts.map((p) => p.id)) },
          { label: "Start Over", run: () => pick([]) },
        ],
      },
    ],
    [plan],
  );

  const tabs = kinds.map((k) => (
    <li key={k.id} className="flex-none">
      <label className="relative flex h-[34px] cursor-pointer items-center rounded-[6px] px-3 font-medium outline-white transition-colors hover:bg-white/10 has-checked:font-semibold has-focus-visible:outline-2 touch:h-[44px]">
        <input type="radio" name={`${id}-kind`} value={k.id} checked={k.id === kind.id} onChange={() => turn(k.id)} className="sr-only" />
        {k.name}
        {k.id === kind.id && <motion.span layoutId={`${id}-kind`} transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-x-3 bottom-[3px] h-[2px] rounded-full touch:bottom-[7px]" style={{ background: PENCIL }} />}
      </label>
    </li>
  ));

  const choices = (
    <fieldset className="min-w-0">
      <legend className="flex w-full items-baseline justify-between text-sm font-semibold">
        What should it have?
        <span className="tnum font-normal text-white/75" aria-live="polite">{parts.length} {kind.unit[parts.length === 1 ? 0 : 1]}</span>
      </legend>
      <ul className={wide ? "mt-2" : "mt-2.5 flex flex-wrap gap-2"}>
        {[kind.base, ...kind.parts].map((part, i) => (
          <li key={`${kind.id} ${part.id}`}>
            <Choice type="checkbox" chip={!wide} fixed={!i} checked={!i || picked.includes(part.id)} onChange={() => toggle(part.id)} onNear={(on) => setNear(on ? part.id : "")} lit={near === part.id}>
              {part.name}
            </Choice>
          </li>
        ))}
      </ul>
    </fieldset>
  );
  const when = (
    <fieldset className="mt-6 min-w-0">
      <legend className="text-sm font-semibold">When do you need it?</legend>
      <ul className={wide ? "mt-2" : "mt-2.5 flex flex-wrap gap-2"}>
        {WHEN.map((option) => (
          <li key={option}>
            <Choice type="radio" name={`${id}-when`} chip={!wide} checked={plan.when === option} onChange={() => change({ when: option })}>
              {option}
            </Choice>
          </li>
        ))}
      </ul>
    </fieldset>
  );
  const go = (
    <button type="button" onClick={(e) => send(e.currentTarget)} className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-white px-5 text-base font-semibold text-[#173d68] outline-offset-2 outline-white transition-[background,scale] hover:bg-[#e9f1fa] active:scale-[.98]">
      <Glyph name="mail" size={18} />
      Continue in Mail
    </button>
  );
  const sheet = <Sheet kind={kind} parts={parts} near={near} onNear={setNear} />;

  return (
    <div ref={box} className={`relative flex h-full flex-col text-white ${phone ? "" : "isolate"}`}>
      <div aria-hidden="true" className={`${phone ? "fixed" : "absolute"} inset-0 -z-10`} style={PAPER} />
      {wide ? (
        <>
          <div data-drag className="lights-gap flex h-[52px] flex-none items-center border-b border-white/30 pr-4">
            <ul aria-label="What are you planning?" className="flex">{tabs}</ul>
          </div>
          <div className="flex min-h-0 flex-1">
            <div className="relative min-w-0 flex-1">{sheet}</div>
            <div className="scroll w-[232px] flex-none border-l border-white/30 px-4 pb-4 pt-3.5" tabIndex={0} role="region" aria-label="Your choices">
              {choices}
              {when}
            </div>
          </div>
          <div className="grid flex-none grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto_232px] divide-x divide-white/30 border-t border-white/30">
            <Entry label="Project" value={plan.project} hint="Its name, or what it is" onChange={(project) => change({ project })} />
            <Entry label="Drawn for" value={plan.from} hint="Your name" onChange={(from) => change({ from })} />
            <Today />
            <div className="flex items-center px-4">{go}</div>
          </div>
        </>
      ) : (
        <>
          <div data-drag className="lights-gap flex h-[52px] flex-none items-center pr-4">
            <h2 className="text-base font-semibold">Blueprint</h2>
          </div>
          <Swipe label="What are you planning?" row="border-b border-white/30 px-2 pb-1">{tabs}</Swipe>
          <div className="relative h-[clamp(210px,40%,360px)] flex-none border-b border-white/30">{sheet}</div>
          <div className="scroll min-h-0 flex-1 px-4 pb-5 pt-4">
            {choices}
            {when}
            <div className="mt-6 grid grid-cols-1 divide-y divide-white/30 border border-white/30">
              <Entry label="Project" value={plan.project} hint="Its name, or what it is" onChange={(project) => change({ project })} />
              <Entry label="Drawn for" value={plan.from} hint="Your name" onChange={(from) => change({ from })} />
            </div>
          </div>
          <div className="flex-none border-t border-white/30 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3">{go}</div>
        </>
      )}
    </div>
  );
}

/** A box or a circle, ticked with the yellow pencil. */
function Choice({ type, name, chip, fixed, checked, lit, onChange, onNear, children }: {
  type: "checkbox" | "radio";
  name?: string;
  chip: boolean;
  /** Always there. */
  fixed?: boolean;
  checked: boolean;
  lit?: boolean;
  onChange: () => void;
  onNear?: (on: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label
      onPointerEnter={(e) => e.pointerType === "mouse" && onNear?.(true)}
      onPointerLeave={() => onNear?.(false)}
      className={`flex cursor-pointer items-center gap-2.5 outline-white transition-colors has-disabled:cursor-default has-focus-visible:outline-2 ${chip ? "min-h-[36px] rounded-[7px] border border-white/45 px-3 hover:bg-white/10 has-checked:border-white has-checked:bg-white/15 touch:min-h-[44px]" : `-mx-2 min-h-[29px] rounded-[6px] px-2 hover:bg-white/10 ${lit ? "bg-white/10" : ""}`}`}
    >
      <input type={type} name={name} checked={checked} disabled={fixed} onChange={onChange} onFocus={(e) => e.currentTarget.matches(":focus-visible") && onNear?.(true)} onBlur={() => onNear?.(false)} className="peer sr-only" />
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="flex-none overflow-visible">
        {type === "radio" ? <circle cx="8" cy="8" r="7" stroke="#fff" strokeWidth="1.2" /> : <rect x="1" y="1" width="14" height="14" stroke="#fff" strokeWidth="1.2" />}
        <path
          d={type === "radio" ? "M4.6 8.3c-.3-2.5 1.7-4.2 3.800-4 2.400.2 3.700 2.400 2.900 4.500-.8 2.200-3.700 2.900-5.200 1.400-1.200-1.200-.8-3.300.9-4 1.500-.6 3 .5 2.800 2-.2 1.200-1.500 1.700-2.300 1" : "M3.200 8.600c1.400.9 2.400 2.200 3 3.900C8 8 10.700 4 15.200.4"}
          pathLength={1}
          stroke={PENCIL}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 1.5"
          className={`transition-[stroke-dashoffset,opacity] duration-200 ${checked ? "opacity-100 [stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1.1]"}`}
        />
      </svg>
      {children}
    </label>
  );
}

/** A box in the corner of the sheet, to write in. */
const Entry = ({ label, value, hint, onChange }: { label: string; value: string; hint: string; onChange: (value: string) => void }) => (
  <label className="block min-w-0 px-4 pb-2 pt-2.5 outline-offset-[-2px] outline-white transition-colors focus-within:bg-white/10 has-focus-visible:outline-2">
    <span className="block text-xs text-white/80">{label}</span>
    <input value={value} maxLength={80} placeholder={hint} onChange={(e) => onChange(e.target.value)} className="selectable h-[30px] w-full bg-transparent text-lg font-medium caret-[#ffdc6b] outline-none placeholder:font-normal placeholder:text-white/70" />
  </label>
);

function Today() {
  const here = useMounted();
  return (
    <div className="px-4 pb-2 pt-2.5">
      <span className="block text-xs text-white/80">Date</span>
      <span className="tnum block whitespace-nowrap text-lg font-medium leading-[30px]">{here ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date()) : ""}</span>
    </div>
  );
}
