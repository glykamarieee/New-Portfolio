"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { site, stackOf } from "@/lib/content";
import type { Project } from "@/content/types";
import { LaptopFrame, PhoneFrame, WatchFrame } from "../../devices/frames";
import { WatchApp } from "../../devices/watch-app";
import { Brand, hasBrand } from "../../icons/brand";
import { Glyph, type GlyphName } from "../../icons/glyphs";
import { ProjectIcon } from "../../icons/project-icon";

/** Each project page wears the colors and the typeface of the project itself. */
export interface Skin {
  font: string;
  bg: string;
  ink: string;
  muted: string;
  line: string;
  card: string;
  accent: string;
}
export interface PageProps {
  project: Project;
  go: (slug: string) => void;
  /** Opens a picture from the project's list, large. */
  zoom: (at: number) => void;
  viewing: boolean;
}

export function Sheet({ skin, label, children }: { skin: Skin; label: string; children: ReactNode }) {
  const paint = { "--pb": skin.bg, "--pi": skin.ink, "--pm": skin.muted, "--pl": skin.line, "--pc": skin.card, "--pa": skin.accent, background: "var(--pb)", color: "var(--pi)" } as CSSProperties;
  return (
    <article aria-label={label} className={`@container relative min-h-full ${skin.font}`} style={paint}>
      {children}
    </article>
  );
}

export const WRAP = "mx-auto max-w-[1140px] px-5 @3xl:px-12";

/** A chapter: its heading on the left, the thing itself on the right. */
export function Chapter({ title, lead, children, wide, className = "" }: { title: string; lead?: ReactNode; children?: ReactNode; /** The content runs the full width, under the heading. */ wide?: boolean; className?: string }) {
  return (
    <section className={`${WRAP} mt-20 @3xl:mt-28 ${className}`}>
      <div className={wide ? "" : "grid gap-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-14"}>
        <div className={wide ? "grid gap-3 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-14" : ""}>
          <h3 className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em] [text-wrap:balance] @3xl:text-[36px]">{title}</h3>
          {lead && <p className={`max-w-[56ch] text-base leading-[1.6] text-[var(--pm)] ${wide ? "@3xl:pt-2" : "mt-4"}`}>{lead}</p>}
        </div>
        {children && <div className={wide ? "mt-9 @3xl:mt-12" : ""}>{children}</div>}
      </div>
    </section>
  );
}

/** The problem as a statement, and what came out of it beside it. */
export function Story({ project: p, big }: { project: Project; big?: ReactNode }) {
  return (
    <section className={`${WRAP} grid gap-7 pt-14 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] @3xl:gap-16 @3xl:pt-24`}>
      <p className="text-[25px] font-bold leading-[1.22] tracking-[-0.028em] [text-wrap:pretty] @3xl:text-[38px] @3xl:leading-[1.14]">{big ?? p.problem}</p>
      <p className="max-w-[46ch] self-end text-base leading-[1.6] text-[var(--pm)]">{p.outcome}</p>
    </section>
  );
}

/** Part of a real screen. The box is given in the screen's own units. */
export function Crop({ src, dark, of, box: [x, y, w, h], alt, radius = 16, sizes = "(min-width: 780px) 460px, 92vw", className = "" }: {
  src: string; dark?: string; of: [number, number]; box: [number, number, number, number]; alt: string; radius?: number; sizes?: string; className?: string;
}) {
  const inner: CSSProperties = { width: `${(of[0] / w) * 100}%`, aspectRatio: `${of[0]} / ${of[1]}`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` };
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${w} / ${h}`, borderRadius: radius }}>
      <div className="absolute" style={inner}>
        <Image src={src} alt={alt} fill sizes={sizes} className={`object-cover ${dark ? "dark:hidden" : ""}`} />
        {dark && <Image src={dark} alt="" fill sizes={sizes} className="hidden object-cover dark:block" />}
      </div>
    </div>
  );
}

const looks = {
  light: "bg-white text-[#101312] hover:bg-white/90 outline-white",
  ghost: "text-current ring-1 ring-current/45 hover:bg-current/10 outline-current",
  ink: "bg-[var(--pi)] text-[var(--pb)] hover:opacity-90",
  red: "bg-[#b42318] text-white hover:bg-[#c92a1e] outline-white",
};
const pill = "inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-[background-color,opacity,transform] active:scale-[.97] disabled:opacity-50 phone:min-h-[48px] tablet:min-h-[46px]";

export function Act({ look = "light", glyph, children, className = "", ...rest }: { look?: keyof typeof looks; glyph?: GlyphName } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`${pill} ${looks[look]} ${className}`} {...rest}>
      {glyph && <Glyph name={glyph} size={16} />}
      {children}
    </button>
  );
}

