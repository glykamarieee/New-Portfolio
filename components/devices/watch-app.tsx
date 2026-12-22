"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { useCalm, useNow } from "@/lib/hooks";
import { SOS_CANCEL, SOS_HOLD } from "@/lib/rules";

/**
 * SafeTrack Watch, rebuilt for the web from its Kotlin source: the same
 * screens, sizes, colors, words and timings. One unit here is one dp there.
 */

export type WatchView = "home" | "place" | "status" | "counting" | "sending" | "sent" | "waiting" | "cancelled" | "ask" | "withdrawn";
export type SosMethod = "tap_and_hold" | "shake";
export interface WatchHandle {
  shake: () => void;
}

const C = {
  bg: "#f6faf7", mint: "#e6f4ea", mintDeep: "#cdebd7", divider: "#dce8e0", track: "#e3ece6", forest: "#0d2a1e", muted: "#3f5247", faint: "#5a6b61",
  green: "#15803d", bright: "#22b35e", amber: "#8f5300", amberFill: "#f2b94b", amberSoft: "#fff3d6", red: "#b42318", redBright: "#e5483a", redSoft: "#fde8e6", redDeep: "#5c120b",
};
const BATTERY = 76;
const time = (now: number) => (now ? new Date(now).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "") : "9:41");
const ring = (r: number) => 2 * Math.PI * r;

