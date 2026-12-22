/**
 * The rules behind the interactive figures, taken from the project source code
 * so the figures behave the way the real products do.
 */

/** SafeTrack: supabase/migrations/20261128_safe_zone_accuracy_aware.sql */
export const MAX_SLACK = 150;
export const slackFor = (accuracy: number) => Math.min(Math.max(accuracy, 0), MAX_SLACK);

/** Once inside, a child has left only when outside by more than the margin of error. */
export function insideZone(wasInside: boolean, distance: number, radius: number, accuracy: number): boolean {
  return wasInside ? distance <= radius + slackFor(accuracy) : distance <= radius;
}

/** RestockSense: server.js */
export type Level = "empty" | "half" | "full";
export function fillLevel(weight: number, bottle: number, full: number): { percent: number; level: Level } {
  const capacity = Math.max(1, full - bottle);
  const soap = Math.max(0, weight - bottle);
  const percent = Math.min(100, Math.max(0, Math.round((soap / capacity) * 100)));
  return { percent, level: percent <= 20 ? "empty" : percent <= 50 ? "half" : "full" };
}

/** SafeTrack Watch: hold time, then time to cancel. Milliseconds. */
export const SOS_HOLD = 3000;
export const SOS_CANCEL = 5000;

/**
 * SafeTrack Watch: a shake is six hard peaks within 2.5 seconds, with the wrist
 * turning. Acceleration is without gravity, in m/s². Rotation is in rad/s.
 */
export const SHAKE = { peak: 20, peaks: 6, window: 2.5, turn: 4 };
/** The hard peaks in a list of readings, as positions in that list. */
export function hardPeaks(readings: number[]): number[] {
  return readings.flatMap((a, i) => (a >= SHAKE.peak && a > (readings[i - 1] ?? 0) && a >= (readings[i + 1] ?? 0) ? [i] : []));
}
export const isShake = (readings: number[], turn: number) => turn >= SHAKE.turn && hardPeaks(readings).length >= SHAKE.peaks;

/** RestockSense firmware: small noise is averaged out, a change of more than 5 g shows at once. */
export const SCALE = { snap: 5, smoothing: 0.5 };
export const steady = (before: number | null, grams: number) =>
  before === null || Math.abs(grams - before) > SCALE.snap ? grams : before + (grams - before) * SCALE.smoothing;
