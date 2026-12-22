"use client";

import { useEffect } from "react";
import type { Book } from "@/content/types";
import { site } from "@/lib/content";
import { useWindow } from "../system/window-context";
import { Field, Todo } from "../ui/bits";

const FILE = "content/extras.ts";
const SHELVES: { status: Book["status"]; name: string }[] = [
  { status: "reading", name: "Reading now" },
  { status: "finished", name: "Finished" },
  { status: "next", name: "Up next" },
];
/** Cloth colors. White lettering passes AA on each. */
const CLOTH = ["#7a2e2e", "#24505c", "#5b4a1e", "#33425f", "#2f5a41", "#6a3a5c"];

/** Plain cloth covers, so no cover art has to be borrowed. */
export default function Books() {
  const { setTitle } = useWindow();
  useEffect(() => setTitle("Books"), [setTitle]);
  return (
    <div className="scroll h-full bg-window px-6 py-5">
      {SHELVES.map(({ status, name }) => {
        const books = site.books.filter((b) => b.status === status);
        return (
          books.length > 0 && (
            <section key={status} className="mb-8">
              <h2 className="mb-3 text-lg font-semibold">{name}</h2>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-x-5 gap-y-6">
                {books.map((book) => (
                  <li key={book.title}>
                    <div data-theme="dark" className="flex aspect-[2/3] flex-col justify-between rounded-[3px_6px_6px_3px] p-3 text-white shadow-[0_0_0_0.5px_rgb(0_0_0/.3),0_10px_18px_-10px_rgb(0_0_0/.5),inset_5px_0_0_rgb(0_0_0/.16)]" style={{ background: CLOTH[site.books.indexOf(book) % CLOTH.length] }}>
                      <p className="pl-1.5 text-base font-semibold leading-snug">
                        <Field value={book.title} todo="Title" file={FILE} />
                      </p>
                      <p className="pl-1.5 text-sm">
                        <Field value={book.author} todo="Author" file={FILE} />
                      </p>
                    </div>
                    <p className="mt-2 text-label-2">{book.note || <Todo file={FILE}>One line on why it is worth reading</Todo>}</p>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
    </div>
  );
}
