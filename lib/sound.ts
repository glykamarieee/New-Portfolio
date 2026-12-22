"use client";

import { useSettings } from "./store/settings";

/**
 * Short interface sounds, made on the fly so there are no audio files to load.
 * Off until the visitor turns sound on in Control Center or System Settings.
 */
type Cue = "open" | "close" | "minimize" | "send" | "receive" | "trash" | "tick" | "good" | "bad";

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
    if (cue === "open") tone(ctx, master, 340, 520, t, 0.12, 0.22);
    if (cue === "close") tone(ctx, master, 460, 280, t, 0.11, 0.18);
    if (cue === "minimize") tone(ctx, master, 620, 170, t, 0.26, 0.2);
    if (cue === "send") tone(ctx, master, 420, 960, t, 0.16, 0.24);
    if (cue === "receive") {
      tone(ctx, master, 660, 660, t, 0.1, 0.18);
      tone(ctx, master, 880, 880, t + 0.09, 0.14, 0.18);
    }
    if (cue === "trash") for (let i = 0; i < 5; i++) noise(ctx, master, t + i * 0.05, 0.09, 0.5, 1400 + i * 420);
    if (cue === "tick") tone(ctx, master, 1500, 1100, t, 0.035, 0.14, "triangle");
    if (cue === "good") tone(ctx, master, 740, 1180, t, 0.13, 0.22, "triangle");
    if (cue === "bad") tone(ctx, master, 220, 110, t, 0.2, 0.26, "triangle");
  } catch {
    // Audio is a nicety. If the browser refuses, stay silent.
  }
}
