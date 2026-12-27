"use client";

import { animate, useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useCalm } from "@/lib/hooks";
import { WRAP } from "../../kit";

/** The About page of the site, frame by frame: an empty floor becomes the cafe. */
const COUNT = 19;
const file = (i: number) => `/media/cafe/build/${String(i).padStart(2, "0")}.webp`;
const STAGES: [until: number, name: string, says: string][] = [
  [0.12, "An empty floor", "Glass, a timber ceiling and seven rings where the columns will stand."],
  [0.42, "The bamboo goes up", "Each column starts as a tight ring of poles and leans out as it climbs."],
  [0.66, "It opens at the ceiling", "At the top the poles spread like a tree and hold up the room."],
  [1.01, "Now sit under it", "The lights come up and the tables are set."],
];

export function Raise() {
  const calm = useCalm();
  const box = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(HTMLImageElement | undefined)[]>([]);
  const touched = useRef(false);
  const near = useInView(box, { once: true, margin: "600px" });
  const seen = useInView(box, { once: true, amount: 0.45 });
  const [p, setP] = useState(0);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    if (!near) return;
    let gone = false;
    for (let i = 0; i < COUNT; i++) {
      const img = new window.Image();
      img.src = file(i);
      img.decode().then(() => {
        if (gone) return;
        frames.current[i] = img;
        setLoaded((n) => n + 1);
      }, () => undefined);
    }
    return () => {
      gone = true;
    };
  }, [near]);

  // It builds itself once, when all of it has arrived. A hand on the slider takes over.
  const ready = seen && loaded === COUNT;
  useEffect(() => {
    if (!ready || touched.current) return;
    const run = animate(0, 1, { duration: calm ? 0 : 5, ease: [0.4, 0, 0.4, 1], onUpdate: (v) => (touched.current ? run.stop() : setP(v)) });
    return () => run.stop();
  }, [ready, calm]);

  useEffect(() => {
    const g = canvas.current?.getContext("2d", { alpha: false });
    if (!g) return;
    const at = p * (COUNT - 1), list = frames.current;
    let a = Math.floor(at);
    while (a > 0 && !list[a]) a--;
    const under = list[a], over = list[a + 1], mix = at - a;
    if (!under) return;
    g.globalAlpha = 1;
    g.drawImage(under, 0, 0, 1280, 720);
    if (over && mix > 0 && mix < 1) {
      g.globalAlpha = mix;
      g.drawImage(over, 0, 0, 1280, 720);
    }
    canvas.current!.style.opacity = "1";
  }, [p, loaded]);

  const [, name, says] = STAGES.find(([until]) => p < until) ?? STAGES[3];
  return (
    <section ref={box} className="mt-20 bg-[#1a110b] text-[#f6efe4] @3xl:mt-28">
      <div className="relative aspect-[4/3] overflow-hidden @xl:aspect-video" role="img" aria-label={`The hall being built: ${name.toLowerCase()}`}>
        <Image src={file(0)} alt="" fill sizes="100vw" className="object-cover" />
        <canvas ref={canvas} width={1280} height={720} aria-hidden="true" className="absolute inset-0 size-full object-cover opacity-0" />
        <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_62%,#1a110b)]" />
      </div>
      <div className={`${WRAP} relative -mt-8 grid items-end gap-x-14 gap-y-7 pb-12 @3xl:-mt-16 @3xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] @3xl:pb-16`}>
        <div>
          <h3 className="font-nuu text-[34px] leading-[1.02] @3xl:text-[48px]">Raise the hall</h3>
          <p className="mt-4 font-nuu text-[21px] leading-[1.15] text-[#dba869]">{name}</p>
          <p className="mt-2 min-h-[3.2em] max-w-[44ch] text-base leading-[1.6]">{says}</p>
        </div>
        <label className="block pb-3">
          <span className="sr-only">How much of the hall is built</span>
          <input
            type="range" min={0} max={100} value={Math.round(p * 100)} aria-valuetext={name}
            onChange={(e) => {
              touched.current = true;
              setP(Number(e.target.value) / 100);
            }}
            className="block w-full"
            style={{ "--accent": "#dba869", "--fill-2": "rgb(246 239 228/.28)", "--fill-to": `${p * 100}%` } as CSSProperties}
          />
          <span aria-hidden="true" className="mt-1 flex justify-between text-sm"><span>Bare floor</span><span>Tables set</span></span>
        </label>
      </div>
    </section>
  );
}
