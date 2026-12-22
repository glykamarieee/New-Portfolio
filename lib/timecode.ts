const two = (n: number) => String(n).padStart(2, "0");

/** Seconds as hours, minutes, seconds and frames: 00:01:04:12 */
export function timecode(seconds: number, fps: number): string {
  const rate = Math.max(1, Math.round(fps));
  const frames = Math.max(0, Math.round(seconds * rate));
  const whole = Math.floor(frames / rate);
  return [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60, frames % rate].map(two).join(":");
}

/** The start of the frame next to `seconds`, stepping forward or back. */
export function stepFrame(seconds: number, by: number, fps: number, end: number): number {
  const rate = Math.max(1, fps);
  // A little inside the frame, so a video never shows the one before it.
  return Math.max(0, Math.min(end, (Math.round(seconds * rate) + by) / rate + 0.001));
}

/** A round gap between ruler marks that keeps them at least `gap` pixels apart. */
export function rulerStep(pixelsPerSecond: number, gap = 70): number {
  const steps = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
  return steps.find((s) => s * pixelsPerSecond >= gap) ?? 1200;
}
