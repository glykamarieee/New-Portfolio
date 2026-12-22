"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { useSize } from "../system/window-context";

export interface LiveHandle {
  /** Starts the real app if it is still a picture, then passes the message on once it can listen. */
  send: (message: Record<string, unknown>) => void;
  start: () => void;
}

/**
 * A screen on one of the devices. It shows a real picture of the app first, so
 * the page opens quickly, and swaps in the running app when someone reaches for it.
 */
export function LiveScreen({
  src, title, poster, posterDark, width, height, eager, onMessage, ref, onLive, sizes = "(min-width: 780px) 620px, 92vw", readyOnLoad,
}: {
  src: string;
  title: string;
  poster: string;
  posterDark?: string;
  width: number;
  height: number;
  /** Load the picture at once: it is at the top of the page. */
  eager?: boolean;
  onMessage?: (data: Record<string, unknown>) => void;
  onLive?: () => void;
  ref?: Ref<LiveHandle>;
  sizes?: string;
  /** For pages that do not say when they are ready. */
  readyOnLoad?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const { w } = useSize(box);
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const waiting = useRef<Record<string, unknown>[]>([]);
  const live = useRef(false);

  const settle = useCallback(() => {
    if (live.current) return;
    live.current = true;
    setReady(true);
    onLive?.();
    waiting.current.splice(0).forEach((m) => frame.current?.contentWindow?.postMessage(m, window.location.origin));
  }, [onLive]);

  useImperativeHandle(ref, () => ({
    start: () => setOn(true),
    send: (message) => {
      setOn(true);
      if (live.current) frame.current?.contentWindow?.postMessage(message, window.location.origin);
      else waiting.current.push(message);
    },
  }), []);

  useEffect(() => {
    if (!on) return;
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== window.location.origin || typeof e.data !== "object" || !e.data) return;
      if (e.data.safetrack === "ready" || e.data.ready === true) settle();
      onMessage?.(e.data);
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, [on, onMessage, settle]);

  return (
    <div ref={box} className="absolute inset-0" onPointerEnter={(e) => e.pointerType === "mouse" && setOn(true)}>
      {on && (
        <iframe
          ref={frame}
          src={src}
          title={title}
          sandbox="allow-scripts allow-same-origin allow-forms"
          onLoad={() => readyOnLoad && window.setTimeout(settle, 500)}
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{ width, height, transform: `scale(${w ? w / width : 1})` }}
        />
      )}
      {!ready && (
        <button type="button" onClick={() => setOn(true)} aria-label={`Start ${title}`} className="absolute inset-0 block size-full cursor-pointer outline-offset-[-6px]">
          <Image src={poster} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className={`object-cover object-top ${posterDark ? "dark:hidden" : ""}`} />
          {posterDark && <Image src={posterDark} alt="" fill sizes={sizes} loading="lazy" className="hidden object-cover object-top dark:block" />}
          {on && <span aria-hidden="true" className="waiting-bar absolute inset-x-[34%] bottom-[7%] h-[4px] overflow-hidden rounded-full bg-black/25" />}
        </button>
      )}
    </div>
  );
}
