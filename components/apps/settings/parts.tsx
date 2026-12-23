import type { ReactNode } from "react";

export function Group({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <section>
      <div className="divide-y divide-line rounded-[14px] bg-window-2 px-4 shadow-[inset_0_0_0_0.5px_var(--hairline)]">{children}</div>
      {note && <p className="mt-1.5 px-4 text-xs text-label-2">{note}</p>}
    </section>
  );
}

export function Row({ label, note, children }: { label: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-[46px] flex-wrap items-center justify-between gap-x-6 gap-y-1.5 py-2 phone:min-h-[54px]">
      <span>
        <span className="block font-medium">{label}</span>
        {note && <span className="block text-xs text-label-2">{note}</span>}
      </span>
      {children}
    </div>
  );
}

export function Choice({ checked, onPick, label, children, className = "" }: { checked: boolean; onPick: () => void; label: string; children: ReactNode; className?: string }) {
  return (
    <button type="button" role="radio" aria-checked={checked} aria-label={label} onClick={onPick} className={`group text-center ${className}`}>
      {children}
    </button>
  );
}

/** Where something is shown before it is changed. */
export const stage = "relative overflow-hidden rounded-[18px] shadow-[0_0_0_.5px_var(--hairline-2)]";
