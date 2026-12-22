"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { dockIcon, rectOf } from "@/lib/actions";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { useBin } from "@/lib/store/bin";
import { useMenus } from "@/lib/store/ui";
import { FileIcon, TrashIcon } from "../icons/app-icons";
import { useWindow } from "../system/window-context";
import { Button } from "../ui/bits";
import { Toolbar } from "../ui/panes";

const tagOf = (file: string) => file.split(".").pop()!.toUpperCase();

/** Ideas ruled out while designing this site. They do not stay gone. */
export default function Trash() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const { from, times, empty } = useBin();
  const calm = useCalm();
  const gone = from !== null;
  const asking = params.item === "empty" && !gone;
  const root = useRef<HTMLDivElement>(null);
  const ask = () => setParams({ item: "empty" });
  /** The question makes the page behind it inert, so focus is handed back by name. */
  const cancel = () => {
    setParams({});
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-empty]")?.focus());
  };

  useEffect(() => setTitle("Trash"), [setTitle]);
  useMenus(id, () => [{ title: "File", items: [{ label: "Empty Trash...", disabled: gone, run: ask }] }], [gone]);

  const confirm = () => {
    setParams({});
    root.current?.closest<HTMLElement>("[data-window]")?.focus({ preventScroll: true });
    const can = rectOf(dockIcon("trash"));
    empty(can ? { x: can.x + can.w / 2, y: can.y + can.h * 0.15 } : { x: window.innerWidth / 2, y: window.innerHeight - 30 });
    play("trash");
  };

  return (
    <div ref={root} className="relative flex h-full flex-col bg-window">
      <div inert={asking} className="contents">
        <Toolbar title="Trash" lights>
          <span className="flex-1" />
          <Button data-empty disabled={gone} onClick={ask}>
            Empty
          </Button>
        </Toolbar>
        <div role="status">
          {times > 0 && !gone && <p className="border-b border-line bg-window-2 px-4 py-2 text-label-2">Bad ideas always come back.</p>}
        </div>
        {gone ? (
          <div className="grid flex-1 place-content-center justify-items-center gap-2 text-center text-label-2">
            <TrashIcon size={72} />
            <p className="text-base font-semibold text-label">Trash is empty</p>
          </div>
        ) : (
          <div className="scroll min-h-0 flex-1" tabIndex={0} role="region" aria-label="Items in the Trash">
            <table className="w-full table-fixed border-collapse text-left">
              <thead className="sticky top-0 z-[1] bg-window text-xs text-label-2 shadow-[0_0.5px_0_var(--hairline-2)]">
                <tr>
                  <th scope="col" className="py-1.5 pl-4 font-medium">Name</th>
                  {!compact && <th scope="col" className="w-[120px] font-medium">Kind</th>}
                  <th scope="col" className="w-[84px] pr-4 text-right font-medium">Size</th>
                </tr>
              </thead>
              <tbody>
                {site.trash.map((item, i) => (
                  <motion.tr
                    key={item.name}
                    initial={times > 0 ? { opacity: 0, y: calm ? 0 : -14 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={calm ? { duration: 0.2 } : { type: "spring", stiffness: 420, damping: 26, delay: i * 0.035 }}
                    className="align-top odd:bg-fill/50"
                  >
                    <th scope="row" className="py-2.5 px-4 font-normal">
                      <span className="flex items-start gap-3">
                        <FileIcon size={36} tag={tagOf(item.name)} />
                        <span className="min-w-0">
                          <span className="block break-words font-medium">{item.name}</span>
                          <span className="mt-0.5 block text-label-2">{item.reason}</span>
                        </span>
                      </span>
                    </th>
                    {!compact && <td className="py-2.5 text-label-2">{item.kind}</td>}
                    <td className="tnum py-2.5 pr-4 text-right text-label-2">{item.size}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <AnimatePresence>{asking && <Confirm onEmpty={confirm} onCancel={cancel} />}</AnimatePresence>
    </div>
  );
}

function Confirm({ onEmpty, onCancel }: { onEmpty: () => void; onCancel: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  useEffect(() => box.current?.querySelector("button")?.focus(), []);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onPointerDown={(e) => e.target === e.currentTarget && onCancel()}
      className="absolute inset-0 z-10 grid place-items-center bg-black/30 p-4"
    >
      <motion.div
        ref={box}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="empty-title"
        aria-describedby="empty-body"
        initial={calm ? false : { scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        onKeyDown={(e) => {
          if (e.key === "Escape") onCancel();
          else if (e.key === "Tab") {
            const [first, second] = box.current!.querySelectorAll("button");
            (document.activeElement === first ? second : first).focus();
          } else return;
          e.preventDefault();
          e.stopPropagation();
        }}
        className="shadow-menu w-[min(320px,100%)] rounded-[12px] bg-window p-5 text-center"
      >
        <span className="mx-auto block w-fit">
          <TrashIcon size={56} full />
        </span>
        <h2 id="empty-title" className="mt-2 text-base font-semibold leading-snug">
          Permanently erase {site.trash.length} bad ideas?
        </h2>
        <p id="empty-body" className="mt-1 text-label-2">
          You can&apos;t undo this.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button onClick={onCancel}>Cancel</Button>
          <Button look="primary" onClick={onEmpty}>
            Empty Trash
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
