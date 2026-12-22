"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SOS_CANCEL, SOS_HOLD } from "@/lib/rules";
import { Switch } from "../ui/bits";
import { FigureFrame } from "./frame";

type Step = "ready" | "counting" | "waiting" | "sent" | "cancelled";
const RING = 2 * Math.PI * 88;

/** Hold the button, let the countdown run, and try it with no signal. */
export function SosFigure() {
  const [step, setStep] = useState<Step>("ready");
  const [signal, setSignal] = useState(true);
  const [held, setHeld] = useState(0);
  const [left, setLeft] = useState(3);
  const frame = useRef(0);

  const release = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setHeld(0);
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const press = () => {
    if (step === "counting" || step === "waiting") return;
    setStep("ready");
    const start = performance.now();
    const tick = (now: number) => {
      const part = Math.min(1, (now - start) / SOS_HOLD);
      setHeld(part);
      if (part < 1) frame.current = requestAnimationFrame(tick);
      else {
        setHeld(0);
        setLeft(3);
        setStep("counting");
      }
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (step !== "counting") return;
    const start = Date.now();
    const timer = window.setInterval(() => {
      const rest = SOS_CANCEL - (Date.now() - start);
      if (rest <= 0) setStep("waiting");
      else setLeft(Math.ceil(rest / 1000));
    }, 100);
    return () => window.clearInterval(timer);
  }, [step]);

  // Saved on the watch first. Sent once there is a connection.
  useEffect(() => {
    if (step !== "waiting" || !signal) return;
    const timer = window.setTimeout(() => setStep("sent"), 900);
    return () => window.clearTimeout(timer);
  }, [step, signal]);

  const said: Record<Step, [string, string]> = {
    ready: ["Ready", "Press and hold the red button."],
    counting: [`Sending in ${left}`, "A mistaken press can still be cancelled."],
    waiting: signal ? ["Sending", "The alert is saved on the watch."] : ["Saved on the watch", "No signal. It retries until the alert goes through."],
    sent: ["The guardian is told", "The alert arrived with a location."],
    cancelled: ["Cancelled", "Nothing left the watch."],
  };

  return (
    <FigureFrame
      caption="A working model of the SOS steps, with the same timings as the watch app. Nothing is sent."
      result={
        <div aria-live="polite">
          <p className={`text-base font-semibold ${step === "sent" ? "text-good" : step === "waiting" && !signal ? "text-warn" : ""}`}>{said[step][0]}</p>
          <p className="text-label-2">{said[step][1]}</p>
        </div>
      }
      controls={
        <div className="flex items-center justify-between">
          <span>Watch has a signal</span>
          <Switch checked={signal} onChange={setSignal} label="Watch has a signal" />
        </div>
      }
    >
      <svg viewBox="0 0 380 290" className="block w-full bg-window-2" role="group" aria-label="Smartwatch with an SOS button">
        <path d="M138 0h104l8 50H130z" fill="#3a4a50" />
        <path d="M138 290h104l8-50H130z" fill="#3a4a50" />
        <rect x="294" y="128" width="12" height="34" rx="4" fill="#8b959a" />
        <circle cx="190" cy="145" r="112" fill="#aeb7bb" />
        <circle cx="190" cy="145" r="106" fill="#0c0f10" />
        {(step === "ready" || step === "cancelled" || step === "sent") && (
          <>
            <circle cx="190" cy="145" r="88" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="7" />
            <circle cx="190" cy="145" r="88" fill="none" stroke="#ff5a4d" strokeWidth="7" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - held)} transform="rotate(-90 190 145)" opacity={held ? 1 : 0} />
            <g
              role="button"
              tabIndex={0}
              aria-label="SOS. Press and hold for one and a half seconds."
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                press();
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                  e.preventDefault();
                  press();
                }
              }}
              onKeyUp={release}
              onBlur={release}
              className="touch-none select-none"
              style={{ transformOrigin: "190px 145px", transform: `scale(${1 - held * 0.06})` }}
            >
              <circle cx="190" cy="145" r="66" fill="#d2281c" />
              <text x="190" y="156" textAnchor="middle" fontSize="32" fontWeight="700" fill="#fff">
                SOS
              </text>
            </g>
          </>
        )}
        {step === "counting" && (
          <>
            <text x="190" y="136" textAnchor="middle" fontSize="64" fontWeight="600" fill="#fff" className="tnum">
              {left}
            </text>
            <g
              role="button"
              tabIndex={0}
              aria-label="Cancel the alert"
              onClick={() => setStep("cancelled")}
              onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), setStep("cancelled"))}
            >
              <rect x="134" y="164" width="112" height="44" rx="22" fill="#3b4245" />
              <text x="190" y="192" textAnchor="middle" fontSize="17" fontWeight="600" fill="#fff">
                Cancel
              </text>
            </g>
          </>
        )}
        {step === "waiting" && (
          <>
            <circle cx="190" cy="128" r="24" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="4" />
            <path d="M190 104a24 24 0 0 1 24 24" fill="none" stroke={signal ? "#6bd18b" : "#ffbe5c"} strokeWidth="4" strokeLinecap="round">
              <animateTransform attributeName="transform" type="rotate" from="0 190 128" to="360 190 128" dur="1.100s" repeatCount="indefinite" />
            </path>
            <text x="190" y="184" textAnchor="middle" fontSize="16" fontWeight="600" fill="#fff">
              {signal ? "Sending" : "Saved, retrying"}
            </text>
          </>
        )}
      </svg>
    </FigureFrame>
  );
}
