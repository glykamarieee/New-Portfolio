"use client";

import Image from "next/image";
import { useEffect, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { appPath } from "@/lib/links";
import { useMenus } from "@/lib/store/ui";
import { copyText } from "@/lib/actions";
import { useWindow } from "../system/window-context";
import { Button, CopyButton, Todo } from "../ui/bits";
import { Split, Toolbar } from "../ui/panes";
import { LongBio, ShortBio, Values } from "./notes/pieces";

const { about, profile } = site;

interface Note {
  id: string;
  title: string;
  /** Plain text, for the list preview and the copy button. */
  text: string;
  body: ReactNode;
  /** A small picture for the list. */
  thumb?: ReactNode;
  /** The note opens with its own words, so the title is not repeated above them. */
  bare?: boolean;
}

const notes: Note[] = [
  {
    id: "short-bio",
    title: "Short bio",
    text: about.shortBio,
    body: <ShortBio text={about.shortBio} />,
    thumb: <Image src="/media/portraits/portrait.webp" alt="" fill sizes="48px" className="object-cover object-[50%_18%]" />,
    bare: true,
  },
  {
    id: "long-bio",
    title: "Long bio",
    text: about.longBio.join("\n\n"),
    body: (
      <div>
        <LongBio list={about.longBio} />
        <p className="pt-6">
          <Button look="primary" glyph="mail" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>
            Open Mail
          </Button>
        </p>
      </div>
    ),
    thumb: <Image src="/media/projects/safetrack-location.webp" alt="" fill sizes="48px" className="object-cover object-[50%_40%]" />,
    bare: true,
  },
  {
    id: "values",
    title: "Values",
    text: about.values.map((v) => `${v.title}: ${v.body}`).join("\n"),
    body: <Values list={about.values} />,
    thumb: <span className="grid size-full place-items-center bg-[#1d1d1f] text-[21px] font-bold tracking-[-0.05em] text-white">Aa</span>,
    bare: true,
  },
  ...(about.funFacts.length || SHOW_TODO
    ? [
        {
          id: "fun-facts",
          title: "Fun facts",
          text: about.funFacts.join("\n"),
          body: about.funFacts.length ? (
            <ul className="space-y-3 text-lg leading-[1.5]">
              {about.funFacts.map((fact) => (
                <li key={fact} className="border-l-2 border-[#e0a800] pl-4">
                  {fact}
                </li>
              ))}
            </ul>
          ) : (
            <Todo file="content/about.ts">Three or four short, true things about you</Todo>
          ),
        } satisfies Note,
      ]
    : []),
];

export default function Notes() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const note = notes.find((n) => n.id === params.item) ?? (compact ? undefined : notes[0]);

  useEffect(() => setTitle(note?.title ?? "Notes"), [note?.title, setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "File",
        items: [
          { label: "Copy Note", disabled: !note?.text, run: () => note && void copyText(note.text) },
          { label: "Copy Link to Note", disabled: !note, run: () => note && void copyText(window.location.origin + appPath("notes", { item: note.id })) },
        ],
      },
      { title: "Notes", items: notes.map((n) => ({ label: n.title, checked: n.id === note?.id, run: () => setParams({ item: n.id }) })) },
    ],
    [note?.id],
  );

  return (
    <Split
      picked={Boolean(params.item)}
      sideLabel="Notes"
      sideWidth={250}
      side={
        <ul>
          {notes.map((n) => {
            const on = !compact && n.id === note?.id;
            return (
              <li key={n.id} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  aria-current={on ? "true" : undefined}
                  onClick={() => setParams({ item: n.id })}
                  className={`my-[3px] flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left phone:py-3 ${on ? "bg-[#ffd95e] text-[#2c2300] dark:bg-[#6b560f] dark:text-[#fff6d6]" : "hover:bg-fill"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{n.title}</span>
                    <span className={`line-clamp-2 text-xs ${on ? "" : "text-label-2"}`}>{n.text || "Nothing here yet"}</span>
                  </span>
                  {n.thumb && <span aria-hidden="true" className="relative size-[46px] flex-none overflow-hidden rounded-[8px] shadow-[0_0_0_.5px_rgb(0_0_0/.18)]">{n.thumb}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      }
    >
      <Toolbar lights={compact} back={compact ? { label: "Notes", onClick: () => setParams({}) } : undefined} className="justify-between border-b-0">
        <span />
        {note?.text && <CopyButton look="quiet" text={note.text} label="Copy text" />}
      </Toolbar>
      {note && (
        <article key={note.id} tabIndex={0} aria-label={note.title} className="scroll selectable min-h-0 flex-1 overflow-x-hidden px-9 pb-10 outline-offset-[-3px] phone:px-5">
          <div className="mx-auto max-w-[60ch]">
            <h2 className={note.bare ? "sr-only" : "mb-4 text-3xl font-semibold tracking-[-0.022em]"}>{note.title}</h2>
            {note.body}
          </div>
        </article>
      )}
      <span className="sr-only">Written by {profile.name}</span>
    </Split>
  );
}
