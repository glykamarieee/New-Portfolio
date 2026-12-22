/** Time zone arithmetic, using the browser's own time zone data. */

const parts = new Map<string, Intl.DateTimeFormat>();

function reader(zone: string): Intl.DateTimeFormat {
  let format = parts.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
    });
    parts.set(zone, format);
  }
  return format;
}

export interface Wall {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** What a clock on the wall shows in that zone. */
export function wallTime(zone: string, at: number): Wall {
  const out: Record<string, number> = {};
  for (const { type, value } of reader(zone).formatToParts(at)) if (type !== "literal") out[type] = Number(value);
  return out as unknown as Wall;
}

/** Minutes ahead of UTC at that moment. */
export function offsetOf(zone: string, at: number): number {
  const w = wallTime(zone, at);
  return Math.round((Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second) - Math.floor(at / 1000) * 1000) / 60_000);
}

export const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

/** "7 hours ahead of you", "5 hours 30 minutes behind you" */
export function differenceText(minutes: number): string {
  if (!minutes) return "Same time as you";
  const size = Math.abs(minutes);
  const h = Math.floor(size / 60);
  const m = size % 60;
  const text = [h && `${h} ${h === 1 ? "hour" : "hours"}`, m && `${m} minutes`].filter(Boolean).join(" ");
  return `${text} ${minutes > 0 ? "ahead of" : "behind"} you`;
}

/** 14.5 becomes "2:30 PM". Hours past midnight wrap around. */
export function hourText(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const whole = Math.floor(h);
  const minutes = Math.round((h - whole) * 60);
  return `${whole % 12 || 12}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""} ${whole < 12 ? "AM" : "PM"}`;
}

export interface Hours {
  start: number;
  end: number;
}

/** Is this hour of the day inside a range that may run past midnight? */
export function within(hour: number, { start, end }: Hours): boolean {
  const h = ((hour % 24) + 24) % 24;
  return start <= end ? h >= start && h < end : h >= start || h < end;
}

/**
 * Hours a day both people are at work. `ahead` is how many minutes the second
 * person's clock runs ahead of the first person's.
 */
export function sharedHours(first: Hours, second: Hours, ahead: number): number {
  let count = 0;
  for (let half = 0; half < 48; half++) if (within(half / 2, first) && within(half / 2 + ahead / 60, second)) count++;
  return count / 2;
}
