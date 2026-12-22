"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { copyText } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { month } from "@/lib/dates";
import { useCalm } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { play } from "@/lib/sound";
import { useMenus } from "@/lib/store/ui";
import type { Certificate } from "@/content/types";
import { useSize, useWindow } from "../system/window-context";
import { Button, CopyIcon, LinkButton, Todo } from "../ui/bits";
import { Lightbox } from "../ui/lightbox";
import { QrCode } from "../ui/qr";

const passes = site.certificates;
/** What is left of the passes underneath while one is open. */
const EDGE = 8;

/** Engraved passes in a stack. One lifts out, leans toward the pointer, and has the real document on its back. */
export default function Wallet() {
  const { id, params, setParams, setTitle } = useWindow();
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const [hover, setHover] = useState<number | null>(null);
  const [turned, setTurned] = useState(false);
  const [large, setLarge] = useState<number | null>(null);
  const at = passes.findIndex((p) => p.id === params.item);
  const open = passes[at];
  const show = (pass?: Certificate) => {
    setTurned(false);
    setHover(null);
    setParams(pass ? { item: pass.id } : {});
    play(pass ? "open" : "close");
  };

  useEffect(() => setTitle(open?.title ?? "Wallet"), [open?.title, setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "Pass",
        items: [
          { label: turned ? "Show the Front" : "Turn Over", disabled: !open, run: () => setTurned((on) => !on) },
          { label: "Close Pass", disabled: !open, run: () => show() },
          { label: "Copy Link to Pass", disabled: !open, run: () => open && void copyText(window.location.origin + appPath("wallet", { item: open.id })) },
          "divider",
          ...passes.map((p) => ({ label: p.title, checked: p.id === open?.id, run: () => show(p) })),
        ],
      },
    ],
    [open?.id, turned],
  );

  const width = Math.min(w - 32, 440);
  const tall = Math.round(width / 1.6);
  const strip = Math.max(50, Math.min(76, (h - tall - 22) / Math.max(1, passes.length - 1)));
  const floor = h - 16 - (passes.length - 1) * EDGE;
  let waiting = 0;

  return (
    <div
      className="relative flex h-full flex-col bg-[#e4e4e1] dark:bg-[#141517]"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open || large !== null) return;
        e.stopPropagation();
        show();
        document.querySelector<HTMLElement>(`[data-pass="${open.id}"]`)?.focus();
      }}
    >
      <div data-drag className="lights-gap flex h-[52px] flex-none items-center justify-between pr-3">
        <h2 className="text-lg font-semibold">{open ? "Pass" : "Certificates"}</h2>
        {open ? <Button look="quiet" onClick={() => show()}>Done</Button> : <span className="tnum pr-1 text-sm text-label-2">{passes.length} passes</span>}
      </div>
      <div ref={box} className={`relative min-h-0 flex-1 ${open ? "overflow-hidden" : "scroll"}`}>
        <ul className="relative mx-auto" style={{ width: width > 0 ? width : undefined, height: open ? "100%" : (passes.length - 1) * strip + tall + 16 }}>
          {h > 0 &&
            passes.map((pass, i) => {
              const active = i === at;
              const y = open ? (active ? 4 : floor + waiting++ * EDGE) : i * strip + 2 - (hover === i && i > 0 ? 16 : 0);
              return (
                <motion.li key={pass.id} className="absolute inset-x-0 top-0" style={{ zIndex: active ? 0 : i + 1, height: tall }} initial={false} animate={{ y }} transition={calm ? { duration: 0 } : { type: "spring", visualDuration: 0.44, bounce: 0.18 }}>
                  <Pass
                    pass={pass}
                    order={i}
                    open={active}
                    turned={active && turned}
                    lifted={hover === i}
                    inert={Boolean(open) && !active}
                    onHover={(on) => setHover(on ? i : null)}
                    onPress={() => (active ? setTurned(!turned) : show(pass))}
                  />
                </motion.li>
              );
            })}
        </ul>
        {open && (
          <motion.div key={open.id} className="selectable scroll absolute inset-x-0 mx-auto px-1 pb-4" style={{ top: tall + 24, bottom: h - floor + 8, width }} initial={{ opacity: 0, y: calm ? 0 : 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, delay: calm ? 0 : 0.14 }}>
            <p className="text-xl font-semibold leading-snug tracking-[-0.015em]">{open.detail}</p>
            <div className="mt-0.5 flex items-center justify-between gap-3">
              <p className="text-label-2">{open.issuer}, {month(open.date)}</p>
              <CopyIcon text={typeof window === "undefined" ? "" : window.location.origin + appPath("wallet", { item: open.id })} label="Copy link to this pass" />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button look="primary" onClick={() => setTurned(!turned)}>{turned ? "Show the front" : "Turn it over"}</Button>
              <Button onClick={() => setLarge(at)}>Read the document</Button>
            </div>
            {open.url ? (
              <div className="mt-5 flex items-center gap-4">
                <QrCode text={open.url} size={84} label="QR code for the credential page" />
                <div>
                  <p className="mb-2 text-label-2">Check it on the issuer&rsquo;s own page.</p>
                  <LinkButton href={open.url}>Verify online</LinkButton>
                </div>
              </div>
            ) : (
              <p className="mt-4 max-w-[44ch] text-sm text-label-2">The issuer has no online record, so the document itself is on the back.</p>
            )}
            {!open.url && SHOW_TODO && <div className="mt-3"><Todo file="content/certificates.ts">Verification link, if the issuer has one</Todo></div>}
          </motion.div>
        )}
      </div>
      <Lightbox pictures={passes.map((p) => ({ src: p.image, alt: p.imageAlt, caption: p.title, width: 1600, height: 1130 }))} at={large} group="wallet" onChange={setLarge} />
    </div>
  );
}

