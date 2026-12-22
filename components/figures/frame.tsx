import type { ReactNode } from "react";

/** Shared frame: the picture, what you can change, what it decides, what it is. */
export function FigureFrame({ children, controls, result, caption }: { children: ReactNode; controls?: ReactNode; result: ReactNode; caption: string }) {
  return (
    <figure className="overflow-hidden rounded-[12px] bg-window text-label shadow-[0_0_0_0.5px_var(--hairline-2),0_18px_40px_-20px_rgb(0_0_0/.55)]">
      {children}
      <div className="space-y-3 border-t border-line p-4">
        {result}
        {controls}
      </div>
      <figcaption className="border-t border-line px-4 py-2.5 text-xs text-label-2">{caption}</figcaption>
    </figure>
  );
}
