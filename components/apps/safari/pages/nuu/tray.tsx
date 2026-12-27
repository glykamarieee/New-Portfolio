"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { readCalm } from "@/lib/hooks";
import { WRAP } from "../../kit";

const COUNTER = [
  ["Cromboloni", "cromboloni"], ["Leche Flan Danish", "lecheflan"], ["Purple Little Cake", "cake-ube"], ["Danish Sausage", "sausage"],
  ["Strawberry Little Cake", "cake-strawberry"], ["Fruit Tart", "tart"], ["Cookie Little Cake", "cake-oreo"], ["Chocolate Little Cake", "cake-chocolate"],
];
const MOST = 6;
interface Pick { id: number; i: number; from?: DOMRect }

/** The counter from the cafe's site: take tongs and a tray, and choose your own. */
export function TakeATray() {
  const [picks, setPicks] = useState<Pick[]>([]);
  const [said, setSaid] = useState("");
  const next = useRef(0);
  const shelf = useRef<HTMLUListElement>(null);

  const put = (list: number[]) => {
    const room = list.slice(0, MOST - picks.length);
    if (!room.length) return setSaid("Your tray is full. Tap a pastry on it to put it back.");
    const foods = shelf.current?.querySelectorAll("[data-food]");
    setPicks([...picks, ...room.map((i) => ({ id: next.current++, i, from: foods?.[i].getBoundingClientRect() }))]);
    setSaid(room.length > 1 ? "Picked for you." : `${COUNTER[room[0]][0]} is on your tray.`);
  };
  const back = (pick: Pick) => {
    setPicks(picks.filter((each) => each.id !== pick.id));
    setSaid(`${COUNTER[pick.i][0]} is back on the counter.`);
  };
  const surprise = () => put(COUNTER.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, picks.length > MOST - 4 ? 1 : 4));

  return (
    <section className="mt-20 bg-[#ecebe6] pt-12 text-[#241b15] @3xl:mt-28 @3xl:pt-20">
      <div className={`${WRAP} grid gap-3 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-14`}>
        <h3 className="font-nuu text-[34px] leading-[1.02] @3xl:text-[48px]">Take a tray</h3>
        <p className="max-w-[52ch] text-base leading-[1.6] text-[#5d5048] @3xl:pt-2">Pastries are self-service at the cafe, so they are on the site too. Go on, pick something.</p>
      </div>
      <div className="mt-9 bg-[linear-gradient(transparent_46%,#d3cfc4_46%)] pb-6 shadow-[inset_0_-3px_0_#f3dfba]">
        <ul ref={shelf} className={`${WRAP} grid grid-cols-4 gap-x-2.5 gap-y-5 @3xl:grid-cols-8 @3xl:gap-x-3`}>
          {COUNTER.map(([name, file], i) => (
            <li key={name}>
              <button type="button" onClick={() => put([i])} aria-label={`Put ${name} on your tray`} className="group block w-full text-center">
                <span className="relative block aspect-square">
                  <Image src="/media/cafe/oak.webp" alt="" fill sizes="140px" className="drop-shadow-[0_6px_7px_rgb(60_35_15/.3)]" />
                  <span data-food className="absolute inset-[11%] block overflow-hidden rounded-[4px] transition-transform duration-300 ease-out-soft group-hover:-translate-y-1.5 group-hover:scale-105 group-active:scale-95">
                    <Image src={`/media/cafe/${file}.webp`} alt="" fill sizes="120px" className="object-cover" />
                  </span>
                </span>
                <span className="mx-auto -mt-1 flex min-h-[38px] w-[92%] items-center justify-center bg-[#f8f7f3] px-1 text-xs font-medium leading-[1.2] shadow-[0_1px_3px_rgb(60_35_15/.25)]">{name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={`${WRAP} pb-14 pt-10 @3xl:pb-20`}>
        <div className="relative mx-auto aspect-[1300/520] w-full max-w-[820px]">
          <Image src="/media/cafe/tray.webp" alt="" fill sizes="(min-width: 780px) 820px, 92vw" className="drop-shadow-[0_18px_18px_rgb(60_35_15/.35)]" />
          <div className="absolute inset-x-[5%] inset-y-[11%] grid grid-cols-6 items-center bg-[#ebe2cd] px-[1.5%]">
            {picks.map((pick) => <Piece key={pick.id} pick={pick} back={() => back(pick)} />)}
            {!picks.length && <p className="col-span-6 px-4 text-center font-nuu text-[17px] text-[#9a5a2c] @3xl:text-[26px]">Come for coffee, stay for the calm</p>}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button type="button" onClick={surprise} className="min-h-[42px] rounded-full bg-[#241b15] px-5 text-sm font-bold text-[#f6efe4] transition-transform active:scale-[.97] phone:min-h-[48px]">Surprise me</button>
          {picks.length > 0 && <button type="button" onClick={() => (setPicks([]), setSaid("The tray is empty again."))} className="min-h-[42px] text-sm font-bold underline underline-offset-4 phone:min-h-[48px]">Put it all back</button>}
          <p role="status" className="w-full text-center text-sm text-[#5d5048]">{said}</p>
        </div>
      </div>
    </section>
  );
}

/** One pastry on the tray. The tongs carry it over from the counter and let go. */
function Piece({ pick, back }: { pick: Pick; back: () => void }) {
  const [name, file] = COUNTER[pick.i];
  const body = useRef<HTMLButtonElement>(null);
  const tongs = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = body.current;
    if (!el || !pick.from || readCalm()) return;
    const to = el.getBoundingClientRect(), { from } = pick;
    const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2, s = from.width / to.width;
    const options = { duration: 720, easing: "cubic-bezier(.45,.05,.25,1)" };
    const fly = el.animate([
      { transform: `translate(${x}px,${y}px) scale(${s})`, zIndex: 5 },
      { transform: `translate(${x * 0.55}px,${y - 46}px) scale(${(s + 1) / 2}) rotate(${x > 0 ? 8 : -8}deg)`, zIndex: 5, offset: 0.42 },
      { transform: "none", zIndex: 5 },
    ], options);
    const grip = tongs.current?.animate([{ opacity: 1, transform: "none" }, { opacity: 1, transform: "none", offset: 0.72 }, { opacity: 0, transform: "translateY(-60%)" }], { duration: 960, easing: "ease-in" });
    return () => {
      fly.cancel();
      grip?.cancel();
    };
  }, [pick]);
  return (
    <button ref={body} type="button" onClick={back} aria-label={`Put ${name} back`} title={`Put ${name} back`} className="relative mx-auto block aspect-square w-[88%] rounded-full outline-[#241b15]">
      <span className="absolute inset-0 block overflow-hidden rounded-full border-[3px] border-white shadow-[0_5px_9px_rgb(60_35_15/.35)]"><Image src={`/media/cafe/${file}.webp`} alt="" fill sizes="130px" className="object-cover" /></span>
      <span ref={tongs} aria-hidden="true" className="pointer-events-none absolute bottom-[28%] left-1/2 block h-[250%] w-[50%] -translate-x-1/2 opacity-0">
        <Image src="/media/cafe/tongs.webp" alt="" fill sizes="70px" className="object-contain object-[0_50%]" />
        <Image src="/media/cafe/tongs.webp" alt="" fill sizes="70px" className="-scale-x-100 object-contain object-[0_50%]" />
      </span>
    </button>
  );
}