function Pass({ pass, order, open, turned, lifted, inert, onHover, onPress }: {
  pass: Certificate;
  order: number;
  open: boolean;
  turned: boolean;
  lifted: boolean;
  /** Waiting at the bottom while another pass is open. */
  inert: boolean;
  onHover: (on: boolean) => void;
  onPress: () => void;
}) {
  const calm = useCalm();
  const card = useRef<HTMLElement>(null);
  const { color, mark } = pass;
  const lean = (e: PointerEvent) => {
    const el = card.current;
    if (!el || !open || calm || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 13).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 16).toFixed(2)}deg`);
    el.style.setProperty("--mx", x.toFixed(3));
  };
  const rest = () => {
    onHover(false);
    for (const name of ["--rx", "--ry", "--mx"]) card.current?.style.removeProperty(name);
  };
  const size = Math.min(88, 590 / mark.length);

  return (
    <article ref={card} className="@container relative h-full" style={{ perspective: 1200 }} onPointerEnter={(e) => e.pointerType === "mouse" && !open && onHover(true)} onPointerMove={lean} onPointerLeave={rest}>
      <div className="relative size-full" style={{ transformStyle: "preserve-3d", transform: `rotateX(calc(var(--rx, 0deg) + ${lifted && !open && !calm ? -7 : 0}deg)) rotateY(calc(var(--ry, 0deg) + ${turned ? 180 : 0}deg))`, transition: calm ? undefined : `transform ${turned || open ? ".5s cubic-bezier(.2,.75,.25,1)" : ".3s ease-out"}` }}>
        <div
          className="absolute inset-0 overflow-hidden rounded-[20px] text-white"
          style={{ backfaceVisibility: "hidden", background: `linear-gradient(158deg, color-mix(in srgb, ${color} 80%, #fff), ${color} 42%, color-mix(in srgb, ${color} 72%, #000))`, boxShadow: "inset 0 1px 0 rgb(255 255 255/.34), inset 0 0 0 .5px rgb(255 255 255/.16), 0 -2px 10px -2px rgb(0 0 0/.34), 0 12px 26px -14px rgb(0 0 0/.5)" }}
        >
          <Engraving id={pass.id} order={order} />
          {open && !calm && <i aria-hidden="true" className="absolute inset-0 transition-transform duration-200 ease-out" style={{ background: "linear-gradient(112deg,transparent 34%,rgb(255 255 255/.26) 49%,rgb(255 255 255/.06) 56%,transparent 66%)", transform: "translateX(calc((var(--mx, 0) - .5) * 150%))" }} />}
          <div className="relative flex h-full flex-col px-[4.2cqw] pb-[3.6cqw] pt-[3.2cqw]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold leading-snug tracking-[-0.01em]">{pass.title}</h3>
                <p className="truncate text-xs text-white/85">{pass.issuer}</p>
              </div>
              <p className="tnum flex-none pt-px text-xs font-medium text-white/90">{month(pass.date)}</p>
            </div>
            <p aria-hidden="true" className="mt-auto font-semibold leading-[.86] tracking-[-0.055em]" style={{ fontSize: `${((size / 428) * 100).toFixed(2)}cqw`, textShadow: `0 1px 0 rgb(255 255 255/.25), 0 -1px 1px color-mix(in srgb, ${color} 40%, #000)` }}>{mark}</p>
            <div className="mt-[3.4cqw] flex items-end justify-between">
              <p className="text-sm font-medium">{site.profile.name}</p>
              <Foil year={pass.date.slice(0, 4)} />
            </div>
          </div>
        </div>
        {open && (
          <div className="absolute inset-0 overflow-hidden rounded-[20px] bg-[#f4f4f2] shadow-[0_0_0_.5px_rgb(0_0_0/.3),0_12px_26px_-14px_rgb(0_0_0/.5)]" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
            <Image src={pass.image} alt={turned ? pass.imageAlt : ""} fill sizes="440px" className="object-contain" />
          </div>
        )}
      </div>
      <button
        type="button"
        data-pass={pass.id}
        aria-expanded={open}
        aria-label={open ? (turned ? "Show the front" : "Turn it over to see the document") : `${pass.title}, ${pass.issuer}, ${month(pass.date)}`}
        tabIndex={inert ? -1 : 0}
        disabled={inert}
        onClick={onPress}
        onFocus={(e) => !open && e.currentTarget.matches(":focus-visible") && onHover(true)}
        onBlur={() => onHover(false)}
        className="absolute inset-0 rounded-[20px] outline-offset-[3px]"
      />
    </article>
  );
}

