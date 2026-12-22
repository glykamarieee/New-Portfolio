"use client";

import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import type { MenuEntry, MenuItem } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";

interface MenuProps {
  label: string;
  items: MenuEntry[];
  onClose: (reason: "escape" | "select" | "outside") => void;
  /** Move to the neighbouring menu in a menu bar. */
  onSide?: (step: 1 | -1) => void;
  /** Clicks on this element do not count as "outside". */
  anchor?: RefObject<HTMLElement | null>;
  className?: string;
  style?: React.CSSProperties;
}

/** A macOS-style menu: arrow keys, Home/End, type to jump, Escape to leave. */
export function Menu({ label, items, onClose, onSide, anchor, className = "", style }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!ref.current?.contains(target) && !anchor?.current?.contains(target)) close.current("outside");
    };
    const away = () => close.current("outside");
    window.addEventListener("pointerdown", outside, true);
    window.addEventListener("blur", away);
    return () => {
      window.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("blur", away);
    };
  }, [anchor]);

  const onKeyDown = (e: KeyboardEvent) => {
    const all = [...(ref.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? [])];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => all[(i + all.length) % all.length]?.focus({ preventScroll: true });
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at < 0 ? all.length - 1 : at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(all.length - 1);
    else if (e.key === "ArrowRight" && onSide) onSide(1);
    else if (e.key === "ArrowLeft" && onSide) onSide(-1);
    else if (e.key === "Escape") onClose("escape");
    else if (e.key === "Tab") onClose("outside");
    else if (e.key.length === 1 && e.key !== " " && !e.metaKey && !e.ctrlKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      all.find((el) => el.textContent?.trim().toLowerCase().startsWith(typed.current.text))?.focus({ preventScroll: true });
      return;
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const hasChecks = items.some((i) => i !== "divider" && i.checked !== undefined);

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      style={style}
      className={`vibrant shadow-menu min-w-[208px] rounded-[8px] bg-menu p-[5px] text-sm text-label ${className}`}
    >
      {items.map((item, i) =>
        item === "divider" ? (
          <div key={i} role="separator" className="mx-[10px] my-[5px] h-px bg-line" />
        ) : (
          <Row key={i} item={item} inset={hasChecks} onDone={() => onClose("select")} />
        ),
      )}
    </div>
  );
}

function Row({ item, inset, onDone }: { item: MenuItem; inset: boolean; onDone: () => void }) {
  return (
    <button
      type="button"
      role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
      aria-checked={item.checked}
      aria-disabled={item.disabled || undefined}
      tabIndex={-1}
      onPointerMove={(e) => !item.disabled && document.activeElement !== e.currentTarget && e.currentTarget.focus({ preventScroll: true })}
      onClick={() => {
        if (item.disabled) return;
        onDone();
        item.run();
      }}
      className="group flex min-h-[24px] w-full items-center gap-2 rounded-[5px] px-[10px] py-[3px] text-left outline-none focus:bg-accent focus:text-white aria-disabled:text-label-3 [[data-shell=tablet]_&]:min-h-[40px]"
    >
      {inset && <span className="-ml-1 w-[13px]">{item.checked && <Glyph name="check" size={13} />}</span>}
      <span className="flex-1 whitespace-nowrap">{item.label}</span>
      {item.hint && <span className="pl-6 text-xs text-label-3 group-focus:text-white/85">{item.hint}</span>}
    </button>
  );
}
