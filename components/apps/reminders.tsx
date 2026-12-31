"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useEffect, useRef, type ComponentType } from "react";
import { openApp } from "@/lib/actions";
import { apps, type AppId } from "@/lib/apps";
import { site, SHOW_TODO } from "@/lib/content";
import { month } from "@/lib/dates";
import { useCalm } from "@/lib/hooks";
import { useDesktop } from "@/lib/store/desktop";
import { useMenus } from "@/lib/store/ui";
import type { LearningItem } from "@/content/types";
import { AppIcon } from "../icons/app-icons";
import { Brand, hasBrand } from "../icons/brand";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, Todo } from "../ui/bits";
import { Donut } from "./reminders/donut";
import { Easing, Keyframes } from "./reminders/pieces";

/** Something to play with for each thing learned. */
const PIECES: Record<string, { Piece: ComponentType; about: string }> = {
  "After Effects": { Piece: Keyframes, about: "Two moments in time, and everything that happens between them. Slide across the picture to scrub." },
  Blender: { Piece: Donut, about: "Drag the donut to turn it, or move across it to see the wires." },
  "Motion graphics": { Piece: Easing, about: "The curve decides how a move feels. Pull the two blue handles." },
};

const TASKS: { app: AppId; text: string; about: string }[] = [
  { app: "safari", text: "Try a project", about: "SafeTrack runs inside Safari, on a working phone" },
  { app: "findmy", text: "Fly to Cebu", about: "From where you are, over a real globe" },
  { app: "github", text: "Walk around the code city", about: "One floor for every contribution" },
  { app: "vscode", text: "Look inside the code", about: "Pieces of it run right there" },
  { app: "blueprint", text: "Plan a project", about: "Pick the parts, and Blueprint draws them" },
  { app: "messages", text: "Ask a question", about: "About the work, the skills or a price" },
  { app: "mail", text: "Send a letter", about: "Pick a stamp first" },
].filter((t) => apps[t.app as AppId].visible) as { app: AppId; text: string; about: string }[];

const LISTS = [
  { id: "learning", name: "Learning now", color: "#c4540a", dark: "#ff9f4a", glyph: "book" },
  { id: "finished", name: "Finished", color: "#1c7d3a", dark: "#72d68e", glyph: "check" },
  { id: "visit", name: "While you are here", color: "#1f5fbf", dark: "#7fb2ff", glyph: "star" },
] as const;
const going = site.learning.filter((l) => !l.done);
const finished = [...site.learning.filter((l) => l.done)].sort((a, b) => b.done.localeCompare(a.done));

