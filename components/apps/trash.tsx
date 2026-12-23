"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { dockIcon, rectOf } from "@/lib/actions";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { useBin } from "@/lib/store/bin";
import { useMenus } from "@/lib/store/ui";
import { FileIcon, TrashIcon } from "../icons/app-icons";
import { useSize, useWindow } from "../system/window-context";
import { Button } from "../ui/bits";
import { Toolbar } from "../ui/panes";
import { IDEAS } from "./trash/ideas";
import { BALL, makePaper, SHEET, WORN } from "./trash/paper";

const tagOf = (file: string) => file.split(".").pop()!.toUpperCase();
const papers = site.trash.map((_, i) => makePaper(i + 1));
/** Where each ball lies: across the bin, down from its rim, and turned how far. */
const PILE = [[0.15, 0.3, -14], [0.385, 0.16, 38], [0.62, 0.24, -52], [0.85, 0.32, 21], [0.27, 0.68, 75], [0.505, 0.62, -28], [0.735, 0.7, 10]];

/** Ideas ruled out while designing this site. They do not stay gone. */
export default function Trash() {
  const { id, params, setParams, setTitle } = useWindow();
  const { from, times, empty } = useBin();
  const calm = useCalm();
  const gone = from !== null;
  const asking = params.item === "empty" && !gone;
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const ask = () => setParams({ item: "empty" });
  /** The question makes the page behind it inert, so focus is handed back by name. */
  const cancel = () => {
    setParams({});
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-empty]")?.focus());
  };

  useEffect(() => setTitle("Trash"), [setTitle]);
  useMenus(id, () => [{ title: "File", items: [{ label: "Empty Trash...", disabled: gone, run: ask }] }], [gone]);
  // The first one is taken out of the bin, to show how it works.
  useEffect(() => {
    const wait = window.setTimeout(() => setOpen((now) => now ?? 0), calm ? 0 : 750);
    return () => window.clearTimeout(wait);
  }, [calm]);

  const confirm = () => {
    setParams({});
    setOpen(null);
    root.current?.closest<HTMLElement>("[data-window]")?.focus({ preventScroll: true });
    const can = rectOf(dockIcon("trash"));
    empty(can ? { x: can.x + can.w / 2, y: can.y + can.h * 0.15 } : { x: window.innerWidth / 2, y: window.innerHeight - 30 });
    play("trash");
  };

  return (
    <div ref={root} className="relative flex h-full flex-col bg-window">
      <div inert={asking} className="contents">
        <Toolbar title="Trash" lights>
          <span className="flex-1" />
          <Button data-empty disabled={gone} onClick={ask}>
            Empty
          </Button>
        </Toolbar>
        <Bin open={open} setOpen={setOpen} gone={gone} times={times} />
      </div>
      <AnimatePresence>{asking && <Confirm onEmpty={confirm} onCancel={cancel} />}</AnimatePresence>
    </div>
  );
}

