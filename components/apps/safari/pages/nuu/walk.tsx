"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useCalm } from "@/lib/hooks";
import { LaptopFrame, PhoneFrame } from "../../../../devices/frames";
import { useSize } from "../../../../system/window-context";
import { Act, Away, type PageProps } from "../../kit";
import { Wordmark } from "./wordmark";

/** Frames of the hall, rendered in Blender for the cafe's website. */
const REELS = {
  wide: { dir: "/media/cafe/wide", count: 33, canvas: [1440, 900], site: "/media/projects/cafe-hall.webp", step: 0.033 },
  tall: { dir: "/media/cafe/tall", count: 19, canvas: [585, 1266], site: "/media/projects/cafe-phone-hall.webp", step: 0.044 },
} as const;
/** Up to here you walk. After it the hall shrinks into the screen it was made for. */
const TABLE = 0.7;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ramp = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const show = (el: HTMLElement | null, opacity: number, transform = "") => {
  if (!el) return;
  el.style.opacity = opacity.toFixed(3);
  el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
  el.style.transform = transform;
};
/** Where an element sits inside another, whatever the window is doing at the time. */
const within = (el: HTMLElement, root: HTMLElement) => {
  let [x, y] = [0, 0];
  for (let at: HTMLElement | null = el; at && at !== root; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
};

export function Walk({ project: p, go }: PageProps) {
  const calm = useCalm();
  const host = useRef<HTMLElement>(null);
  const { w } = useSize(host);
  const [high, setHigh] = useState(0);
  const reel = w >= 768 ? "wide" : "tall";
  useLayoutEffect(() => {
    const scroller = host.current?.closest<HTMLElement>(".scroll");
    if (!scroller) return;
    const measure = () => setHigh(scroller.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);
  const buttons = (
    <>
      {p.live && (
        <Act look="light" onClick={() => go(`${p.slug}#live`)}>
          <span aria-hidden="true" className="live-dot" />
          Walk into the live site
        </Act>
      )}
      {p.code && <Away href={p.code}>Read the code</Away>}
    </>
  );
  return (
    <header ref={host} className="relative bg-[#241b15] text-[#f6efe4]" style={{ height: calm || !high ? undefined : high * 4.4 }}>
      <h2 className="sr-only">{p.title}</h2>
      {w > 0 && high > 0 && <Stage key={`${reel}${calm}`} reel={reel} high={Math.max(high, 460)} calm={calm} project={p} buttons={buttons} />}
    </header>
  );
}

function Stage({ reel, high, calm, project: p, buttons }: { reel: keyof typeof REELS; high: number; calm: boolean; project: PageProps["project"]; buttons: ReactNode }) {
  const { dir, count, canvas: [cw, ch], site, step } = REELS[reel];
  const wide = reel === "wide";
  const stage = useRef<HTMLDivElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLElement>(null);
  const made = useRef<HTMLParagraphElement>(null);
  const stay = useRef<HTMLParagraphElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const file = (i: number) => `${dir}/${String(i).padStart(2, "0")}.webp`;

  useEffect(() => {
    if (calm) return;
    const root = stage.current!, scroller = root.closest<HTMLElement>(".scroll")!, section = root.parentElement!;
    const g = canvas.current!.getContext("2d", { alpha: false })!;
    const frames: (HTMLImageElement | undefined)[] = [];
    let raf = 0, now = -1, gone = false, fit = { s: 1, dx: 0, dy: 0, sx: 0, sy: 0, fx: 0, fy: 0, cx: 0, cy: 0 };

    const measure = () => {
      const d = within(device.current!, root), s = within(screen.current!, root);
      const [cx, cy] = [root.clientWidth / 2, root.clientHeight / 2], [sx, sy] = [s.x - d.x + s.w / 2, s.y - d.y + s.h / 2];
      fit = { s: Math.max(root.clientWidth / s.w, root.clientHeight / s.h) * 1.01, dx: d.x, dy: d.y, sx, sy, fx: d.x + sx, fy: d.y + sy, cx, cy };
      now = -1;
      wake();
    };
    const paint = (img: HTMLImageElement, zoom: number, alpha: number) => {
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * zoom, iw = img.naturalWidth * s, ih = img.naturalHeight * s;
      g.globalAlpha = alpha;
      g.drawImage(img, (cw - iw) / 2, (ch - ih) / 2, iw, ih);
    };
    const draw = (v: number) => {
      const at = clamp(v / TABLE) * (count - 1);
      let a = Math.floor(at), b = a + 1;
      while (a >= 0 && !frames[a]) a--;
      while (b < count && !frames[b]) b++;
      if (a >= 0) {
        const gap = b < count ? b - a : 0, f = gap ? (at - a) / gap : 0, mix = clamp((f - 0.25) / 0.5);
        paint(frames[a]!, 1 + f * gap * step, 1);
        if (gap && mix) paint(frames[b]!, 1 - (1 - f) * gap * step * 0.6, mix);
        canvas.current!.style.opacity = "1";
      }
      const k = 1 - ramp(v, TABLE + 0.03, 0.9), s = fit.s ** k;
      const x = fit.fx + (fit.cx - fit.fx) * k, y = fit.fy + (fit.cy - fit.fy) * k;
      device.current!.style.transform = `translate3d(${(x - fit.dx - s * fit.sx).toFixed(2)}px,${(y - fit.dy - s * fit.sy).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
      const open = 1 - ramp(v, 0.01, 0.1);
      show(title.current, 1 - ramp(v, 0.004, 0.05));
      show(mark.current, open, `scale(${(1 + (1 - open) * 0.7).toFixed(3)})`);
      show(shade.current, open);
      show(made.current, ramp(v, 0.16, 0.2) * (1 - ramp(v, 0.34, 0.38)));
      show(stay.current, ramp(v, 0.5, 0.54) * (1 - ramp(v, 0.68, 0.72)));
      show(page.current, ramp(v, 0.8, 0.9));
      const said = ramp(v, 0.82, 0.92);
      show(end.current, said, `translate3d(0,${((1 - said) * 26).toFixed(1)}px,0)`);
    };
    const tick = () => {
      raf = 0;
      const goal = clamp((scroller.scrollTop - section.offsetTop) / Math.max(1, section.offsetHeight - root.offsetHeight));
      const next = now < 0 || Math.abs(goal - now) < 0.0004 ? goal : now + (goal - now) * 0.17;
      const moved = next !== now;
      now = next;
      if (moved) {
        draw(now);
        raf = requestAnimationFrame(tick);
      }
    };
    const wake = () => {
      if (!raf && !gone) raf = requestAnimationFrame(tick);
    };

    const order = new Set([0, count - 1]);
    for (const gap of [8, 4, 2, 1]) for (let i = 0; i < count; i += gap) order.add(i);
    const queue = [...order];
    const load = async () => {
      for (let i = queue.shift(); i !== undefined && !gone; i = queue.shift()) {
        const img = new window.Image();
        img.src = file(i);
        await img.decode().then(() => {
          frames[i] = img;
          if (now >= 0 && !gone) draw(now);
        }, () => undefined);
      }
    };
    for (let i = 0; i < 4; i++) void load();
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(device.current!);
    scroller.addEventListener("scroll", wake, { passive: true });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      scroller.removeEventListener("scroll", wake);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` gives each reel its own stage
  }, [calm]);

  const inside = (
    <div ref={screen} className="absolute inset-0 z-30 overflow-hidden bg-[#241b15]">
      {!calm && <Image src={file(0)} alt="" fill unoptimized loading="eager" fetchPriority="high" className="object-cover" />}
      {!calm && <canvas ref={canvas} width={cw} height={ch} aria-hidden="true" className="absolute inset-0 size-full opacity-0" />}
      <div ref={page} className={`absolute inset-0 ${calm ? "" : "invisible"}`}>
        <Image src={site} alt={p.images[0]?.alt ?? ""} fill sizes={wide ? "680px" : "240px"} className="object-cover object-top" />
      </div>
    </div>
  );

  return (
    <div ref={stage} className={`${calm ? "relative" : "sticky top-0"} overflow-hidden`} style={{ height: high }}>
      <div className={`absolute inset-0 grid ${wide ? "grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-[4cqw] pl-12 pr-[3cqw]" : "content-start justify-items-center gap-7 px-5 pt-9 text-center"}`}>
        <div ref={end} className={`relative ${wide ? "" : "max-w-[340px]"} ${calm ? "" : "invisible"}`}>
          <Wordmark className={`${wide ? "h-[58px]" : "mx-auto h-[40px]"} w-auto`} />
          <p className={`mt-5 font-nuu leading-[1.02] ${wide ? "text-[min(56px,5.2cqw)]" : "text-[30px]"}`}>You just walked through a website</p>
          <p className="mt-4 text-base leading-[1.55] opacity-85">{p.tagline}. {p.role}, {p.year}.</p>
          <div className={`mt-6 flex flex-wrap gap-2 ${wide ? "" : "justify-center"}`}>{buttons}</div>
        </div>
        <div ref={device} className={`relative origin-top-left will-change-transform ${wide ? "w-full" : "w-[210px]"}`}>
          {wide ? <LaptopFrame notch={false}>{inside}</LaptopFrame> : <PhoneFrame dark>{inside}</PhoneFrame>}
        </div>
      </div>

      {!calm && (
        <>
          <i ref={shade} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(30_20_13/.32),transparent_34%,rgb(30_20_13/.2)_52%,rgb(30_20_13/.9))]" />
          <div ref={mark} aria-hidden="true" className={`pointer-events-none absolute inset-x-0 flex justify-center ${wide ? "bottom-[24%]" : "bottom-[47%]"}`}>
            <Wordmark className="h-auto w-[min(74cqw,520px)]" />
          </div>
          <div ref={title} className={`absolute inset-x-0 bottom-0 ${wide ? "flex items-end justify-between gap-10 px-12 pb-9" : "px-5 pb-7 text-center"}`}>
            <div>
              <p className="text-[19px] leading-[1.35] @3xl:text-[22px]">{p.tagline}</p>
              <p className="mt-1 text-sm opacity-85">{p.role}, {p.year}</p>
            </div>
            <div className={`flex flex-none flex-wrap items-center gap-2 ${wide ? "" : "mt-5 justify-center"}`}>{buttons}</div>
            <p className={`${wide ? "absolute left-1/2 -translate-x-1/2" : "mt-5"} flex flex-col items-center gap-2 text-sm`}>
              Scroll to walk in
              <i aria-hidden="true" className="nuu-hint block h-[26px] w-px bg-current" />
            </p>
          </div>
          <Caption at={made}>Every pole, chair and cup was modeled in Blender</Caption>
          <Caption at={stay}>Come for coffee, stay for the calm</Caption>
        </>
      )}
    </div>
  );
}

const Caption = ({ at, children }: { at: React.RefObject<HTMLParagraphElement | null>; children: ReactNode }) => (
  <p ref={at} className="pointer-events-none invisible absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgb(26_17_10/.86)_62%)] px-6 pb-[9%] pt-24 text-center font-nuu text-[30px] leading-[1.05] @3xl:pb-[6%] @3xl:text-[40px]">{children}</p>
);
