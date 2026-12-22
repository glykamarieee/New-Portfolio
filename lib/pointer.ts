/** Follows one pointer from press to release, anywhere on the page. */
export function track(
  start: { clientX: number; clientY: number; pointerId: number },
  move: (dx: number, dy: number, event: PointerEvent) => void,
  end?: (moved: boolean, event: PointerEvent) => void,
  /** Pixels before a press counts as a drag. */
  slop = 3,
) {
  let moved = false;
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== start.pointerId) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    if (!moved && Math.hypot(dx, dy) < slop) return;
    moved = true;
    // A website inside a window would swallow the pointer, so it is switched off meanwhile.
    document.documentElement.dataset.dragging = "1";
    move(dx, dy, e);
  };
  const onEnd = (e: PointerEvent) => {
    if (e.pointerId !== start.pointerId) return;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onEnd);
    window.removeEventListener("pointercancel", onEnd);
    delete document.documentElement.dataset.dragging;
    end?.(moved, e);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onEnd);
  window.addEventListener("pointercancel", onEnd);
}
