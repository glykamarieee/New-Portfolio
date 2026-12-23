"use client";

import { useSettings } from "./store/settings";

/**
 * Short interface sounds, made on the fly so there are no audio files to load.
 * Off until the visitor turns sound on in Control Center or System Settings.
 */
export type Cue = "open" | "close" | "minimize" | "send" | "receive" | "trash" | "tick" | "good" | "bad";

/** One tone sliding from one pitch to another, or a short puff of noise. Times are in seconds. */
type Tone = { from: number; to: number; at: number; length: number; gain: number; type?: OscillatorType } | { noise: number; at: number; length: number; gain: number };

export const CUES: Record<Cue, Tone[]> = {
  open: [{ from: 340, to: 520, at: 0, length: 0.12, gain: 0.22 }],
  close: [{ from: 460, to: 280, at: 0, length: 0.11, gain: 0.18 }],
  minimize: [{ from: 620, to: 170, at: 0, length: 0.26, gain: 0.2 }],
  send: [{ from: 420, to: 960, at: 0, length: 0.16, gain: 0.24 }],
  receive: [
    { from: 660, to: 660, at: 0, length: 0.1, gain: 0.18 },
    { from: 880, to: 880, at: 0.09, length: 0.14, gain: 0.18 },
  ],
  trash: [0, 1, 2, 3, 4].map((i) => ({ noise: 1400 + i * 420, at: i * 0.05, length: 0.09, gain: 0.5 })),
  tick: [{ from: 1500, to: 1100, at: 0, length: 0.035, gain: 0.14, type: "triangle" }],
  good: [{ from: 740, to: 1180, at: 0, length: 0.13, gain: 0.22, type: "triangle" }],
  bad: [{ from: 220, to: 110, at: 0, length: 0.2, gain: 0.26, type: "triangle" }],
};

let context: AudioContext | null = null;

function tone(ctx: AudioContext, out: AudioNode, from: number, to: number, at: number, length: number, gain: number, type: OscillatorType = "sine") {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + length);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function noise(ctx: AudioContext, out: AudioNode, at: number, length: number, gain: number, cutoff: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = cutoff;
  const env = ctx.createGain();
  env.gain.value = gain;
  source.connect(filter).connect(env).connect(out);
  source.start(at);
}

export function play(cue: Cue) {
  const { sound, volume } = useSettings.getState();
  if (!sound || volume === 0) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const ctx = context;
    const master = ctx.createGain();
    master.gain.value = (volume / 100) * 0.5;
    master.connect(ctx.destination);
    const t = ctx.currentTime;
    for (const part of CUES[cue]) {
      if ("noise" in part) noise(ctx, master, t + part.at, part.length, part.gain, part.noise);
      else tone(ctx, master, part.from, part.to, t + part.at, part.length, part.gain, part.type);
    }
  } catch {
    // Audio is a nicety. If the browser refuses, stay silent.
  }
}
