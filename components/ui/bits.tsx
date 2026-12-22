"use client";

import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { copyText } from "@/lib/actions";
import { SHOW_TODO } from "@/lib/content";
import { Glyph, type GlyphName } from "../icons/glyphs";

/** Marks missing content while you work. Never shown on the live site. */
export function Todo({ children, file }: { children: ReactNode; file: string }) {
  if (!SHOW_TODO) return null;
  return (
    <span
      title={`Edit ${file}`}
      className="inline-flex items-baseline gap-1 rounded-[4px] border border-dashed border-warn/70 bg-warn/10 px-[5px] py-px align-baseline text-[0.92em] leading-[1.45] text-warn"
    >
      <span className="font-semibold">[TODO]</span>
      {children}
    </span>
  );
}

/** The value, or a [TODO] tag, or nothing. */
export function Field({ value, todo, file }: { value: string; todo: string; file: string }) {
  return value.trim() ? <>{value}</> : <Todo file={file}>{todo}</Todo>;
}

export function ToolButton({
  glyph,
  label,
  active,
  size = 17,
  className = "",
  ...rest
}: { glyph: GlyphName; label: string; active?: boolean; size?: number } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`grid h-[28px] min-w-[30px] place-items-center rounded-[6px] px-1.5 text-label-2 transition-colors duration-150 hover:bg-fill hover:text-label active:bg-fill-2 disabled:opacity-40 disabled:hover:bg-transparent aria-pressed:bg-fill-2 aria-pressed:text-label [[data-shell=phone]_&]:h-[40px] [[data-shell=phone]_&]:min-w-[40px] [[data-shell=tablet]_&]:h-[40px] [[data-shell=tablet]_&]:min-w-[40px] ${className}`}
      {...rest}
    >
      <Glyph name={glyph} size={size} />
    </button>
  );
}

type ButtonLook = "primary" | "plain" | "quiet";

const looks: Record<ButtonLook, string> = {
  primary: "bg-accent text-white hover:brightness-110 active:brightness-95",
  plain: "bg-control text-label shadow-control hover:brightness-[0.98] active:brightness-95 dark:hover:brightness-110",
  quiet: "text-accent-text hover:bg-accent-soft",
};

const shape =
  "inline-flex min-h-[28px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 py-1 text-sm font-medium transition-[filter,background-color] duration-150 disabled:opacity-45 [[data-shell=phone]_&]:min-h-[44px] [[data-shell=phone]_&]:rounded-[10px] [[data-shell=phone]_&]:px-4 [[data-shell=tablet]_&]:min-h-[44px] [[data-shell=tablet]_&]:px-4";

export function Button({
  look = "plain",
  glyph,
  children,
  className = "",
  ...rest
}: { look?: ButtonLook; glyph?: GlyphName } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`${shape} ${looks[look]} ${className}`} {...rest}>
      {glyph && <Glyph name={glyph} size={15} />}
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  look = "plain",
  glyph,
  children,
  className = "",
  download,
}: {
  href: string;
  look?: ButtonLook;
  glyph?: GlyphName;
  children: ReactNode;
  className?: string;
  download?: boolean | string;
}) {
  const away = /^https?:/.test(href);
  return (
    <a
      href={href}
      download={download}
      {...(away ? { target: "_blank", rel: "noreferrer" } : {})}
      className={`${shape} ${looks[look]} ${className}`}
    >
      {glyph && <Glyph name={glyph} size={15} />}
      {children}
      {away && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

/** Copies text and says so. */
export function CopyButton({ text, label = "Copy", done = "Copied", look = "plain" }: { text: string; label?: string; done?: string; look?: ButtonLook }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      look={look}
      glyph={copied ? "check" : "copy"}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }
      }}
    >
      <span aria-live="polite">{copied ? done : label}</span>
    </Button>
  );
}

/** The same, as a small icon for tight rows. */
export function CopyIcon({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <ToolButton
      glyph={copied ? "check" : "copy"}
      label={copied ? "Copied" : label}
      size={15}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }
      }}
    />
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative h-[22px] w-[38px] flex-none rounded-full bg-fill-2 transition-colors duration-200 aria-checked:bg-accent [[data-shell=phone]_&]:h-[31px] [[data-shell=phone]_&]:w-[51px]"
    >
      <span
        className={`absolute left-[2px] top-[2px] aspect-square h-[calc(100%-4px)] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/.3)] transition-transform duration-200 ease-out-soft ${checked ? "translate-x-[16px] [[data-shell=phone]_&]:translate-x-[20px]" : ""}`}
      />
    </button>
  );
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  label,
  text,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  label: string;
  /** Read aloud instead of the bare number. */
  text?: string;
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      aria-valuetext={text}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ ["--fill-to" as string]: `${((value - min) / (max - min)) * 100}%` }}
    />
  );
}

/** Search field used in sidebars and toolbars. */
export function SearchField({
  value,
  onChange,
  label,
  className = "",
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className={`flex h-[28px] items-center gap-1.5 rounded-[6px] bg-fill px-2 text-label-2 focus-within:ring-2 focus-within:ring-accent-text [[data-shell=phone]_&]:h-[38px] [[data-shell=phone]_&]:rounded-[10px] ${className}`}>
      <Glyph name="search" size={14} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.stopPropagation();
            onChange("");
          }
        }}
        autoFocus={autoFocus}
        placeholder={label}
        aria-label={label}
        className="selectable w-full min-w-0 bg-transparent text-sm text-label outline-none placeholder:text-label-3"
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="rounded-full bg-fill-2 p-[2px] text-label-2">
          <Glyph name="close" size={10} />
        </button>
      )}
    </label>
  );
}
