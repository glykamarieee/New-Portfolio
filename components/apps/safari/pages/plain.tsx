"use client";

import Image from "next/image";
import { EmblemTile } from "../../../icons/app-icons";
import { Act, Away, BuiltWith, Chapter, NextUp, Sheet, Story, WRAP, type PageProps, type Skin } from "../kit";

const skin: Skin = {
  font: "",
  bg: "var(--window)",
  ink: "var(--label)",
  muted: "var(--label-2)",
  line: "var(--hairline)",
  card: "var(--window-2)",
  accent: "var(--accent-text)",
};

/** Any project that has no page of its own yet. It only needs its entry in content/projects.ts. */
export function PlainPage(props: PageProps) {
  const { project: p, go, zoom } = props;
  const [first, ...rest] = p.images;
  return (
    <Sheet skin={skin} label={p.title}>
      <header style={{ background: p.color.base, color: p.color.ink }}>
        <div className={`${WRAP} pt-9 @3xl:pt-14 ${first ? "" : "pb-12"}`}>
          <div className="flex items-start gap-4">
            <EmblemTile emblem={p.emblem} color="rgb(255 255 255 / .18)" size={62} />
            <p className="pt-1 text-sm font-medium leading-[1.5]">{p.role}<br />{p.year}</p>
          </div>
          <h2 className="mt-7 text-[54px] font-bold leading-[.95] tracking-[-0.05em] @3xl:text-[92px]">{p.title}</h2>
          <p className="mt-4 max-w-[28ch] text-[22px] leading-[1.24] @3xl:text-[26px]">{p.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {p.live && <Act onClick={() => go(`${p.slug}#live`)}>Use the live site</Act>}
            {p.code && <Away href={p.code}>Read the code</Away>}
          </div>
          {p.video ? (
            <video src={p.video} controls playsInline preload="metadata" className="mt-10 w-full rounded-[18px] bg-black" aria-label={`${p.title} demo video`} />
          ) : first ? (
            <button type="button" onClick={() => zoom(0)} aria-label={`Enlarge: ${first.caption}`} className="-mb-10 mt-10 block w-full overflow-hidden rounded-[18px] outline-offset-4 outline-current">
              <Image src={first.src} alt={first.alt} width={first.width} height={first.height} sizes="(min-width: 780px) 1040px, 92vw" className="h-auto w-full" />
            </button>
          ) : null}
        </div>
      </header>
      <Story project={p} />
      {p.flow.length > 0 && (
        <Chapter title="How it works">
          <ol className="divide-y divide-[var(--pl)] border-y border-[var(--pl)]">
            {p.flow.map(({ step, detail }) => (
              <li key={step} className="py-5">
                <h4 className="text-lg font-bold">{step}</h4>
                <p className="mt-1 text-base text-[var(--pm)]">{detail}</p>
              </li>
            ))}
          </ol>
        </Chapter>
      )}
      {p.sections.map((s) => <Chapter key={s.heading} title={s.heading} lead={s.body} />)}
      {rest.length > 0 && (
        <Chapter title="Screens" wide>
          <div className="grid gap-7 @3xl:grid-cols-2">
            {rest.map((image, i) => (
              <figure key={image.src}>
                <button type="button" onClick={() => zoom(i + 1)} aria-label={`Enlarge: ${image.caption}`} className="block w-full overflow-hidden rounded-[16px] outline-offset-4">
                  <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 780px) 520px, 92vw" className="h-auto w-full" />
                </button>
                <figcaption className="mt-2 text-sm text-[var(--pm)]">{image.caption}</figcaption>
              </figure>
            ))}
          </div>
        </Chapter>
      )}
      <BuiltWith project={p} />
      <NextUp {...props} />
    </Sheet>
  );
}