export default function Reminders() {
  const { id, params, setParams, setTitle } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const beside = w >= 620;
  const seen = useDesktop((s) => s.seen);
  const list = LISTS.find((l) => l.id === params.item) ?? LISTS[0];
  const visited = TASKS.filter((t) => seen.includes(t.app)).length;
  const counts = { learning: `${going.length}`, finished: `${finished.length}`, visit: `${visited}/${TASKS.length}` };

  useEffect(() => setTitle(list.name), [list.name, setTitle]);
  useMenus(id, () => [{ title: "Lists", items: LISTS.map((l) => ({ label: l.name, checked: l.id === list.id, run: () => setParams({ item: l.id }) })) }], [list.id]);

  return (
    <div ref={box} className={`flex h-full ${beside ? "" : "flex-col bg-window"}`}>
      <div className={beside ? "vibrant flex w-[212px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]" : "flex-none"}>
        <div data-drag className="h-[52px] phone:h-[8px]" />
        <div role="group" aria-label="Lists" className={`grid gap-2.5 px-4 pb-3 ${beside ? "" : "grid-cols-3 gap-2"}`}>
          {LISTS.map((l) => {
            const on = l.id === list.id;
            return (
              <button
                key={l.id}
                type="button"
                aria-pressed={on}
                onClick={() => setParams({ item: l.id })}
                className={`rounded-[14px] p-3 text-left transition-[transform,background] active:scale-[0.98] phone:px-2.5 ${on ? "text-white" : "bg-control text-label shadow-control"}`}
                style={on ? { background: l.color } : undefined}
              >
                <span className="flex items-start justify-between gap-1">
                  <span className="grid size-[30px] flex-none place-items-center rounded-full phone:size-[26px]" style={on ? { background: "#fff", color: l.color } : { background: l.color, color: "#fff" }}>
                    <Glyph name={l.glyph} size={17} />
                  </span>
                  <span className="tnum text-2xl font-semibold leading-none phone:text-xl phone:leading-none">{counts[l.id]}</span>
                </span>
                <span className="mt-2 block font-semibold leading-tight">{l.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section aria-label={list.name} tabIndex={0} className="scroll selectable min-w-0 flex-1 bg-window outline-offset-[-3px]">
        {beside && <div data-drag className="h-[22px]" />}
        <div className="px-7 pb-8 phone:px-5 phone:pt-2">
          <h2 className="text-3xl font-semibold tracking-[-0.02em]" style={{ color: `light-dark(${list.color}, ${list.dark})` }}>
            {list.name}
          </h2>
          {list.id === "learning" && (
            <ul className="mt-4 grid gap-5">
              {going.map((item) => <Learning key={item.title} item={item} wide={w >= 780} />)}
            </ul>
          )}
          {list.id === "finished" && (
            <ul className={`mt-5 grid gap-x-7 gap-y-8 ${w >= 700 ? "grid-cols-2" : ""}`}>
              {finished.map((item, i) => <Finished key={item.title} item={item} tilt={i % 2 ? 0.9 : -1.1} color={list.color} />)}
            </ul>
          )}
          {list.id === "visit" && <Visit seen={seen} visited={visited} color={list.color} />}
        </div>
      </section>
    </div>
  );
}

function Ring({ done, color, size = 22 }: { done: boolean; color: string; size?: number }) {
  return (
    <span role="img" aria-label={done ? "Done" : "Not done yet"} className="grid flex-none place-items-center rounded-full border-[1.5px] text-white transition-colors" style={{ width: size, height: size, ...(done ? { background: color, borderColor: color } : { borderColor: "var(--label-3)" }) }}>
      {done && <Glyph name="check" size={size * 0.64} />}
    </span>
  );
}

function Learning({ item, wide }: { item: LearningItem; wide: boolean }) {
  const { Piece, about } = PIECES[item.title] ?? {};
  return (
    <li className={wide ? "flex items-center gap-5" : ""}>
      {Piece && (
        <div className={`relative overflow-hidden rounded-[12px] shadow-[0_0_0_0.5px_rgb(0_0_0/.3),0_10px_24px_-14px_rgb(0_0_0/.6)] ${wide ? "h-[178px] w-[285px] flex-none" : "aspect-[340/212] w-full"}`}>
          <Piece />
        </div>
      )}
      <div className={`min-w-0 ${wide ? "" : "mt-3"}`}>
        <h3 className="flex items-center gap-2.5 text-lg font-semibold">
          {hasBrand(item.title) && <Brand name={item.title} size={26} />}
          {item.title}
        </h3>
        <p className="mt-1 text-pretty text-label-2">{item.note || about}</p>
        {!item.note && SHOW_TODO && (
          <div className="mt-1.5">
            <Todo file="content/extras.ts">How you are learning it, or why</Todo>
          </div>
        )}
      </div>
    </li>
  );
}

function Finished({ item, tilt, color }: { item: LearningItem; tilt: number; color: string }) {
  const paper = site.certificates.find((c) => c.id === item.certificate);
  const { Piece, about } = PIECES[item.title] ?? {};
  return (
    <li>
      {Piece && (
        <div className="relative mb-4 aspect-[340/212] w-full overflow-hidden rounded-[12px] shadow-[0_0_0_0.5px_rgb(0_0_0/.3),0_10px_24px_-14px_rgb(0_0_0/.6)]">
          <Piece />
        </div>
      )}
      {paper?.image && (
        <button
          type="button"
          aria-label={`Open the certificate for ${item.title} in Wallet`}
          onClick={(e) => openApp("wallet", { item: paper.id }, e.currentTarget)}
          className="group relative mb-4 block w-full transition-transform duration-300 hover:scale-[1.015]"
          style={{ rotate: `${tilt}deg` }}
        >
          <span aria-hidden="true" className="absolute -top-2 left-1/2 z-[1] h-[20px] w-[68px] -translate-x-1/2 rotate-[-2deg] bg-[#f1e3a8]/85 shadow-[0_1px_2px_rgb(0_0_0/.18)]" />
          <span className="block bg-white p-2.5 shadow-[0_0_0_0.5px_rgb(0_0_0/.14),0_14px_28px_-16px_rgb(0_0_0/.55)]">
            <span className="relative block aspect-[4/3] overflow-hidden bg-[#eef1f3]">
              <Image src={paper.image} alt={paper.imageAlt} fill sizes="320px" className="object-cover object-top" draggable={false} />
            </span>
          </span>
        </button>
      )}
      <div className="flex gap-3">
        <Ring done color={color} />
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-[22px]">{item.title}</h3>
          <p className="text-label-2">{[item.note, about].filter(Boolean).join(" ")}</p>
          <p className="tnum text-sm text-label-2">{month(item.done)}</p>
        </div>
      </div>
    </li>
  );
}

/** Ticks itself off as the visitor looks around. */
function Visit({ seen, visited, color }: { seen: string[]; visited: number; color: string }) {
  const calm = useCalm();
  const all = visited === TASKS.length;
  return (
    <>
      <p role="status" className="mt-1 text-label-2">
        {all ? "That was everything. Thank you for looking around." : visited ? `${visited} done, ${TASKS.length - visited} to go. They tick themselves off.` : "They tick themselves off as you look around."}
      </p>
      <div aria-hidden="true" className="mt-3 flex gap-1">
        {TASKS.map((t, i) => (
          <span key={t.app} className="h-[6px] flex-1 overflow-hidden rounded-full bg-fill-2">
            <motion.span className="block h-full origin-left rounded-full" style={{ background: color }} initial={calm ? false : { scaleX: 0 }} animate={{ scaleX: i < visited ? 1 : 0 }} transition={calm ? { duration: 0 } : { delay: 0.1 + i * 0.05, duration: 0.3 }} />
          </span>
        ))}
      </div>
      <ul className="-mx-2 mt-3">
        {TASKS.map((t) => {
          const done = seen.includes(t.app);
          return (
            <li key={t.app}>
              <button type="button" onClick={(e) => openApp(t.app, t.app === "safari" ? { project: "safetrack" } : undefined, e.currentTarget)} className="group flex w-full items-center gap-3.5 rounded-[12px] px-2 py-2 text-left transition-colors hover:bg-fill">
                <Ring done={done} color={color} />
                <AppIcon id={t.app} size={42} />
                <span className="min-w-0 flex-1">
                  <span className={`block text-base font-medium ${done ? "text-label-2 line-through decoration-1" : ""}`}>{t.text}</span>
                  <span className="block text-sm text-label-2">{t.about}</span>
                </span>
                <Glyph name="right" size={16} className="flex-none text-label-3 transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          );
        })}
      </ul>
      {all && (
        <div className="mt-4">
          <Button look="primary" glyph="mail" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>
            Say hello
          </Button>
        </div>
      )}
    </>
  );
}
