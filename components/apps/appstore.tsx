"use client";

import { useEffect, useRef, useState } from "react";
import { copyText, openApp } from "@/lib/actions";
import { apps } from "@/lib/apps";
import { kinds } from "@/lib/blueprint";
import { projectsUsing, site } from "@/lib/content";
import { appPath } from "@/lib/links";
import { useMenus } from "@/lib/store/ui";
import type { Service } from "@/content/types";
import type { GlyphName } from "../icons/glyphs";
import { Glyph } from "../icons/glyphs";
import { ProjectIcon } from "../icons/project-icon";
import { useSize, useWindow } from "../system/window-context";
import { CopyIcon, LinkButton, Todo } from "../ui/bits";
import { SideHeading, SideItem, Toolbar } from "../ui/panes";
import { Portrait } from "../ui/portrait";
import { LOOKS, ServiceArt } from "./appstore/art";
import { Drawing, PAPER } from "./blueprint/sheet";
import { isTall, Product } from "./safari/kit";

const { services, profile } = site;
const categories = [...new Set(services.map((s) => s.category))];
const glyphs: Record<string, GlyphName> = { Development: "code", Design: "layout", Video: "film" };

/** What is on offer, each shown by a working piece of it. */
export default function AppStore() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const [category, setCategory] = useState<string | null>(null);
  const service = services.find((s) => s.id === params.item);
  const title = service?.name ?? category ?? "Services";
  const pick = (to: string | null) => {
    setCategory(to);
    setParams({});
  };

  useEffect(() => setTitle(title), [title, setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "Store",
        items: [
          { label: "All Services", checked: !service && !category, run: () => pick(null) },
          ...categories.map((c) => ({ label: c, checked: !service && category === c, run: () => pick(c) })),
          "divider",
          { label: "Get This Service", disabled: !service, run: () => service && openApp("mail", { item: service.id }) },
          { label: "Copy Link", disabled: !service, run: () => service && void copyText(window.location.origin + appPath("appstore", { item: service.id })) },
        ],
      },
    ],
    [service?.id, category],
  );

  return (
    <div className="flex h-full">
      {!compact && (
        <div className="vibrant flex w-[214px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
          <div data-drag className="h-[52px] flex-none" />
          <nav aria-label="Categories" className="scroll flex-1 px-[10px]">
            <SideItem glyph="bolt" label="All services" active={!service && !category} onClick={() => pick(null)} />
            <SideHeading>Categories</SideHeading>
            {categories.map((c) => (
              <SideItem key={c} glyph={glyphs[c] ?? "blocks"} label={c} note={services.filter((s) => s.category === c).length} active={!service && category === c} onClick={() => pick(c)} />
            ))}
          </nav>
          <button type="button" onClick={(e) => openApp("contacts", undefined, e.currentTarget)} className="m-[10px] flex items-center gap-2 rounded-[8px] px-1.5 py-2 text-left hover:bg-fill">
            <Portrait size={32} />
            <span className="min-w-0 truncate font-medium">{profile.name}</span>
          </button>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <Toolbar lights={compact} className="border-b-0" title={service ? undefined : title === "Services" ? "What I can make for you" : title} back={service ? { label: category ?? "Services", onClick: () => setParams({}) } : undefined} />
        <div key={title} className="scroll min-h-0 flex-1">
          {service ? <Listing service={service} /> : <Shelf list={category ? services.filter((s) => s.category === category) : services} onOpen={(s) => setParams({ item: s.id })} />}
        </div>
      </div>
    </div>
  );
}

const Get = ({ service, light }: { service: Service; light?: boolean }) => (
  <button
    type="button"
    aria-label={`Get ${service.name}. Opens Mail with it filled in.`}
    onClick={(e) => openApp("mail", { item: service.id }, e.currentTarget)}
    className={`relative z-20 min-h-[32px] flex-none rounded-full px-6 text-sm font-semibold transition-[filter,scale] duration-150 hover:brightness-95 active:scale-95 touch:min-h-[44px] ${light ? "bg-white text-[#16181b] outline-white" : "bg-accent text-white"}`}
  >
    Get
  </button>
);

/* ------------------------------------------------------------------- shelf */

function Shelf({ list, onOpen }: { list: Service[]; onOpen: (s: Service) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const pairs = w > 560;
  // One wide card, then pairs whose larger half changes sides.
  const [first, ...rest] = list;
  const rows = pairs ? rest.flatMap((s, i) => (i % 2 ? [] : [rest.slice(i, i + 2)])) : rest.map((s) => [s]);
  return (
    <div ref={box} className="space-y-4 px-5 pb-6 phone:px-4">
      {first && <Card service={first} wide={pairs} onOpen={onOpen} height={pairs ? 330 : 420} />}
      {rows.map((row, i) => (
        <div key={row[0].id} className="grid gap-4" style={{ gridTemplateColumns: row.length < 2 ? "minmax(0,1fr)" : i % 2 ? "minmax(0,11fr) minmax(0,9fr)" : "minmax(0,9fr) minmax(0,11fr)" }}>
          {row.map((s) => <Card key={s.id} service={s} wide={pairs && row.length < 2} onOpen={onOpen} height={pairs && row.length < 2 ? 330 : 420} />)}
        </div>
      ))}
    </div>
  );
}

function Card({ service: s, wide, height, onOpen }: { service: Service; wide: boolean; height: number; onOpen: (s: Service) => void }) {
  const look = LOOKS[s.icon];
  // These two pictures fill the card, so their words stand on a plain strip above them.
  const strip = s.icon === "layout" || s.icon === "camera";
  const words = (
    <>
      <h3 className={`font-bold leading-[1.02] tracking-[-0.04em] ${wide && !strip ? "max-w-[7.4em] text-[clamp(30px,4.6cqw,42px)]" : "text-[clamp(23px,8.3cqw,28px)]"}`}>
        <button type="button" onClick={() => onOpen(s)} className="text-left outline-current after:absolute after:inset-0">{s.name}</button>
      </h3>
      <p className={`mt-1.5 text-base font-medium leading-snug ${look.light ? "text-white/85" : "text-label-2"}`}>{s.subtitle}</p>
    </>
  );
  return (
    <article className={`group relative isolate flex flex-col overflow-hidden rounded-[22px] [container-type:inline-size] ${look.light ? "text-white" : ""}`} style={{ height, background: look.ground }}>
      {strip ? (
        <>
          <div className="flex flex-none items-start justify-between gap-4 p-5 pb-4">
            <div className="min-w-0">{words}</div>
            <Get service={s} light={look.light} />
          </div>
          <div className="relative min-h-0 flex-1"><ServiceArt kind={s.icon} wide={wide} /></div>
        </>
      ) : (
        <>
          <ServiceArt kind={s.icon} wide={wide} />
          <div className={`pointer-events-none relative p-5 *:pointer-events-auto ${wide ? "w-[44%] pt-7" : "pr-[92px]"}`}>
            {words}
            <div className={wide ? "mt-5" : "absolute right-5 top-5"}><Get service={s} light={look.light} /></div>
          </div>
        </>
      )}
    </article>
  );
}

/** The way to Blueprint, with this service already on the sheet. */
function PlanIt({ service }: { service: Service }) {
  const kind = kinds.find((k) => k.id === service.id);
  if (!kind || !apps.blueprint.visible) return null;
  const [w, h] = kind.size;
  const scale = 76 / h;
  return (
    <button type="button" onClick={(e) => openApp("blueprint", { item: service.id }, e.currentTarget)} className="group mt-8 flex w-full items-center gap-5 overflow-hidden rounded-[18px] px-6 py-5 text-left text-white outline-offset-2 phone:gap-4 phone:px-4" style={PAPER}>
      <span className="flex-none" style={{ width: w * scale, height: 76 }}>
        <Drawing kind={kind} part={kind.base} scale={scale} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold leading-snug">Plan it in Blueprint</span>
        <span className="mt-0.5 block text-white/85">Pick the {kind.unit[1]} and see them drawn, then send me the plan.</span>
      </span>
      <Glyph name="right" size={20} className="flex-none transition-transform group-hover:translate-x-1" />
    </button>
  );
}

/* ----------------------------------------------------------------- listing */

function Listing({ service: s }: { service: Service }) {
  const box = useRef<HTMLElement>(null);
  const { w } = useSize(box);
  const wide = w > 560;
  const proof = projectsUsing(s.proof);
  const look = LOOKS[s.icon];
  const downloads = proof.find((p) => p.downloads)?.downloads ?? [];
  return (
    <article ref={box} className="selectable px-5 pb-9 phone:px-4">
      <div className={`group relative isolate overflow-hidden rounded-[22px] [container-type:inline-size] ${look.light ? "text-white" : ""}`} style={{ height: wide ? 330 : 300, background: look.ground }}>
        <ServiceArt kind={s.icon} wide={wide} alone />
      </div>
      <header className="mt-6 flex items-start justify-between gap-5">
        <div className="min-w-0">
          <h3 className="text-3xl font-bold leading-[1.04] tracking-[-0.038em]">{s.name}</h3>
          <p className="mt-1.5 text-lg text-label-2">{s.subtitle}</p>
        </div>
        <div className="flex flex-none items-center gap-1.5 pt-1">
          <CopyIcon text={typeof window === "undefined" ? "" : window.location.origin + appPath("appstore", { item: s.id })} label="Copy link to this service" />
          <Get service={s} />
        </div>
      </header>

      <div className={`mt-6 grid gap-x-12 gap-y-7 ${wide ? "grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]" : ""}`}>
        <p className="max-w-[48ch] text-lg leading-[1.58]">{s.description}</p>
        <section aria-label="What you get">
          <ul className="border-t border-line-2">
            {s.includes.map((line) => (
              <li key={line} className="flex gap-3 border-b border-line py-2.5 text-base font-medium">
                <Glyph name="check" size={17} className="mt-[3px] flex-none text-good" />
                {line}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <PlanIt service={s} />

      {downloads.length > 0 && (
        <section className="mt-10">
          <h4 className="text-xl font-semibold tracking-[-0.02em]">Try one now</h4>
          <ul className={`mt-2 grid gap-x-10 ${wide ? "grid-cols-2" : ""}`}>
            {downloads.map((d) => (
              <li key={d.device} className="flex items-center gap-3.5 border-b border-line py-3">
                <ProjectIcon slug={d.device === "watch" ? "safetrack-watch" : "safetrack"} size={52} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-label-2">{d.needs}, {d.size}</p>
                </div>
                <LinkButton href={d.url} className="!bg-accent-soft !text-accent-text !shadow-none">APK</LinkButton>
              </li>
            ))}
          </ul>
        </section>
      )}

      {proof.length > 0 ? (
        <section className="mt-10">
          <h4 className="text-xl font-semibold tracking-[-0.02em]">See it in</h4>
          <ul className={`mt-3 grid gap-4 ${wide && proof.length > 1 ? "grid-cols-2" : ""}`}>
            {proof.map((p) => (
              <li key={p.slug} className="group relative h-[218px] overflow-hidden rounded-[20px]" style={{ background: p.color.base, color: p.color.ink }}>
                <div className={`p-4 ${isTall(p.slug) ? "max-w-[62%]" : ""}`}>
                  <button type="button" onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)} className="text-xl font-bold tracking-[-0.03em] outline-current after:absolute after:inset-0">{p.title}</button>
                  <p className="text-sm font-medium opacity-85">{p.tagline}</p>
                </div>
                <div aria-hidden="true" className={`absolute transition-transform duration-500 ease-out-soft group-hover:-translate-y-2 ${isTall(p.slug) ? `right-5 w-[136px] ${p.slug === "safetrack-watch" ? "top-[42px]" : "top-[66px]"}` : "left-[12%] right-[-9%] top-[80px]"}`}>
                  <Product slug={p.slug} sizes="340px" />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Todo file="content/services.ts">A project or video that shows this service</Todo>
          {profile.socials
            .filter((x) => s.category === "Video" && x.url && /film/i.test(x.label))
            .map((x) => (
              <LinkButton key={x.url} href={x.url} glyph="film">
                See {x.handle} on Instagram
              </LinkButton>
            ))}
        </div>
      )}
    </article>
  );
}
