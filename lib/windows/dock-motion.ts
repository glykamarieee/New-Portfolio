import type { Rect } from "./geometry";

const running = new WeakMap<HTMLElement, Animation>();

/**
 * Moves a window into its Dock icon, or back out. The window itself moves as one
 * finished picture, by transform and opacity only, so the graphics card does the
 * work and a busy window is as smooth as an empty one. Pressed again halfway, it
 * turns around from where it is.
 */
export function toDock(window: HTMLElement, icon: Rect, restore: boolean): Promise<unknown> {
  const before = running.get(window);
  if (before) {
    before.reverse();
    return before.finished;
  }
  const box = window.getBoundingClientRect();
  if (!box.width || !box.height) return Promise.resolve();

  const x = icon.x + icon.w / 2 - (box.x + box.width / 2);
  const y = icon.y + icon.h / 2 - (box.y + box.height / 2);
  const away = `translate3d(${x}px, ${y}px, 0) scale(${icon.w / box.width}, ${icon.h / box.height})`;
  const frames: Keyframe[] = [
    { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 },
    { opacity: 1, offset: 0.7 },
    { transform: away, opacity: 0 },
  ];
  window.style.willChange = "transform, opacity";
  window.dataset.moving = "";
  const move = window.animate(restore ? frames.reverse().map((f) => (f.offset ? { ...f, offset: 0.3 } : f)) : frames, {
    duration: restore ? 340 : 380,
    easing: restore ? "cubic-bezier(.16,.84,.3,1)" : "cubic-bezier(.5,.05,.25,1)",
    fill: "both",
  });
  running.set(window, move);
  const clean = () => {
    running.delete(window);
    window.style.willChange = "";
    delete window.dataset.moving;
  };
  move.addEventListener("finish", clean);
  move.addEventListener("cancel", clean);
  return move.finished;
}
