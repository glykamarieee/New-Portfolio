"use client";

import type { ReactNode } from "react";
import { useWindow } from "../system/window-context";
import { Glyph, type GlyphName } from "../icons/glyphs";

/** The top strip of a window. Drag it to move the window. */
export function Toolbar({
  title,
  back,
  children,
  lights,
  className = "",
}: {
  title?: ReactNode;
  back?: { label: string; onClick: () => void };
  children?: ReactNode;
  /** Leave room for the traffic lights. */
  lights?: boolean;
  className?: string;
}) {
  return (
    <div data-drag className={`flex h-[52px] flex-none items-center gap-1.5 border-b border-line pr-3 ${lights ? "lights-gap" : "pl-4"} ${className}`}>
      {back && (
        <button type="button" onClick={back.onClick} className="-ml-1 flex min-h-[32px] items-center gap-0.5 rounded-[6px] pr-2 text-accent-text hover:bg-fill [[data-shell=phone]_&]:min-h-[44px] [[data-shell=tablet]_&]:min-h-[44px]">
          <Glyph name="left" size={18} />
          {back.label}
        </button>
      )}
      {title && <h2 className="min-w-0 truncate text-base font-semibold leading-tight">{title}</h2>}
      {children}
    </div>
  );
}

/**
 * A sidebar beside its content. When the window is narrow, or on a phone, the
 * two take turns: the list first, then what was picked from it.
 */
export function Split({
  side,
  sideWidth = 212,
  sideTop,
  sideLabel,
  picked,
  tone = "sidebar",
  children,
}: {
  side: ReactNode;
  sideWidth?: number;
  /** Shown in the strip above the sidebar, beside the traffic lights. */
  sideTop?: ReactNode;
  sideLabel: string;
  /** True once something in the list has been opened. */
  picked: boolean;
  tone?: "sidebar" | "plain";
  children: ReactNode;
}) {
  const { compact, shell } = useWindow();
  const showSide = !compact || !picked;
  return (
    <div className="flex h-full">
      {showSide && (
        <div
          className={`flex min-h-0 flex-none flex-col ${tone === "sidebar" && !compact ? "vibrant bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]" : "border-r border-line bg-window"}`}
          style={{ width: compact ? "100%" : sideWidth }}
        >
          <div data-drag className="lights-gap flex h-[52px] flex-none items-center gap-2 pr-3">
            {sideTop ?? (compact && <h2 className="text-lg font-semibold [[data-shell=phone]_&]:text-[24px]">{sideLabel}</h2>)}
          </div>
          <nav aria-label={sideLabel} className={`scroll min-h-0 flex-1 pb-3 ${shell === "phone" ? "px-4" : "px-[10px]"}`}>
            {side}
          </nav>
        </div>
      )}
      {(!compact || picked) && <div className="flex min-w-0 flex-1 flex-col bg-window">{children}</div>}
    </div>
  );
}

export function SideHeading({ children }: { children: ReactNode }) {
  return <h2 className="px-2 pb-1 pt-3 text-xs font-semibold text-label-2 first:pt-0">{children}</h2>;
}

export function SideItem({
  glyph,
  icon,
  label,
  note,
  active,
  onClick,
}: {
  glyph?: GlyphName;
  icon?: ReactNode;
  label: ReactNode;
  note?: ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  const { active: front, compact } = useWindow();
  return (
    <button
      type="button"
      aria-current={active ? "true" : undefined}
      onClick={onClick}
      className={`group flex min-h-[28px] w-full items-center gap-2 rounded-[6px] px-2 text-left [[data-shell=phone]_&]:min-h-[48px] [[data-shell=tablet]_&]:min-h-[44px] ${
        active && !compact ? (front ? "bg-accent text-white" : "bg-fill-2") : compact ? "rounded-none border-b border-line" : "hover:bg-fill"
      }`}
    >
      {icon ?? (glyph && <Glyph name={glyph} size={16} className={active && !compact && front ? "" : "text-accent-text"} />)}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {note !== undefined && <span className={`tnum text-xs ${active && !compact && front ? "text-white/90" : "text-label-3"}`}>{note}</span>}
      {compact && <Glyph name="right" size={13} className="text-label-3" />}
    </button>
  );
}

/** Several views of the same thing, one at a time. */
export function Segments<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string; glyph?: GlyphName }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-[7px] bg-fill p-[2px]">
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          aria-label={o.glyph ? o.label : undefined}
          title={o.glyph ? o.label : undefined}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            const next = (i + step + options.length) % options.length;
            onChange(options[next].value);
            (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
          }}
          className="grid min-h-[24px] min-w-[32px] place-items-center rounded-[5px] px-2.5 text-label-2 aria-checked:bg-control aria-checked:text-label aria-checked:shadow-control [[data-shell=phone]_&]:min-h-[40px] [[data-shell=tablet]_&]:min-h-[40px]"
        >
          {o.glyph ? <Glyph name={o.glyph} size={16} /> : o.label}
        </button>
      ))}
    </div>
  );
}
