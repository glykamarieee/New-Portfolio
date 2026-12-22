"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { copyText, openApp } from "@/lib/actions";
import { projectsUsing, site } from "@/lib/content";
import { appPath } from "@/lib/links";
import { useMenus } from "@/lib/store/ui";
import type { Service } from "@/content/types";
import { SERVICE_COLOR, ServiceArt } from "../figures/service-art";
import { EmblemTile } from "../icons/app-icons";
import type { GlyphName } from "../icons/glyphs";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { CopyIcon, LinkButton, Todo } from "../ui/bits";
import { SideHeading, SideItem, Toolbar } from "../ui/panes";

const { services, profile } = site;
const categories = [...new Set(services.map((s) => s.category))];
const glyphs: Record<string, GlyphName> = { Development: "code", Design: "layout", Video: "film" };

/** Listings the way a store lays them out: one large, the rest in rows. */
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
            <span className="relative size-[32px] flex-none overflow-hidden rounded-full">
              <Image src={profile.portrait} alt="" fill sizes="32px" className="object-cover object-top" />
            </span>
            <span className="min-w-0 truncate font-medium">{profile.name}</span>
          </button>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <Toolbar lights={compact} className="border-b-0" title={service ? undefined : title} back={service ? { label: category ?? "Services", onClick: () => setParams({}) } : undefined} />
        <div key={title} className="scroll min-h-0 flex-1">
          {service ? <Listing service={service} /> : <Shelf list={category ? services.filter((s) => s.category === category) : services} category={category} onOpen={(s) => setParams({ item: s.id })} />}
        </div>
      </div>
    </div>
  );
}

function Get({ service, large }: { service: Service; large?: boolean }) {
  return (
    <button
      type="button"
      aria-label={`Get ${service.name}. Opens Mail with it filled in.`}
      onClick={(e) => openApp("mail", { item: service.id }, e.currentTarget)}
      className={`relative z-10 flex-none rounded-full font-semibold transition-[filter] duration-150 hover:brightness-95 active:brightness-90 phone:min-h-[36px] tablet:min-h-[40px] ${large ? "min-h-[32px] bg-accent px-6 text-white" : "min-h-[28px] bg-accent-soft px-4 text-accent-text"}`}
    >
      Get
    </button>
  );
}

function Shelf({ list, category, onOpen }: { list: Service[]; category: string | null; onOpen: (s: Service) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const [first, ...rest] = list;
  return (
    <div ref={box} className="px-5 pb-6 phone:px-4">
      {first && (
        <article className="group relative overflow-hidden rounded-[12px] text-white" style={{ background: SERVICE_COLOR[first.icon] }}>
          <ServiceArt kind={first.icon} className="block h-[250px] w-full phone:h-[200px]" />
          <div className="flex items-end justify-between gap-4 p-4 phone:p-3.5">
            <div className="min-w-0">
              <h3 className="text-2xl font-semibold leading-tight tracking-[-0.02em]">
                <button type="button" onClick={() => onOpen(first)} className="text-left outline-white after:absolute after:inset-0">
                  {first.name}
                </button>
              </h3>
              <p className="mt-0.5 text-base text-white/90">{first.subtitle}</p>
            </div>
            <button
              type="button"
              aria-label={`Get ${first.name}. Opens Mail with it filled in.`}
              onClick={(e) => openApp("mail", { item: first.id }, e.currentTarget)}
              className="relative z-10 min-h-[32px] flex-none rounded-full bg-white px-6 font-semibold text-[#1d1d1f] outline-white hover:brightness-95 active:brightness-90 touch:min-h-[44px]"
            >
              Get
            </button>
          </div>
        </article>
      )}
      {rest.length > 0 && (
        <section className="mt-5" aria-label={category ? `More in ${category}` : "More services"}>
          <h3 className="mb-1 text-lg font-semibold tracking-[-0.01em]">{category ? "Also here" : "More services"}</h3>
          <ul className={`grid gap-x-8 ${w > 600 ? "grid-cols-2" : ""}`}>
            {rest.map((s) => (
              <li key={s.id} className="relative flex items-center gap-3.5 border-b border-line py-3">
                <EmblemTile emblem={s.icon} color={SERVICE_COLOR[s.icon]} size={58} />
                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-semibold leading-snug">
                    <button type="button" onClick={() => onOpen(s)} className="text-left after:absolute after:inset-0">
                      {s.name}
                    </button>
                  </h4>
                  <p className="text-label-2">{s.subtitle}</p>
                </div>
                <Get service={s} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Listing({ service: s }: { service: Service }) {
  const box = useRef<HTMLElement>(null);
  const { w } = useSize(box);
  const wide = w > 560;
  const proof = projectsUsing(s.proof);
  const facts = [
    { name: "Category", value: s.category },
    { name: "Made by", value: profile.name },
    ...(profile.availability ? [{ name: "Status", value: profile.availability }] : []),
    ...(proof.length ? [{ name: "Seen in", value: `${proof.length} ${proof.length === 1 ? "project" : "projects"}` }] : []),
  ];
  return (
    <article ref={box} className="selectable px-6 pb-8 phone:px-4">
      <header className="flex items-start gap-4">
        <EmblemTile emblem={s.icon} color={SERVICE_COLOR[s.icon]} size={104} className="phone:size-[84px]" />
        <div className="min-w-0 flex-1">
          <h3 className="text-2xl font-semibold leading-tight tracking-[-0.02em]">{s.name}</h3>
          <p className="mt-0.5 text-base text-label-2">{s.subtitle}</p>
          <div className="mt-3 flex items-center gap-2">
            <Get service={s} large />
            <CopyIcon text={typeof window === "undefined" ? "" : window.location.origin + appPath("appstore", { item: s.id })} label="Copy link to this service" />
          </div>
        </div>
      </header>

      <dl className={`mt-5 border-y border-line py-3 ${wide ? "flex divide-x divide-line text-center" : "grid grid-cols-2 gap-x-4 gap-y-2.5"}`}>
        {facts.map((f) => (
          <div key={f.name} className={wide ? "flex-1 px-3" : ""}>
            <dt className="text-xs text-label-2">{f.name}</dt>
            <dd className="font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>

      <ServiceArt kind={s.icon} className="mt-5 block aspect-[8/3] min-h-[200px] w-full rounded-[10px]" />

      <div className={`mt-5 grid gap-x-10 gap-y-6 ${wide ? "grid-cols-[1.15fr_1fr]" : ""}`}>
        <p className="max-w-[56ch] text-base">{s.description}</p>
        <section>
          <h4 className="text-lg font-semibold">What you get</h4>
          <ul className="mt-1.5 space-y-1.5">
            {s.includes.map((line) => (
              <li key={line} className="flex gap-2">
                <Glyph name="check" size={16} className="mt-px flex-none text-good" />
                {line}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6">
        {proof.length > 0 && <h4 className="text-lg font-semibold">See it in</h4>}
        <ul>
          {proof.map((p) => (
            <li key={p.slug} className="relative flex items-center gap-3 border-b border-line py-2.5">
              <EmblemTile emblem={p.emblem} color={p.color.base} size={36} />
              <div className="min-w-0 flex-1">
                <button type="button" onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)} className="font-semibold after:absolute after:inset-0">
                  {p.title}
                </button>
                <p className="text-label-2">{p.tagline}</p>
              </div>
              <Glyph name="right" size={14} className="text-label-3" />
            </li>
          ))}
        </ul>
        {!proof.length && (
          <div className="flex flex-wrap items-center gap-3">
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
      </section>
    </article>
  );
}
