/** Hard Cut: press on every beat, and lose as few frames as you can. */

export const FPS = 30;
/** Seconds of run-up before the first beat. */
export const LEAD = 1.2;
/** A press further than this from every beat is an extra cut. */
export const REACH = 0.28;
/** What a missed beat or an extra cut costs, in frames. */
export const PENALTY = 10;

export interface Take {
  bpm: number;
  /** When each beat lands, in seconds. */
  beats: number[];
  length: number;
}

const take = (bpm: number, pattern: number[]): Take => {
  const beats = pattern.map((b) => LEAD + (b * 60) / bpm);
  return { bpm, beats, length: beats[beats.length - 1] + 0.7 };
};

/** Each take is quicker than the last, and leans harder off the beat. */
export const TAKES: Take[] = [
  take(84, [0, 1, 2, 3, 4, 5, 6, 7]),
  take(100, [0, 1, 1.5, 3, 4, 5, 5.5, 7]),
  take(112, [0, 0.75, 1.5, 3, 4, 4.75, 5.5, 7]),
];

export interface Cut {
  at: number;
  /** The beat it belongs to, or null for an extra cut. */
  beat: number | null;
  /** Frames early (negative) or late. */
  off: number;
}

/** Matches a press to the nearest beat that has no cut yet. */
export function cutAt(at: number, beats: number[], made: Cut[]): Cut {
  let best: number | null = null;
  beats.forEach((beat, i) => {
    if (made.some((c) => c.beat === i) || Math.abs(at - beat) > REACH) return;
    if (best === null || Math.abs(at - beat) < Math.abs(at - beats[best])) best = i;
  });
  return { at, beat: best, off: best === null ? 0 : Math.round((at - beats[best]) * FPS) };
}

export interface Score {
  hit: number;
  missed: number;
  extra: number;
  /** Average frames lost for each beat. Lower is better. */
  average: number;
}

export function scoreOf(beats: number[], cuts: Cut[]): Score {
  const hits = cuts.filter((c) => c.beat !== null);
  const missed = beats.length - hits.length;
  const extra = cuts.length - hits.length;
  const lost = hits.reduce((sum, c) => sum + Math.abs(c.off), 0) + (missed + extra) * PENALTY;
  return { hit: hits.length, missed, extra, average: Math.round((lost / beats.length) * 10) / 10 };
}

export const verdict = (average: number) =>
  average <= 1 ? "Frame perfect" : average <= 2.5 ? "A clean cut" : average <= 5 ? "One more pass and it ships" : "Back to the edit bay";
