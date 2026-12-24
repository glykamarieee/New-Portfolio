"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type PointerEvent as Point } from "react";
import { openApp } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { useMenus } from "@/lib/store/ui";
import { vcard } from "@/lib/vcard";
import { Glyph, Monogram, type GlyphName } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, Todo } from "../ui/bits";
import { QrCode } from "../ui/qr";
import { COLORS, type Color } from "./contacts/colors";
import { Envelope, HomeWindow, Sign } from "./contacts/desk";
import { Place } from "./contacts/places";

const FILE = "content/profile.ts";
const { profile } = site;
const { availability } = profile;
const names = profile.name.trim().split(/\s+/);
const family = names.length > 1 ? names.pop()! : "";
const given = names.join(" ");

function save(card: string, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([card], { type: "text/vcard" }));
  link.download = `${name.replace(/\s+/g, "-")}.vcf`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  play("good");
}

export default function Contacts() {
  const { id } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const wide = w >= 620;
  const [{ color, was }, setColors] = useState({ color: COLORS[0], was: COLORS[0] });
  const card = useMemo(() => vcard(profile, window.location.origin), []);

  useMenus(id, () => [{ title: "Card", items: [{ label: "Save Contact Card", run: () => save(card, profile.name) }, { label: "New Message", run: () => openApp("mail") }] }], [card]);

  return (
    <div ref={box} className={`flex h-full bg-window ${wide ? "" : "scroll flex-col"}`}>
      <Poster color={color} was={was} beside={wide} low={wide && h < Math.min(360, w * 0.41) * 1.45} />
      <div className={`selectable min-w-0 flex-1 ${wide ? "scroll" : ""}`}>
        <div data-drag className={wide ? "h-[26px]" : "h-[18px]"} />
        <div className="mx-auto max-w-[520px] px-7 pb-7 phone:px-5">
          <BusinessCard color={color} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button look="primary" glyph="download" onClick={() => save(card, profile.name)}>
              Save contact card
            </Button>
            <div role="radiogroup" aria-label="Color of the poster and the card" className="flex">
              {COLORS.map((c) => (
                <button key={c.name} type="button" role="radio" aria-checked={c === color} aria-label={c.name} onClick={() => c !== color && setColors({ color: c, was: color })} className="group grid size-[28px] place-items-center rounded-full touch:size-[40px]">
                  <span className="size-[18px] rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/.3)] ring-label ring-offset-2 ring-offset-window transition-shadow group-aria-checked:ring-2 touch:size-[24px]" style={{ background: c.paper }} />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <Envelope color={color} />
          </div>
          <div className={`mt-5 grid gap-2.5 ${availability || SHOW_TODO ? "grid-cols-2" : ""}`}>
            <HomeWindow />
            {availability ? <Sign color={color} text={availability} /> : SHOW_TODO && <Todo file={FILE}>Your availability</Todo>}
          </div>
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5">
            {profile.socials.map((s) => (
              <li key={s.label}>{s.url ? <Place social={s} /> : <Todo file={FILE}>Your {s.label} link</Todo>}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const QUICK: { app: "mail" | "messages" | "github"; glyph: GlyphName; label: string }[] = [
  { app: "mail", glyph: "mail", label: "Write" },
  { app: "messages", glyph: "assistant", label: "Ask" },
  { app: "github", glyph: "code", label: "Code" },
];

/** The picture a phone fills its screen with when a friend calls. */
/** `low`: the poster is wider than its shape, so the portrait no longer reaches both edges. */
function Poster({ color, was, beside, low }: { color: Color; was: Color; beside: boolean; low: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  const lean = (e: Point) => {
    if (calm || e.pointerType !== "mouse") return;
    const r = root.current!.getBoundingClientRect();
    root.current!.style.setProperty("--lean", `${((e.clientX - r.left) / r.width - 0.5) * 2}`);
  };
  return (
    <div
      ref={root}
      data-drag
      onPointerMove={lean}
      onPointerLeave={() => root.current?.style.setProperty("--lean", "0")}
      className={`relative flex-none overflow-hidden transition-[color] duration-500 ${beside ? "w-[41%] max-w-[360px] [--u:min(1cqw,.69cqh)] [container-type:size]" : "@container mx-3 mt-1 h-[clamp(452px,118vw,520px)] rounded-[28px]"}`}
      style={{ background: was.paper, color: color.ink }}
    >
      <span key={color.name} aria-hidden="true" className={`absolute inset-0 ${was === color ? "" : "ink-spreads"}`} style={{ background: `radial-gradient(110% 62% at 50% 46%, rgb(255 255 255 / .17), transparent), ${color.paper}` }} />
      <h2 className="absolute inset-x-0 text-center" style={{ bottom: beside ? "calc(96 * var(--u))" : "calc(min(104cqw, 440px) - 104px)", transform: "translateX(calc(var(--lean, 0) * -13px))", transition: "transform .35s ease-out" }}>
        <span className={`block font-semibold leading-none tracking-[-0.01em] ${beside ? "text-[length:calc(7.4*var(--u))]" : "text-[21px]"}`}>{family ? given : ""}</span>
        <span className="mt-[1.5cqw] block origin-top scale-y-[1.5] font-extrabold leading-[0.95] tracking-[-0.055em]" style={{ fontSize: `min(${(94 / (0.655 * Math.max(4, (family || given).length))).toFixed(1)} * ${beside ? "var(--u)" : "1cqw"}, 116px)`, marginBottom: "0.3em" }}>
          {family || given}
        </span>
      </h2>
      {profile.portrait ? (
        <Image
          src="/media/portraits/portrait-poster.webp"
          alt={profile.portraitAlt}
          width={880}
          height={879}
          priority
          sizes="(min-width: 640px) 380px, 100vw"
          className="pointer-events-none absolute left-1/2 max-w-none drop-shadow-[0_0_26px_rgb(0_0_0/.22)]"
          style={{ ...(beside ? { width: "calc(108 * var(--u))", bottom: 0 } : { width: "min(104cqw, 440px)", bottom: -60 }), maskImage: beside && !low ? undefined : "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)", transform: "translateX(calc(-50% + var(--lean, 0) * 9px))", transition: "transform .35s ease-out" }}
          draggable={false}
        />
      ) : (
        <span className="grid h-full place-items-center">
          <Monogram size={64} />
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-5 bg-gradient-to-t from-black/75 via-black/45 to-transparent pb-[16px] pt-[44px]">
        {QUICK.map((q) => (
          <button key={q.app} type="button" onClick={(e) => openApp(q.app, undefined, e.currentTarget)} className="group grid justify-items-center gap-1 text-sm font-medium text-white">
            <span className="grid size-[46px] place-items-center rounded-full shadow-[0_4px_12px_rgb(0_0_0/.3)] transition-[transform,background,color] duration-300 group-hover:scale-[1.07] group-active:scale-95" style={{ background: color.ink === "#1a1c1f" || color.ink === "#2b1d05" ? color.paper : color.ink, color: color.ink === "#1a1c1f" || color.ink === "#2b1d05" ? color.ink : color.paper }}>
              <Glyph name={q.glyph} size={21} />
            </span>
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const degrees = (value: number, plus: string, minus: string) => `${Math.abs(value).toFixed(4)}° ${value < 0 ? minus : plus}`;

/** A printed card with painted edges. The code is on its back. */
function BusinessCard({ color }: { color: Color }) {
  const [turned, setTurned] = useState(false);
  const calm = useCalm();
  const body = useRef<HTMLDivElement>(null);
  // Fewer lines make a coarser code, which cameras read more easily.
  const short = useMemo(() => vcard({ ...profile, socials: [] }, window.location.origin), []);
  const lean = (e: Point) => {
    if (calm || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    body.current!.style.setProperty("--ry", `${(x - 0.5) * 22}deg`);
    body.current!.style.setProperty("--rx", `${(0.5 - y) * 17}deg`);
    body.current!.style.setProperty("--shine", `${x * 100}%`);
  };
  const rest = () => ["--ry", "--rx"].forEach((name) => body.current?.style.setProperty(name, "0deg"));
  const side = "absolute inset-0 overflow-hidden rounded-[7px] [backface-visibility:hidden]";
  return (
    <div className="grid justify-items-center gap-2.5">
      <div className="@container relative w-full max-w-[400px] cursor-pointer select-none" style={{ perspective: 1100 }} onPointerMove={lean} onPointerLeave={rest} onClick={() => setTurned((t) => !t)}>
        <span aria-hidden="true" className="absolute inset-x-[4%] bottom-[-5%] top-[12%] rounded-[7px] bg-black/40 blur-[14px]" />
        <div
          ref={body}
          className="relative aspect-[1.75]"
          style={{ transformStyle: "preserve-3d", transform: `rotateX(var(--rx, 0deg)) rotateY(calc(var(--ry, 0deg) + ${turned ? 180 : 0}deg))`, transition: calm ? undefined : "transform .55s cubic-bezier(.25,.8,.25,1)" }}
        >
          {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((z) => (
            <span key={z} aria-hidden="true" className="absolute inset-0 rounded-[7px] transition-colors duration-500" style={{ background: `color-mix(in oklab, ${color.paper}, #000 12%)`, transform: `translateZ(${z}px)` }} />
          ))}
          <div aria-hidden={turned} className={`${side} bg-[#fcfcfa] text-[#17191c]`} style={{ transform: "translateZ(3px)" }}>
            <span aria-hidden="true" className="absolute right-[7cqw] top-1/2 -translate-y-1/2 text-[27cqw] font-extrabold leading-none tracking-[-0.09em] text-[#f3f3f0] [text-shadow:-1px_-1px_0.5px_rgb(0_0_0/.17),1px_1px_0.5px_#fff]">
              {profile.monogram}
            </span>
            <span className="absolute left-[7cqw] top-[6.5cqw] text-[3.1cqw] leading-[1.5] text-[#5b6068]">
              <span className="tnum block">{degrees(profile.latitude, "N", "S")}</span>
              <span className="tnum block">{degrees(profile.longitude, "E", "W")}</span>
            </span>
            <span className="absolute bottom-[6.5cqw] left-[7cqw]">
              <span className="block text-[5.6cqw] font-semibold leading-tight tracking-[-0.02em]">{profile.name}</span>
              <span className="mt-[0.8cqw] block text-[3.35cqw] text-[#5b6068]">{profile.role}</span>
            </span>
            <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(105deg, transparent calc(var(--shine, 30%) - 26%), rgb(255 255 255 / .75) var(--shine, 30%), transparent calc(var(--shine, 30%) + 22%))", mixBlendMode: "soft-light" }} />
          </div>
          <div aria-hidden={!turned} className={`${side} flex items-center gap-[6cqw] px-[7cqw] transition-[background,color] duration-500`} style={{ transform: "rotateY(180deg) translateZ(3px)", background: color.paper, color: color.ink }}>
            <span className="rounded-[10px] bg-white p-[1.6cqw]">
              <QrCode text={short} size={136} label="QR code that adds this contact to a phone" />
            </span>
            <span className="min-w-0">
              <span className="block text-[5.2cqw] font-semibold leading-[1.15] tracking-[-0.015em]">Point a phone camera here</span>
              <span className="mt-[2cqw] block text-[3.5cqw] leading-snug">It saves the card to your contacts.</span>
            </span>
          </div>
        </div>
      </div>
      <Button look="quiet" glyph="reload" onClick={() => setTurned((t) => !t)}>
        {turned ? "Show the front" : "Turn over for the QR code"}
      </Button>
    </div>
  );
}