/** Foil that changes with the angle it is held at. */
const Foil = ({ year }: { year: string }) => (
  <span aria-hidden="true" className="relative grid size-[15.5cqw] flex-none place-items-center rounded-full text-[#4a3a12] shadow-[0_1px_2px_rgb(0_0_0/.4),inset_0_0_0_1px_rgb(255_255_255/.5)]" style={{ background: "conic-gradient(from calc(var(--mx, .3) * 260deg + 20deg),#f3dfae,#d5e8d6,#cadbec,#eed3d8,#f6e9c6,#dcc487,#d5e8d6,#f3dfae)" }}>
    <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full" fill="none" stroke="#6b5518" strokeOpacity=".5" strokeWidth=".7">
      {[0, 6, 12, 18, 24].map((turn) => <path key={turn} d={SEAL} transform={`rotate(${turn})`} />)}
    </svg>
    <b className="tnum relative text-[3.5cqw] font-bold tracking-[-0.03em]">{year}</b>
  </span>
);

/* -------------------------------------------------------------- engraving */

const TURN = Math.PI * 2;
/** One line of a guilloche. Turned copies of it weave the lace on banknotes. */
const lace = (petals: number, radius: number, swing: number, twist: number, points = 320) => {
  let d = "";
  for (let i = 0; i < points; i++) {
    const t = (i / points) * TURN;
    const r = radius + swing * Math.cos(petals * t);
    const a = t + twist * Math.sin(petals * t);
    d += `${i ? "L" : "M"}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
};
const SEAL = lace(12, 37, 8, 0.12, 200);
const band = (swing: number, waves: number) => {
  let d = "";
  for (let i = 0; i <= 200; i++) {
    const x = -60 + i * 2.8;
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${(swing * Math.sin((x / 560) * waves * TURN) * (0.55 + 0.45 * Math.cos((x / 560) * TURN * 2))).toFixed(1)}`;
  }
  return d;
};
/** Petals, copies and twist, so no two passes carry the same lace. */
const looms: [number, number, number][] = [[9, 9, 0.1], [12, 8, 0.02], [7, 11, 0.16], [16, 6, 0.05], [10, 9, -0.12], [8, 10, 0.24], [14, 7, -0.06]];
const art = passes.map((_, i) => {
  const [petals, copies, twist] = looms[i % looms.length];
  return { petals, copies, outer: lace(petals, 92, 34, twist), inner: lace(petals + 3, 40, 17, -twist), band: band(17, 5 + (i % 4)) };
});

function Engraving({ id, order }: { id: string; order: number }) {
  const { petals, copies, outer, inner, band: wave } = art[order];
  const name = `lace-${id}`;
  return (
    <svg viewBox="0 0 428 268" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" className="absolute inset-0 size-full" fill="none" stroke="#fff" strokeWidth=".55" style={{ "--turn": `${order * 9}deg` } as CSSProperties}>
      <defs>
        <path id={`${name}-o`} d={outer} />
        <path id={`${name}-i`} d={inner} />
        <path id={`${name}-b`} d={wave} />
      </defs>
      <g transform="translate(318 128)">
        <g strokeOpacity=".36">{Array.from({ length: copies }, (_, k) => <use key={k} href={`#${name}-o`} transform={`rotate(${((k * 360) / petals / copies).toFixed(2)})`} />)}</g>
        <g strokeOpacity=".5">{Array.from({ length: copies }, (_, k) => <use key={k} href={`#${name}-i`} transform={`rotate(${((k * 360) / (petals + 3) / copies).toFixed(2)})`} />)}</g>
      </g>
      <g strokeOpacity=".2">{Array.from({ length: 12 }, (_, k) => <use key={k} href={`#${name}-b`} x={k * 4.6} y={206 + k * 1.1} />)}</g>
    </svg>
  );
}
