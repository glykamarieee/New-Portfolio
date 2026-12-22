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
export const SOS_HOLD = 1500;
export const SOS_CANCEL = 3000;
