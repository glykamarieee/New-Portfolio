"use client";

import { useMotionValue, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { VideoEdit } from "@/content/types";
import { stepFrame } from "@/lib/timecode";

export interface Player {
  /** Ref callback for the <video> element. */
  attach: (el: HTMLVideoElement | null) => void;
  /** Seconds. Read by the playhead and the timecode without a re-render. */
  time: MotionValue<number>;
  length: number;
  playing: boolean;
  muted: boolean;
  failed: boolean;
  toggle: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  step: (frames: number) => void;
  /** Plays one stretch, then stops. */
  playPart: (start: number, end: number) => void;
  mute: () => void;
  /** Handlers for the <video> element. */
  events: {
    onLoadedMetadata: () => void;
    onPlay: () => void;
    onPause: () => void;
    onSeeked: () => void;
    onError: () => void;
  };
}

/** Stands in for a video that has not been added yet, so the timeline still runs. */
const EMPTY_LENGTH = 12;

/** One clock for the picture, the playhead and the timecode. */
export function usePlayer(edit: VideoEdit): Player {
  const video = useRef<HTMLVideoElement>(null);
  const time = useMotionValue(0);
  const [length, setLength] = useState(edit.duration || EMPTY_LENGTH);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const stopAt = useRef<number | null>(null);
  const real = Boolean(edit.src) && !failed;
  const attach = useCallback((el: HTMLVideoElement | null) => {
    video.current = el;
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const at = real ? (video.current?.currentTime ?? 0) : Math.min(length, time.get() + (now - last) / 1000);
      last = now;
      time.set(at);
      if (stopAt.current !== null && at >= stopAt.current) {
        stopAt.current = null;
        if (real) video.current?.pause();
        else setPlaying(false);
        return;
      }
      if (!real && at >= length) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, real, length, time]);

  const seek = useCallback(
    (seconds: number) => {
      const to = Math.max(0, Math.min(length, seconds));
      stopAt.current = null;
      time.set(to);
      if (video.current) video.current.currentTime = to;
    },
    [length, time],
  );

  const pause = useCallback(() => {
    if (real) video.current?.pause();
    else setPlaying(false);
  }, [real]);

  const start = useCallback(() => {
    if (time.get() >= length - 0.05) seek(0);
    if (real) void video.current?.play().catch(() => setPlaying(false));
    else setPlaying(true);
  }, [length, real, seek, time]);

  return {
    attach,
    time,
    length,
    playing,
    muted,
    failed,
    toggle: () => {
      stopAt.current = null;
      if (playing) pause();
      else start();
    },
    pause,
    seek,
    step: (frames) => {
      pause();
      seek(stepFrame(time.get(), frames, edit.fps, length));
    },
    playPart: (from, to) => {
      seek(from + 0.001);
      start();
      stopAt.current = to;
    },
    mute: () => setMuted((m) => !m),
    events: {
      onLoadedMetadata: () => {
        const found = video.current?.duration;
        if (found && Number.isFinite(found)) setLength(found);
      },
      onPlay: () => setPlaying(true),
      onPause: () => setPlaying(false),
      onSeeked: () => {
        if (video.current) time.set(video.current.currentTime);
      },
      onError: () => {
        setFailed(true);
        setPlaying(false);
      },
    },
  };
}
