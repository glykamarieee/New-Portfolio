import type { ReactNode } from "react";
import { SHOW_TODO } from "@/lib/content";

/** Marks missing content while you work. Never shown on the live site. */
export function Todo({ children, file }: { children: ReactNode; file: string }) {
  if (!SHOW_TODO) return null;
  return (
    <span
      title={`Edit ${file}`}
      className="inline-flex items-baseline gap-1 rounded-[4px] border border-dashed border-warn/70 bg-warn/5 px-[5px] py-px align-baseline text-[0.92em] leading-[1.45] text-warn"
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