function Bin({ open, setOpen, gone, times }: { open: number | null; setOpen: (index: number | null) => void; gone: boolean; times: number }) {
  const calm = useCalm();
  const area = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(area);
  const [lift, setLift] = useState<number | null>(null);
  /** The sheet that has finished unfolding. */
  const [flat, setFlat] = useState<number | null>(null);
  const idea = open === null ? null : site.trash[open];

  useEffect(() => {
    if (open === null) return;
    const wait = window.setTimeout(() => setFlat(open), calm ? 0 : 620);
    return () => window.clearTimeout(wait);
  }, [open, calm]);

  const beside = w >= 640;
  /** Both buttons stay on one line on the smallest phones. */
  const slim = w < 360 ? "px-3!" : "";
  const depth = beside ? 176 : h < 600 ? 128 : 164;
  const wide = Math.min(w - 20, 660);
  const ball = Math.min(116, wide * 0.24);
  const room = h - depth;
  /** Where the highest paper in the bin begins. The words end above it. */
  const pile = room + 22 - ball / 2;
  const size = beside ? Math.min(1.12, (room - 34) / SHEET.h, (w * 0.56 - 28) / SHEET.w) : Math.max(0.5, Math.min((w - 32) / SHEET.w, (h * 0.4) / SHEET.h, (pile - 196) / SHEET.h, 1));
  const stage = beside ? { x: 30 + (SHEET.w * size) / 2, y: 16 + (SHEET.h * size) / 2 } : { x: w / 2, y: 14 + (SHEET.h * size) / 2 };

  const pick = (index: number | null) => {
    setLift(null);
    setOpen(index);
    play("trash");
  };
  const crumple = () => {
    const was = open;
    pick(null);
    requestAnimationFrame(() => area.current?.querySelector<HTMLElement>(`[data-ball="${was}"]`)?.focus());
  };

  return (
    <div className="scroll min-h-0 flex-1">
      <div ref={area} className="relative h-full min-h-[430px] overflow-hidden phone:min-h-[500px]">
        <div
          role="status"
          className={`selectable absolute flex flex-col justify-center ${beside ? "pr-7" : "px-5 text-center"}`}
          style={beside ? { left: 30 + SHEET.w * size + 30, right: 0, top: 16, height: SHEET.h * size } : { left: 0, right: 0, top: 14 + SHEET.h * size + 6, height: Math.max(0, pile - SHEET.h * size - 26) }}
        >
          {idea ? (
            <>
              <p className={`flex items-center gap-3 ${beside ? "" : "mx-auto text-left"}`}>
                <FileIcon size={beside ? 44 : 32} tag={tagOf(idea.name)} />
                <span className="min-w-0">
                  <span className="block break-words font-semibold leading-tight">{idea.name}</span>
                  <span className="block text-sm text-label-2">
                    {idea.kind}, {idea.size}
                  </span>
                </span>
              </p>
              <p className={`text-pretty font-medium ${beside ? "mt-4 text-xl leading-snug tracking-[-0.01em]" : "mt-2.5 text-base leading-snug"}`}>{idea.reason}</p>
            </>
          ) : (
            <p className={`text-balance font-semibold tracking-[-0.015em] ${beside ? "text-2xl leading-tight" : "text-xl"}`}>
              {gone ? "Trash is empty." : times > 0 ? "Bad ideas always come back." : "Pick a paper and smooth it out."}
            </p>
          )}
          <div className={`mt-4 flex flex-wrap gap-2 phone:mt-2.5 ${beside ? "" : "justify-center"}`}>
            {!gone && <Button className={slim} onClick={() => pick(open === null ? 0 : (open + 1) % site.trash.length)}>{idea ? "Next bad idea" : "Show me one"}</Button>}
            {idea && (
              <Button look="quiet" className={slim} onClick={crumple}>
                Crumple it up
              </Button>
            )}
          </div>
        </div>

        {w > 0 && (
          <>
            <Wire part="back" wide={wide} depth={depth} />
            <ul aria-label="Papers in the bin">
              {!gone &&
                site.trash.map((item, i) => {
                  const [across, down, turn] = PILE[i % PILE.length];
                  const on = open === i;
                  const Piece = IDEAS[item.name];
                  const paper = papers[i];
                  const small = item.name === "neon-mode.tsx" ? 0.72 : 1;
                  const x = (on ? stage.x : (w - wide) / 2 + across * wide) - SHEET.w / 2;
                  const y = (on ? stage.y : room + 12 + down * 62) - SHEET.h / 2;
                  const quick = { duration: calm ? 0 : 0.42, ease: [0.3, 0.7, 0.2, 1] as const };
                  return (
                    <motion.li
                      key={item.name}
                      className="pointer-events-none absolute left-0 top-0"
                      style={{ width: SHEET.w, height: SHEET.h }}
                      initial={times > 0 && !calm ? { x, y: y - h, scale: ball / BALL / 2, rotate: turn - 120, zIndex: i } : false}
                      animate={{ x, y: lift === i && !on ? y - 14 : y, scale: on ? size : ball / BALL / 2, rotate: on ? -1.1 : lift === i ? turn + 9 : turn, zIndex: on ? 40 : i < 4 ? 1 : 2 }}
                      transition={calm ? { duration: 0 } : { type: "spring", stiffness: 230, damping: 24, delay: 0, zIndex: { delay: on ? 0 : 0.3, duration: 0 } }}
                    >
                      <div style={{ filter: `drop-shadow(0 ${on ? 10 : 16}px ${on ? 14 : 16}px rgb(0 0 0 / ${on ? 0.32 : 0.36}))` }}>
                        <motion.div className="relative overflow-hidden bg-white dark:brightness-[0.94]" style={{ width: SHEET.w, height: SHEET.h }} initial={false} animate={{ clipPath: on ? paper.flat : paper.ball }} transition={quick}>
                          <div inert={!on} className={`absolute inset-0 overflow-hidden ${on ? "pointer-events-auto" : ""}`}>
                            {Piece ? <Piece key={flat === i && on ? "live" : "still"} live={on && flat === i && !calm} /> : <p className="p-8 text-2xl font-semibold text-[#1d1f23]">{item.reason}</p>}
                          </div>
                          <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: paper.back }} initial={false} animate={{ opacity: on ? 0 : 1 }} transition={quick} />
                          <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: paper.folds }} initial={false} animate={{ opacity: on ? 0.17 : 0.8 }} transition={quick} />
                          <motion.span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{ background: `radial-gradient(circle ${BALL}px at 50% 50%, transparent 55%, rgb(0 0 0 / .42)), radial-gradient(circle ${BALL}px at 42% 34%, rgb(255 255 255 / .4), transparent 62%)` }}
                            initial={false}
                            animate={{ opacity: on ? 0 : 1 }}
                            transition={quick}
                          />
                          <motion.span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-[38px] right-[12px] origin-bottom-right"
                            initial={false}
                            animate={on && flat === i ? { scale: small, opacity: 1, rotate: -9 } : { scale: calm ? small : 2.3, opacity: 0, rotate: -9 }}
                            transition={calm || !(on && flat === i) ? { duration: 0 } : { delay: item.name.endsWith(".txt") ? 2.4 : 0.5, duration: 0.16, ease: "easeIn" }}
                          >
                            <span className="block rounded-[9px] bg-white/80">
                              <span className="block rounded-[9px] border-[4px] border-current px-3 text-[29px] font-extrabold uppercase leading-[42px] tracking-[0.05em] text-[#cb2a22]" style={{ maskImage: WORN, maskSize: "100% 100%" }}>
                                Rejected
                              </span>
                            </span>
                          </motion.span>
                        </motion.div>
                      </div>
                      {!on && (
                        <button
                          type="button"
                          data-ball={i}
                          aria-label={`Smooth out ${item.name}`}
                          onClick={() => pick(i)}
                          onPointerEnter={() => setLift(i)}
                          onPointerLeave={() => setLift(null)}
                          onFocus={() => setLift(i)}
                          onBlur={() => setLift(null)}
                          className="pointer-events-auto absolute rounded-full focus-visible:outline-[7px]"
                          style={{ left: SHEET.w / 2 - BALL, top: SHEET.h / 2 - BALL, width: BALL * 2, height: BALL * 2 }}
                        />
                      )}
                    </motion.li>
                  );
                })}
            </ul>
            <Wire part="front" wide={wide} depth={depth} />
          </>
        )}
      </div>
    </div>
  );
}

