"use client";

import { useEffect, useRef } from "react";
import { site, SHOW_TODO } from "@/lib/content";
import { month } from "@/lib/dates";
import { useMenus } from "@/lib/store/ui";
import type { LearningItem } from "@/content/types";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Todo } from "../ui/bits";

const LISTS = [
  { id: "learning", name: "Learning now", color: "#c4540a", dark: "#ff9f4a", items: site.learning.filter((l) => !l.done) },
  { id: "finished", name: "Finished", color: "#1c7d3a", dark: "#72d68e", items: [...site.learning.filter((l) => l.done)].sort((a, b) => b.done.localeCompare(a.done)) },
];

/** Two big tiles pick the list. The list itself reads like ruled paper. */
export default function Reminders() {
  const { id, params, setParams, setTitle } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const beside = w >= 560;
  const list = LISTS.find((l) => l.id === params.item) ?? LISTS[0];

  useEffect(() => setTitle(list.name), [list.name, setTitle]);
  useMenus(id, () => [{ title: "Lists", items: LISTS.map((l) => ({ label: l.name, checked: l.id === list.id, run: () => setParams({ item: l.id }) })) }], [list.id]);

  return (
    <div ref={box} className={`flex h-full ${beside ? "" : "flex-col bg-window"}`}>
      <div className={beside ? "vibrant flex w-[212px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]" : "flex-none"}>
        <div data-drag className="h-[52px] phone:h-[8px]" />
        <div role="group" aria-label="Lists" className={`grid gap-2.5 px-4 pb-3 ${beside ? "" : "grid-cols-2"}`}>
          {LISTS.map((l) => {
            const on = l.id === list.id;
            return (
              <button
                key={l.id}
                type="button"
                aria-pressed={on}
                onClick={() => setParams({ item: l.id })}
                className={`rounded-[12px] p-3 text-left ${on ? "text-white" : "bg-control text-label shadow-control"}`}
                style={on ? { background: l.color } : undefined}
              >
                <span className="flex items-start justify-between">
                  <span className="grid size-[30px] place-items-center rounded-full" style={on ? { background: "#fff", color: l.color } : { background: l.color, color: "#fff" }}>
                    <Glyph name={l.id === "finished" ? "check" : "book"} size={17} />
                  </span>
                  <span className="tnum text-2xl font-semibold leading-none">{l.items.length}</span>
                </span>
                <span className="mt-2 block font-semibold">{l.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section aria-label={list.name} tabIndex={0} className="scroll selectable min-w-0 flex-1 bg-window outline-offset-[-3px]">
        {beside && <div data-drag className="h-[26px]" />}
        <div className="px-6 pb-8 phone:px-5 phone:pt-2">
          <h2 className="text-3xl font-semibold tracking-[-0.02em]" style={{ color: `light-dark(${list.color}, ${list.dark})` }}>
            {list.name}
          </h2>
          <ul className="mt-3">
            {list.items.map((item) => (
              <Row key={item.title} item={item} color={list.color} />
            ))}
          </ul>
          {!list.items.length && <p className="mt-6 text-label-2">Nothing on this list right now.</p>}
        </div>
      </section>
    </div>
  );
}

function Row({ item, color }: { item: LearningItem; color: string }) {
  return (
    <li className="flex gap-3 border-b border-line py-3">
      <span
        role="img"
        aria-label={item.done ? "Finished" : "In progress"}
        className="mt-[1px] grid size-[21px] flex-none place-items-center rounded-full border-[1.5px] text-white"
        style={item.done ? { background: color, borderColor: color } : { borderColor: "var(--label-3)" }}
      >
        {item.done && <Glyph name="check" size={14} />}
      </span>
      <span className="min-w-0">
        <span className="block text-base font-medium leading-[23px]">{item.title}</span>
        {item.note ? <span className="block text-label-2">{item.note}</span> : SHOW_TODO && <Todo file="content/extras.ts">How you are learning it, or why</Todo>}
        {item.done && <span className="tnum block text-xs text-label-3">{month(item.done)}</span>}
      </span>
    </li>
  );
}
