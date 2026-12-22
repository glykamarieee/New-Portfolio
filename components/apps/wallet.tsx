"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { month } from "@/lib/dates";
import { useCalm } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { play } from "@/lib/sound";
import { useMenus } from "@/lib/store/ui";
import type { Certificate } from "@/content/types";
import { useSize, useWindow } from "../system/window-context";
import { Button, LinkButton, Todo } from "../ui/bits";
import { Lightbox } from "../ui/lightbox";
import { QrCode } from "../ui/qr";

const passes = site.certificates;
const STRIP = 66;
const PASS = 196;

/** A stack of passes. One lifts out and opens; the rest wait at the bottom. */
export default function Wallet() {
  const { id, params, setParams, setTitle } = useWindow();
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null);
  const { h } = useSize(box);
  const [hover, setHover] = useState<number | null>(null);
  const [large, setLarge] = useState<number | null>(null);
  const at = passes.findIndex((p) => p.id === params.item);
  const open = passes[at];
  const show = (pass?: Certificate) => {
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
          { label: "Close Pass", disabled: !open, run: () => show() },
          { label: "Copy Link to Pass", disabled: !open, run: () => open && void copyText(window.location.origin + appPath("wallet", { item: open.id })) },
          "divider",
          ...passes.map((p) => ({ label: p.title, checked: p.id === open?.id, run: () => show(p) })),
        ],
      },
    ],
    [open?.id],
  );

  // The strips squeeze together before the stack needs to scroll.
  const strip = Math.max(50, Math.min(STRIP, (h - PASS - 12) / Math.max(1, passes.length - 1)));
  const rest = h - 58;
  let waiting = 0;

  return (
    <div
      className="relative flex h-full flex-col bg-[#ececea] dark:bg-[#17181a]"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open && large === null) {
          e.stopPropagation();
          show();
          document.querySelector<HTMLElement>(`[data-pass="${open.id}"]`)?.focus();
        }
      }}
    >
      <div data-drag className="lights-gap flex h-[52px] flex-none items-center justify-between pr-3">
        <h2 className="text-lg font-semibold">{open ? "Pass" : "Certificates"}</h2>
        {open && (
          <Button look="quiet" onClick={() => show()}>
            Done
          </Button>
        )}
      </div>
      <div ref={box} className={`relative min-h-0 flex-1 ${open ? "overflow-hidden" : "scroll"}`}>
        <ul className="relative mx-auto w-[calc(100%-32px)] max-w-[440px]" style={{ height: open ? "100%" : (passes.length - 1) * strip + PASS + 14 }}>
          {h > 0 &&
            passes.map((pass, i) => {
              const active = i === at;
              const y = open ? (active ? 0 : rest + waiting++ * 7) : i * strip - (hover === i && i > 0 ? 12 : 0);
              return (
                <motion.li
                  key={pass.id}
                  className="absolute inset-x-0 top-0"
                  style={{ zIndex: active ? 0 : i + 1 }}
                  initial={false}
                  animate={{ y }}
                  transition={calm ? { duration: 0 } : { type: "spring", visualDuration: 0.42, bounce: 0.16 }}
                >
                  <Pass
                    pass={pass}
                    open={active}
                    height={active ? h - 74 : PASS}
                    inert={Boolean(open) && !active}
                    onHover={(on) => setHover(on ? i : null)}
                    onToggle={() => show(active ? undefined : pass)}
                    onEnlarge={() => setLarge(i)}
                  />
                </motion.li>
              );
            })}
        </ul>
      </div>
      <Lightbox pictures={passes.map((p) => ({ src: p.image, alt: p.imageAlt, caption: p.title, width: 1600, height: 1130 }))} at={large} group="wallet" onChange={setLarge} />
    </div>
  );
}

function Pass({
  pass, open, height, inert, onHover, onToggle, onEnlarge,
}: {
  pass: Certificate;
  open: boolean;
  height: number;
  /** Waiting at the bottom while another pass is open. */
  inert: boolean;
  onHover: (on: boolean) => void;
  onToggle: () => void;
  onEnlarge: () => void;
}) {
  return (
    <article
      className="relative flex flex-col overflow-hidden rounded-[14px] text-white shadow-[0_0_0_0.5px_rgb(0_0_0/.3),0_-3px_12px_-3px_rgb(0_0_0/.32)]"
      style={{ background: pass.color, height }}
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover(true)}
      onPointerLeave={() => onHover(false)}
    >
      <button
        type="button"
        data-pass={pass.id}
        aria-expanded={open}
        tabIndex={inert ? -1 : 0}
        onClick={onToggle}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && onHover(true)}
        onBlur={() => onHover(false)}
        className={`block w-full flex-none rounded-[14px] px-4 pb-3 pt-3 text-left outline-offset-[-4px] outline-white ${open ? "" : "h-full"}`}
      >
        <span className={`flex flex-col ${open ? "" : "h-full"}`}>
          <span className={`text-base font-semibold leading-snug ${open ? "" : "truncate"}`}>{pass.title}</span>
          <span className="flex justify-between gap-3 text-xs text-white/90">
            <span className={open ? "" : "truncate"}>{pass.issuer}</span>
            <span className="tnum flex-none">{month(pass.date)}</span>
          </span>
        </span>
      </button>

      {!open && <p className="pointer-events-none absolute inset-x-4 bottom-4 text-sm text-white/90">{pass.detail}</p>}

      {/* The tear line. */}
      <span aria-hidden="true" className={`pointer-events-none absolute inset-x-[14px] border-t-[1.5px] border-dashed border-white/35 ${open ? "hidden" : "top-[64px]"}`} />
      {!open &&
        ["-left-[8px]", "-right-[8px]"].map((side) => <span key={side} aria-hidden="true" className={`absolute top-[56px] size-[16px] rounded-full bg-black/25 ${side}`} />)}

      {open && (
        <div className="selectable scroll flex min-h-0 flex-1 flex-col bg-window text-label">
          <button type="button" onClick={onEnlarge} aria-label={`Enlarge the document: ${pass.imageAlt}`} className="relative block min-h-[180px] w-full flex-1 cursor-zoom-in bg-[#e3e4e6] outline-offset-[-4px] dark:bg-[#0f1011]">
            <Image src={pass.image} alt={pass.imageAlt} fill sizes="440px" className="object-contain p-3" />
          </button>
          <div className="flex-none space-y-3 p-4">
            <p>{pass.detail}</p>
            {pass.url ? (
              <div className="flex items-center gap-4">
                <QrCode text={pass.url} size={84} label="QR code for the credential page" />
                <div>
                  <p className="mb-2 text-label-2">Check it on the issuer&rsquo;s own page.</p>
                  <LinkButton href={pass.url} look="primary">
                    Verify online
                  </LinkButton>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-[34ch] text-label-2">
                  Issued by {pass.issuer}. There is no online record, so the document itself is shown.
                </p>
                <Button look="primary" onClick={onEnlarge}>
                  View document
                </Button>
              </div>
            )}
            {!pass.url && SHOW_TODO && <Todo file="content/certificates.ts">Verification link, if the issuer has one</Todo>}
          </div>
        </div>
      )}
    </article>
  );
}
