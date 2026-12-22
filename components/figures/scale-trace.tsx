"use client";

import { useInView } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";
import { steady } from "@/lib/rules";

const BOTTLE = 60;
const FULL = 500;
const PUMP = 15;
const KEEP = 90;
const W = 640;
const H = 260;
const x = (i: number) => (i / (KEEP - 1)) * W;
const y = (g: number) => H - (g / 540) * H;

interface Reading { raw: number; shown: number }
/** The same few numbers every time, so the page looks the same on the server. */
const noise = (n: number) => (Math.sin(n * 127.1) * 43758.5453) % 1;
const begin = () => {
  const list: Reading[] = [];
  for (let i = 0; i < KEEP; i++) {
    const real = i < 30 ? 392 : i < 52 ? 377 : 362;
    const raw = real + noise(i + 1) * 4.6;
    list.push({ raw, shown: steady(list.at(-1)?.shown ?? null, raw) });
  }
  return list;
};

/** What the load cell says, and what the dashboard is told. */
export function ScaleTrace() {
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { amount: 0.4 });
  const [list, setList] = useState(begin);
  const soap = useRef(362);
  const lifted = useRef(0);
  const count = useRef(KEEP);

  const read = useCallback((times = 1) => {
    setList((old) => {
      const next = [...old];
      for (let i = 0; i < times; i++) {
        count.current += 1;
        if (lifted.current) lifted.current -= 1;
        const raw = Math.max(0, (lifted.current ? 0 : soap.current) + noise(count.current) * 4.6);
        next.push({ raw, shown: steady(next.at(-1)!.shown, raw) });
      }
      return next.slice(-KEEP);
    });
  }, []);
  useEffect(() => {
    if (!seen || calm) return;
    const timer = window.setInterval(read, 100);
    return () => window.clearInterval(timer);
  }, [seen, calm, read]);

  const settle = () => {
    if (calm) read(24);
  };
  const press = () => {
    soap.current = Math.max(BOTTLE, soap.current - PUMP);
    settle();
  };
  const lift = () => {
    lifted.current = 14;
    settle();
  };
  const fill = () => {
    soap.current = FULL;
    settle();
  };
  const line = (pick: keyof Reading) => list.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(r[pick]).toFixed(1)}`).join("");
  const now = list.at(-1)!.shown;
  const button = "min-h-[38px] rounded-full bg-[var(--pc)] px-4 text-sm font-medium hover:bg-[var(--pl)] active:scale-[.97] phone:min-h-[46px] tablet:min-h-[44px]";

  return (
    <div ref={box}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <p className="tnum text-[54px] font-light leading-[.9] tracking-[-0.06em] @3xl:text-[76px]">
          {now.toFixed(1)}
          <span className="ml-1.5 text-xl tracking-[-0.02em] text-[var(--pm)]">g</span>
        </p>
        <p className="pb-1 text-sm leading-[1.5] text-[var(--pm)]">
          <span className="flex items-center gap-2"><i className="h-[2px] w-5 bg-current opacity-60" />What the scale reads</span>
          <span className="flex items-center gap-2"><i className="h-[4px] w-5 rounded-full bg-[#1fd65f]" />What the dashboard gets</span>
        </p>
      </div>
      <svg viewBox={`0 -6 ${W} ${H + 8}`} className="mt-5 block w-full overflow-visible" role="img" aria-label={`Weight on the scale, now ${Math.round(now)} grams`}>
        {[0, 100, 200, 300, 400, 500].map((g) => <path key={g} d={`M0 ${y(g)}H${W}`} stroke="var(--pl)" />)}
        <path d={line("raw")} fill="none" stroke="var(--pm)" strokeOpacity=".75" strokeWidth="1.4" />
        <path d={line("shown")} fill="none" stroke="#1fd65f" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={W} cy={y(now)} r="7" fill="#1fd65f" stroke="var(--pb)" strokeWidth="3" />
      </svg>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={button} onClick={press}>Press the pump</button>
        <button type="button" className={button} onClick={lift}>Lift the bottle</button>
        <button type="button" className={button} onClick={fill}>Fill it up</button>
      </div>
    </div>
  );
}
