import type { ReactNode } from "react";

/** One message in the middle of the wallpaper, for pages that are not the desktop. */
export function Notice({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <main data-wall="grid" className="grid min-h-dvh place-items-center px-6 py-16">
      <div className="max-w-[440px] text-center">
        <h1 className="text-2xl font-semibold tracking-[-0.018em]">{title}</h1>
        <p className="mt-2 text-lg text-label-2">{children}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">{actions}</div>
      </div>
    </main>
  );
}

export const noticeButton = "shadow-control inline-flex min-h-[44px] items-center rounded-[9px] bg-window px-4 text-base font-medium hover:bg-window-2";
export const noticePrimary = "inline-flex min-h-[44px] items-center rounded-[9px] bg-accent px-4 text-base font-medium text-white hover:brightness-110";