/** The wire bin, drawn in two parts so that the papers lie between them. */
function Wire({ part, wide, depth }: { part: "back" | "front"; wide: number; depth: number }) {
  const mesh = useId();
  const [rx, ry, top] = [wide / 2 - 5, wide * 0.045, 40];
  const [left, right] = [wide / 2 - rx, wide / 2 + rx];
  const rim = (sweep: 0 | 1) => `M${left} ${top}A${rx} ${ry} 0 0 ${sweep} ${right} ${top}`;
  const body = `M${left} ${top}A${rx} ${ry} 0 0 0 ${right} ${top}L${right - 26} ${depth + 4}H${left + 26}Z`;
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-[light-dark(#7c8591,#98a2af)] ${part === "front" ? "z-[3]" : ""}`} style={{ width: wide, height: depth }}>
      <svg width={wide} height={depth} fill="none" className="absolute inset-0 overflow-visible">
        {part === "back" ? (
          <>
            <path d={`${rim(1)}L${right - 26} ${depth + 4}H${left + 26}Z`} fill="light-dark(#e6e8eb,#1c1d21)" />
            <path d={`${rim(1)}A${rx} ${ry} 0 0 1 ${left} ${top}`} fill="light-dark(#d5d9de,#141518)" />
            <path d={rim(1)} stroke="light-dark(#5f6873,#747d89)" strokeWidth="5" />
          </>
        ) : (
          <>
            <pattern id={mesh} width="15" height="24" patternUnits="userSpaceOnUse">
              <path d="M0 0 15 24M15 0 0 24" stroke="currentColor" strokeWidth="1.5" />
            </pattern>
            <path d={body} fill={`url(#${mesh})`} />
            <path d={body} stroke="currentColor" strokeWidth="2" />
            <path d={rim(0)} stroke="light-dark(#6b7480,#7f8995)" strokeWidth="8" strokeLinecap="round" />
            <path d={rim(0)} stroke="light-dark(#c3c9d1,#c5ccd5)" strokeWidth="2" strokeLinecap="round" transform="translate(0 -1.8)" />
          </>
        )}
      </svg>
      {part === "front" && (
        <span className="absolute left-1/2 top-[62%] -translate-x-1/2 -rotate-2 rounded-[3px] bg-[#fdfbf4] px-3 py-1 text-sm font-semibold text-[#2a2c30] shadow-[0_0_0_0.5px_rgb(0_0_0/.2),0_4px_10px_-3px_rgb(0_0_0/.5)]">
          <span className="absolute -top-[5px] left-[14px] h-[9px] w-[2px] rounded-full bg-[#5f6873]" />
          <span className="absolute -top-[5px] right-[14px] h-[9px] w-[2px] rounded-full bg-[#5f6873]" />
          Bad ideas
        </span>
      )}
    </div>
  );
}

function Confirm({ onEmpty, onCancel }: { onEmpty: () => void; onCancel: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  useEffect(() => box.current?.querySelector("button")?.focus(), []);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onPointerDown={(e) => e.target === e.currentTarget && onCancel()}
      className="absolute inset-0 z-[60] grid place-items-center bg-black/30 p-4"
    >
      <motion.div
        ref={box}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="empty-title"
        aria-describedby="empty-body"
        initial={calm ? false : { scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        onKeyDown={(e) => {
          if (e.key === "Escape") onCancel();
          else if (e.key === "Tab") {
            const [first, second] = box.current!.querySelectorAll("button");
            (document.activeElement === first ? second : first).focus();
          } else return;
          e.preventDefault();
          e.stopPropagation();
        }}
        className="shadow-menu w-[min(320px,100%)] rounded-[12px] bg-window p-5 text-center"
      >
        <span className="mx-auto block w-fit">
          <TrashIcon size={56} full />
        </span>
        <h2 id="empty-title" className="mt-2 text-base font-semibold leading-snug">
          Permanently erase {site.trash.length} bad ideas?
        </h2>
        <p id="empty-body" className="mt-1 text-label-2">
          You can&apos;t undo this.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button onClick={onCancel}>Cancel</Button>
          <Button look="primary" onClick={onEmpty}>
            Empty Trash
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