export function WatchApp({
  signal = true, still, onView, onSos, onWithdraw, ref,
}: {
  /** One screen, standing still. For pictures of the watch. */
  still?: WatchView;
  /** False: the watch has no connection, so an SOS waits on the watch. */
  signal?: boolean;
  onView?: (view: WatchView, left: number) => void;
  onSos?: (method: SosMethod) => void;
  onWithdraw?: () => void;
  ref?: Ref<WatchHandle>;
}) {
  const calm = useCalm();
  const [view, setView] = useState<WatchView>(still ?? "home");
  const [left, setLeft] = useState(SOS_CANCEL / 1000);
  const method = useRef<SosMethod>("tap_and_hold");

  const count = useCallback((how: SosMethod) => {
    method.current = how;
    setLeft(SOS_CANCEL / 1000);
    setView("counting");
  }, []);
  useImperativeHandle(ref, () => ({ shake: () => setView((now) => (now === "home" || now === "place" || now === "status" ? ((method.current = "shake"), setLeft(SOS_CANCEL / 1000), "counting") : now)) }), []);
  useEffect(() => onView?.(view, left), [view, left, onView]);

  useEffect(() => {
    if (still || view !== "counting") return;
    const start = Date.now();
    const timer = window.setInterval(() => {
      const rest = SOS_CANCEL - (Date.now() - start);
      if (rest <= 0) setView("sending");
      else setLeft(Math.ceil(rest / 1000));
    }, 80);
    return () => window.clearInterval(timer);
  }, [view, still]);

  // Kept on the watch first. Sent once there is a connection.
  useEffect(() => {
    if (still || (view !== "sending" && !(view === "waiting" && signal))) return;
    const timer = window.setTimeout(() => {
      if (!signal) return setView("waiting");
      onSos?.(method.current);
      setView("sent");
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [view, still, signal, onSos]);

  const screen: Record<WatchView, () => ReactNode> = {
    home: () => <Home signal={signal} onHeld={() => count("tap_and_hold")} go={setView} />,
    place: () => <Place back={() => setView("home")} />,
    status: () => <Status signal={signal} back={() => setView("home")} />,
    counting: () => <Counting left={left} still={Boolean(still)} cancel={() => setView("cancelled")} />,
    sending: () => <Sending />,
    sent: () => <Told tone="good" mark="check" title="SOS sent" lines={["Your guardian is being notified.", "Your latest location was added."]} actions={[["Done", () => setView("home")], ["Sent by mistake", () => setView("ask"), true]]} />,
    waiting: () => <Told tone="warn" mark="cloud" title="SOS waiting" lines={["No connection right now.", "It sends when you're back online."]} actions={[["Close", () => setView("home"), true]]} />,
    cancelled: () => <Told tone="calm" mark="close" title="SOS cancelled" lines={["No alert was sent."]} actions={[["Back to your watch", () => setView("home"), true]]} />,
    ask: () => (
      <Told tone="warn" mark="ask" title="Are you safe?" lines={["Only cancel if you're OK.", "Your guardian will be told."]} actions={[["Yes, I'm OK", () => (onWithdraw?.(), setView("withdrawn"))], ["No, keep SOS", () => setView("sent"), true]]} />
    ),
    withdrawn: () => <Told tone="good" mark="check" title="SOS cancelled" lines={["Your guardian was told it was a mistake."]} actions={[["Done", () => setView("home")]]} />,
  };

  return (
    <div className="font-jakarta absolute inset-0 select-none text-center" style={{ background: C.bg, color: C.forest }}>
      <AnimatePresence initial={false}>
        <motion.div key={view} className="absolute inset-0" initial={{ opacity: 0, scale: calm ? 1 : 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, pointerEvents: "none" }} transition={{ duration: calm ? 0 : 0.22 }}>
          {screen[view]()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------- home */

function Home({ signal, onHeld, go }: { signal: boolean; onHeld: () => void; go: (view: WatchView) => void }) {
  const now = useNow(60_000);
  return (
    <>
      <svg viewBox="0 0 206 206" className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
        <circle cx="103" cy="103" r="99" fill="none" stroke={C.track} strokeWidth="4" />
        <circle cx="103" cy="103" r="99" fill="none" stroke={C.green} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(ring(99) * BATTERY) / 100} ${ring(99)}`} transform="rotate(-90 103 103)" />
        <path id="watch-time" d="M22 103a81 81 0 0 1 162 0" fill="none" />
        <text fontSize="11" fontWeight="700" fill={C.muted} textAnchor="middle"><textPath href="#watch-time" startOffset="50%">{`${time(now)} · ${BATTERY}%`}</textPath></text>
      </svg>
      <div className="no-bar absolute inset-0 overflow-y-auto overscroll-contain px-[22px]" tabIndex={-1} style={{ maskImage: "radial-gradient(circle at 50% 50%,#000 88px,transparent 98px)" }}>
        <div className="flex flex-col items-center gap-[6px] pb-[52px] pt-[33px]">
          <SosButton onHeld={onHeld} />
          <p className="mt-[16px] flex items-center gap-[5px] text-[16px] font-extrabold leading-none"><Mascot size={24} /> Hi, Mia!</p>
          <button type="button" onClick={() => go("place")} className="mt-[2px] flex items-center gap-[8px] rounded-full py-[6px] pl-[6px] pr-[14px] text-left active:scale-95" style={{ background: C.mint }}>
            <span className="grid size-[28px] place-items-center rounded-full bg-white" style={{ color: C.green }}><Shield /></span>
            <span>
              <span className="block text-[12px] font-extrabold leading-[15px]">In a safe place</span>
              <span className="block text-[10px] font-medium leading-[12px]" style={{ color: C.muted }}>School</span>
            </span>
          </button>
          <p className="text-[11px] font-medium leading-[14px]" style={{ color: C.faint }}>Hold SOS or shake your watch</p>
          <button type="button" onClick={() => go("status")} className="flex flex-col items-center gap-[6px] active:scale-95">
            <span className="flex gap-[8px]">
              <Bubble><BatteryRing /></Bubble>
              <Bubble><i className="block size-[7px] rounded-full" style={{ background: signal ? C.bright : C.amberFill }} /><span className="mt-[2px] text-[8px] font-bold">{signal ? "Wi-Fi" : "Offline"}</span></Bubble>
              <Bubble><Check size={16} color={C.green} /></Bubble>
            </span>
            <span className="text-[10px] font-bold" style={{ color: C.green }}>Watch status ›</span>
          </button>
          <p className="rounded-full bg-white px-[16px] py-[7px]" style={{ boxShadow: `0 0 0 1px ${C.divider}` }}>
            <span className="block text-[11px] font-extrabold leading-[14px]">Latest location</span>
            <span className="block text-[10px] font-medium leading-[12px]" style={{ color: C.muted }}>Updated just now</span>
          </p>
        </div>
      </div>
    </>
  );
}

function SosButton({ onHeld }: { onHeld: () => void }) {
  const [part, setPart] = useState(0);
  const frame = useRef(0);
  const release = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setPart(0);
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const press = () => {
    const start = performance.now();
    const tick = (now: number) => {
      const done = Math.min(1, (now - start) / SOS_HOLD);
      setPart(done);
      if (done < 1) frame.current = requestAnimationFrame(tick);
      else onHeld();
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  };
  const held = part > 0;
  return (
    <div className="relative size-[150px]">
      {!held && <i aria-hidden="true" className="watch-ripple absolute inset-[6px] rounded-full border-2" style={{ borderColor: C.bright }} />}
      <svg viewBox="0 0 150 150" className="absolute inset-0" aria-hidden="true">
        <circle cx="75" cy="75" r="69" fill="none" stroke={held ? C.redSoft : C.green} strokeOpacity={held ? 1 : 0.22} strokeWidth={held ? 6 : 5} />
        <circle cx="75" cy="75" r="69" fill="none" stroke={held ? C.red : C.green} strokeWidth={held ? 6 : 5} strokeLinecap="round" strokeDasharray={`${ring(69) * (held ? part : 1)} ${ring(69)}`} transform="rotate(-90 75 75)" />
      </svg>
      <button
        type="button"
        aria-label="SOS. Press and hold for three seconds."
        onPointerDown={(e) => {
          if (e.button !== 0) return;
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
        className={`absolute inset-[16px] grid touch-none place-content-center rounded-full text-white outline-offset-2 transition-transform duration-150 ${held ? "scale-[.92]" : "watch-breathe"}`}
        style={{ background: `linear-gradient(180deg,${C.redBright},${C.red})` }}
      >
        <span className="text-[28px] font-extrabold leading-[31px] tracking-[.5px]">SOS</span>
        <span className="text-[10px] font-extrabold leading-[13px] tracking-[1px]">{held ? "KEEP HOLDING" : "HOLD"}</span>
      </button>
    </div>
  );
}

const Bubble = ({ children }: { children: ReactNode }) => (
  <span className="flex size-[40px] flex-col items-center justify-center rounded-full bg-white" style={{ boxShadow: `0 0 0 1px ${C.divider}` }}>{children}</span>
);

function BatteryRing() {
  return (
    <span className="relative grid size-[32px] place-items-center text-[10px] font-extrabold">
      <svg viewBox="0 0 32 32" className="absolute inset-0" aria-hidden="true">
        <circle cx="16" cy="16" r="14" fill="none" stroke={C.track} strokeWidth="3" />
        <circle cx="16" cy="16" r="14" fill="none" stroke={C.green} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(ring(14) * BATTERY) / 100} ${ring(14)}`} transform="rotate(-90 16 16)" />
      </svg>
      {BATTERY}
    </span>
  );
}

/* ---------------------------------------------------------- inside screens */

const Page = ({ children }: { children: ReactNode }) => (
  <div className="no-bar absolute inset-0 overflow-y-auto overscroll-contain px-[24px]" tabIndex={-1}>
    <div className="flex min-h-full flex-col items-center justify-center gap-[6px] pb-[34px] pt-[26px]">{children}</div>
  </div>
);
const Label = ({ children }: { children: ReactNode }) => <p className="text-[9px] font-extrabold leading-[12px] tracking-[1.2px]" style={{ color: C.green }}>{children}</p>;

function Place({ back }: { back: () => void }) {
  return (
    <Page>
      <Label>SAFE PLACE</Label>
      <span className="grid size-[72px] flex-none place-items-center rounded-full" style={{ background: C.mintDeep, color: C.green }}><Shield size={38} /></span>
      <p className="text-[16px] font-extrabold leading-[19px]">School</p>
      <p className="rounded-full px-[10px] py-[3px] text-[10px] font-bold" style={{ background: C.mint, color: C.green }}>Updated just now</p>
      <p className="rounded-[22px] px-[14px] py-[9px] text-[11px] font-medium leading-[15px]" style={{ background: C.mint, color: C.muted }}>Your guardian sets your safe places. Your watch shows if you&apos;re in one.</p>
      <Pill onClick={back} quiet>Back</Pill>
    </Page>
  );
}

function Status({ signal, back }: { signal: boolean; back: () => void }) {
  const rows = [["Last sync", "Just now"], ["Battery", `${BATTERY}%`], ["Network", signal ? "Wi-Fi" : "Offline"], ["Location", "Available"]];
  return (
    <Page>
      <p className="text-[12px] font-extrabold">Watch status</p>
      <span className="grid size-[50px] flex-none place-items-center rounded-full" style={{ background: signal ? C.mint : C.amberSoft }}><i className="watch-pulse block size-[18px] rounded-full" style={{ background: signal ? C.bright : C.amberFill }} /></span>
      <p className="text-[14px] font-extrabold leading-none">{signal ? "Connected" : "No connection"}</p>
      <dl className="w-full rounded-[22px] bg-white px-[14px] py-[6px] text-[11px]" style={{ boxShadow: `0 0 0 1px ${C.divider}` }}>
        {rows.map(([name, value]) => (
          <div key={name} className="flex justify-between border-b py-[5px] last:border-0" style={{ borderColor: C.divider }}>
            <dt className="font-medium" style={{ color: C.muted }}>{name}</dt>
            <dd className="font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>
      <Pill onClick={back} quiet>Back</Pill>
    </Page>
  );
}

/* ------------------------------------------------------------------- SOS */

function Counting({ left, still, cancel }: { left: number; still: boolean; cancel: () => void }) {
  const calm = useCalm();
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-white" style={{ background: `radial-gradient(circle,${C.redBright},${C.red} 58%,${C.redDeep})` }}>
      <svg viewBox="0 0 206 206" className="absolute inset-0" aria-hidden="true">
        <circle cx="103" cy="103" r="97" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="7" />
        <motion.circle cx="103" cy="103" r="97" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 103 103)" strokeDasharray={ring(97)} initial={{ strokeDashoffset: still ? ring(97) * 0.3 : 0 }} animate={{ strokeDashoffset: still ? ring(97) * 0.3 : ring(97) }} transition={{ duration: SOS_CANCEL / 1000, ease: "linear" }} />
      </svg>
      <p className="relative text-[11px] font-extrabold tracking-[1px]">SENDING SOS IN</p>
      <motion.p key={left} aria-live="assertive" className="tnum relative text-[64px] font-extrabold leading-[68px]" initial={{ scale: calm ? 1 : 1.6, opacity: calm ? 1 : 0.3 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.28 }}>
        {left}
      </motion.p>
      <button type="button" onClick={cancel} className="watch-nudge relative mt-[4px] h-[46px] w-[118px] rounded-full bg-white text-[13px] font-extrabold tracking-[.6px]" style={{ color: C.red }}>CANCEL</button>
    </div>
  );
}

function Sending() {
  return (
    <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-[9px]">
      <span className="relative grid size-[64px] place-items-center text-[15px] font-extrabold" style={{ color: C.red }}>
        <i aria-hidden="true" className="absolute inset-0 animate-spin rounded-full border-[5px]" style={{ borderColor: `${C.red} ${C.redSoft} ${C.redSoft}` }} />
        SOS
      </span>
      <p className="text-[12px] font-extrabold tracking-[1px]">SENDING SOS</p>
      <p className="text-[11px] font-medium" style={{ color: C.muted }}>Adding your latest location</p>
    </div>
  );
}

const tones = { good: [C.mintDeep, C.green], warn: [C.amberSoft, C.amber], calm: ["#e9eeeb", C.faint] } as const;
type Action = [label: string, run: () => void, quiet?: boolean];

function Told({ tone, mark, title, lines, actions }: { tone: keyof typeof tones; mark: "check" | "cloud" | "close" | "ask"; title: string; lines: string[]; actions: Action[] }) {
  const [soft, ink] = tones[tone];
  return (
    <Page>
      <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.4 }} className="grid size-[44px] flex-none place-items-center rounded-full text-[24px] font-extrabold" style={{ background: soft, color: ink }}>
        {mark === "check" ? <Check size={24} color={ink} /> : mark === "ask" ? "?" : mark === "close" ? <svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg> : <svg viewBox="0 0 24 24" width="25" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 18.5h9.5a4 4 0 0 0 .8-7.9A6 6 0 0 0 7.5 8" /><path d="M5.5 10.4A4.2 4.2 0 0 0 7 18.5M4 4l16 16" /></svg>}
      </motion.span>
      <div role="status">
        <p className="text-[16px] font-extrabold leading-[20px]">{title}</p>
        {lines.map((line) => <p key={line} className="text-[11px] font-medium leading-[15px]" style={{ color: C.muted }}>{line}</p>)}
      </div>
      {actions.map(([label, run, quiet]) => <Pill key={label} onClick={run} quiet={quiet}>{label}</Pill>)}
    </Page>
  );
}

/* ---------------------------------------------------------------- pieces */

function Pill({ children, onClick, quiet }: { children: string; onClick: () => void; quiet?: boolean }) {
  return (
    <button type="button" onClick={onClick} className="min-h-[38px] w-[142px] flex-none rounded-full px-[14px] text-[11.5px] font-extrabold uppercase leading-[14px] tracking-[.6px] active:scale-95" style={quiet ? { background: C.mint, color: C.green } : { background: `linear-gradient(180deg,${C.bright},${C.green})`, color: "#fff" }}>
      {children}
    </button>
  );
}
const Check = ({ size, color }: { size: number; color: string }) => <svg viewBox="0 0 24 24" width={size} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.8 4.8L19.5 7.3" /></svg>;
const Shield = ({ size = 17 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} aria-hidden="true"><path d="M12 2.2 4 5.2v6.1c0 5 3.4 8.7 8 10.5 4.6-1.8 8-5.5 8-10.5V5.2Z" fill="currentColor" /><path d="m8.3 12 2.7 2.7 4.9-5.2" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
/** The guardian from SafeTrack's logo, holding a child. */
const Mascot = ({ size }: { size: number }) => (
  <svg viewBox="0 0 24 24" width={size} aria-hidden="true"><circle cx="12.8" cy="5" r="2.9" fill="#5f9a70" /><path d="M12.4 11.3c1.5-2.2 4-3.5 6.6-3.2 2.400.3 3 2.6 1.9 4.6-1.3 2.5-4 5.3-7 8.3-.9.8-2 .3-1.7-.8l1-3.5c.3-1.1-.3-2.1-1.3-2.1s-1.600.9-1.3 1.9l.5 1.7c.3 1.2-1 1.9-2 1.1-3-2.3-5.5-5.1-6.2-7.7-.6-2.200.7-4 2.9-3.9 2.600.1 5 1.4 6.6 3.6Z" fill="#5f9a70" /></svg>
);