export function Away({ href, look = "ghost", children }: { href: string; look?: keyof typeof looks; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`${pill} ${looks[look]}`}>
      {children}
      <Glyph name="external" size={13} />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** What something on the page is, said plainly. */
export const Truth = ({ children, className = "" }: { children: ReactNode; className?: string }) => <p className={`text-xs leading-[1.5] ${className}`}>{children}</p>;

/** Everything it is built with, each with its own logo. */
export function BuiltWith({ project: p }: { project: Project }) {
  const stack = stackOf(p.slug);
  if (!stack.length) return null;
  return (
    <Chapter title="Built with" wide>
      <dl className="border-t border-[var(--pl)]">
        {stack.map(({ category, skills }) => (
          <div key={category} className="grid gap-x-14 gap-y-3 border-b border-[var(--pl)] py-5 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <dt className="text-base font-bold tracking-[-0.01em]">{category}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-6 gap-y-3">
                {skills.map(({ name }) => (
                  <li key={name} className="flex items-center gap-2 text-base">
                    {hasBrand(name) && <Brand name={name} size={19} />}
                    {name}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <Act look="ghost" glyph="list" className="mt-6" onClick={(e) => openApp("activity", { project: p.slug }, e.currentTarget)}>
        See what each one does
      </Act>
    </Chapter>
  );
}

/** SafeTrack's home picture says good evening, so the clock over it does too. */
export const EVENING = "6:24";

/** The project on the device it runs on, as a still picture. */
export function Product({ slug, eager, sizes = "(min-width: 780px) 420px, 80vw", strap }: { slug: string; eager?: boolean; sizes?: string; strap?: number }) {
  const still = (light: string, dark?: string) => (
    <>
      <Image src={`/media/projects/${light}.webp`} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className={`object-cover object-top ${dark ? "dark:hidden" : ""}`} />
      {dark && <Image src={`/media/projects/${dark}.webp`} alt="" fill sizes={sizes} loading="lazy" className="hidden object-cover object-top dark:block" />}
    </>
  );
  if (slug === "safetrack") return <PhoneFrame dark time={EVENING}>{still("safetrack-home", "safetrack-home-dark")}</PhoneFrame>;
  if (slug === "safetrack-watch")
    return (
      <div inert>
        <WatchFrame strap={strap}><WatchApp /></WatchFrame>
      </div>
    );
  if (slug === "nuu") return <PhoneFrame dark>{still("cafe-phone-hall")}</PhoneFrame>;
  if (slug === "queueai") return <PhoneFrame>{still("queueai-phone")}</PhoneFrame>;
  return <LaptopFrame>{still("restocksense-detail")}</LaptopFrame>;
}
export const isTall = (slug: string) => slug !== "restocksense";

/** The next project, already standing at the bottom of the page. */
export function NextUp({ project: p, go }: { project: Project; go: (slug: string) => void }) {
  const next = site.projects[(site.projects.indexOf(p) + 1) % site.projects.length];
  return (
    <footer className="mt-24 @3xl:mt-32" style={{ background: next.color.base, color: next.color.ink }}>
      <div className="group relative overflow-hidden">
        <div className={`${WRAP} grid items-end gap-6 @3xl:grid-cols-2`}>
          <div className="pt-12 @3xl:pb-14 @3xl:pt-16">
            <ProjectIcon slug={next.slug} size={56} />
            <p className="mt-6 text-base font-medium opacity-80">Next project</p>
            <h3 className="mt-1 text-[38px] font-bold leading-[1.02] tracking-[-0.04em] @3xl:text-[60px]">{next.title}</h3>
            <p className="mt-3 max-w-[34ch] text-lg opacity-90">{next.tagline}</p>
          </div>
          <div aria-hidden="true" className={`relative h-[230px] transition-transform duration-500 ease-out-soft group-hover:-translate-y-3 @3xl:h-[340px] ${isTall(next.slug) ? "mx-auto w-[210px] @3xl:w-[250px]" : "w-full"}`}>
            <div className={`absolute inset-x-0 ${next.slug === "safetrack-watch" ? "-top-[70px]" : "top-0"}`}>
              <Product slug={next.slug} />
            </div>
          </div>
        </div>
        <button type="button" onClick={() => go(next.slug)} aria-label={`Next project: ${next.title}`} className="absolute inset-0 cursor-pointer outline-offset-[-6px] outline-current" />
      </div>
      <div className="bg-[var(--pb)] text-[var(--pi)]">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 py-7`}>
          <p className="text-base text-[var(--pm)]">Want to know more about {p.title}?</p>
          <Act look="ink" glyph="mail" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>Write to {site.profile.firstName}</Act>
        </div>
      </div>
    </footer>
  );
}
