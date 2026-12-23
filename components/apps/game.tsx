"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { cutAt, PENALTY, scoreOf, TAKES, verdict, type Cut, type Score, type Take } from "@/lib/game";
import { play } from "@/lib/sound";
import { useSettings } from "@/lib/store/settings";
import { useWindow } from "../system/window-context";
import { Button, ToolButton } from "../ui/bits";

const BEST = "gm.hard-cut.best";
type Stage = "ready" | "rolling" | "cut" | "done";

const readBest = () => {
  try {
    const saved = Number(localStorage.getItem(BEST) ?? NaN);
    return Number.isFinite(saved) ? saved : null;
  } catch {
    return null;
  }
};
const averageOf = (scores: Score[]) => Math.round((scores.reduce((sum, s) => sum + s.average, 0) / Math.max(1, scores.length)) * 10) / 10;
const frames = (n: number) => `${n} ${n === 1 ? "frame" : "frames"}`;

/** Cut on the beat. Three takes, each quicker than the last. */
export default function HardCut() {
  const { setTitle, active, shell } = useWindow();
  const sound = useSettings((s) => s.sound);
  const [stage, setStage] = useState<Stage>("ready");
  const [n, setN] = useState(0);
  const [cuts, setCuts] = useState<Cut[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [best, setBest] = useState(readBest);
  const start = useRef(0);
  const head = useRef<HTMLDivElement>(null);
  const take = TAKES[n];

  useEffect(() => setTitle("Hard Cut"), [setTitle]);

  const finish = useEffectEvent(() => {
    const all = [...scores, scoreOf(take.beats, cuts)];
    setScores(all);
    if (n < TAKES.length - 1) return setStage("cut");
    const average = averageOf(all);
    if (best === null || average < best) {
      setBest(average);
      try {
        localStorage.setItem(BEST, String(average));
      } catch {
        // Private windows may refuse. The score still shows for this visit.
      }
    }
    setStage("done");
  });

  useEffect(() => {
    if (stage !== "rolling") return;
    start.current = performance.now();
    let next = 0;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.max(0, now - start.current) / 1000;
      if (head.current) head.current.style.transform = `translateX(${Math.min(100, (t / take.length) * 100)}%)`;
      if (next < take.beats.length && t >= take.beats[next]) {
        next++;
        play("tick");
      }
      if (t >= take.length) return finish();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage, take]);

  const roll = () => {
    if (stage === "rolling") return;
    if (stage !== "cut") setScores([]);
    setN(stage === "cut" ? n + 1 : 0);
    setCuts([]);
    setStage("rolling");
  };
  /** `stamp` is when the key or finger went down, on the same clock as performance.now(). */
  const cut = (stamp: number) => {
    const made = cutAt((stamp - start.current) / 1000, take.beats, cuts);
    setCuts([...cuts, made]);
    play(made.beat === null ? "bad" : "good");
  };

  const typed = useEffectEvent((e: KeyboardEvent) => {
    if ((e.key !== " " && e.key !== "Enter") || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as HTMLElement).closest("[data-other], input, textarea")) return;
    e.preventDefault();
    if (e.repeat) return;
    if (stage === "rolling") cut(e.timeStamp);
    else roll();
  });
  useEffect(() => {
    if (!active) return;
    window.addEventListener("keydown", typed);
    return () => window.removeEventListener("keydown", typed);
  }, [active]);

  const score = scores.at(-1);
  const average = averageOf(scores);
  const touch = shell !== "desktop";

  return (
    <div
      data-theme="dark"
      className="flex h-full flex-col bg-[#17181a] text-label"
      onPointerDown={(e) => {
        if (stage !== "rolling" || e.button !== 0 || (e.target as HTMLElement).closest("[data-other]")) return;
        e.preventDefault();
        cut(e.timeStamp);
      }}
    >
      <div className="relative min-h-[96px] flex-1 overflow-hidden">
        <Shot n={n * 3 + cuts.length} />
        {stage !== "rolling" && (
          <div role="status" className="absolute left-1/2 top-1/2 grid w-[min(400px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 gap-1.5 rounded-[14px] bg-[#17181a] px-6 py-5 text-center">
            {stage === "ready" && (
              <>
                <h2 className="text-2xl font-semibold">Cut on every beat</h2>
                <p className="text-label-2">
                  {touch ? "Tap anywhere" : "Press Space, or click anywhere,"} when the playhead crosses a peak. A missed beat or an extra cut costs {PENALTY} frames.
                </p>
              </>
            )}
            {stage === "cut" && score && (
              <>
                <h2 className="tnum text-2xl font-semibold">{frames(score.average)} off</h2>
                <p className="text-label-2">
                  Take {n + 1} of {TAKES.length}. You cut {score.hit} of {take.beats.length} beats{score.extra ? `, plus ${score.extra} extra` : ""}. The next one is faster.
                </p>
              </>
            )}
            {stage === "done" && (
              <>
                <h2 className="text-2xl font-semibold">{verdict(average)}</h2>
                <p className="tnum text-label-2">
                  You were {frames(average)} off on average.{best !== null && average <= best ? " That is your best so far." : ""}
                </p>
              </>
            )}
          </div>
        )}
      </div>
      <Track take={take} cuts={cuts} first={n * 3} head={head} rolling={stage === "rolling"} />
      <div className="flex h-[60px] flex-none items-center gap-3 px-4 phone:[@media(min-height:481px)]:h-[84px] phone:[@media(min-height:481px)]:pb-4">
        <p className="tnum flex-1 text-label-2">{best === null ? "No best yet" : `Best: ${frames(best)}`}</p>
        <Button look="primary" className="min-w-[128px]" onClick={roll}>
          {{ ready: "Start", rolling: "Cut", cut: "Next take", done: "Play again" }[stage]}
        </Button>
        <span data-other className="flex flex-1 justify-end">
          <ToolButton glyph={sound ? "volume" : "mute"} label={sound ? "Turn sound off" : "Turn sound on to hear the beat"} onClick={() => useSettings.getState().set({ sound: !sound })} />
        </span>
      </div>
    </div>
  );
}

/** The clip above its sound. Every cut splits the clip where it was made. */
function Track({ take, cuts, first, head, rolling }: { take: Take; cuts: Cut[]; first: number; head: React.RefObject<HTMLDivElement | null>; rolling: boolean }) {
  const at = (t: number) => `${(t / take.length) * 100}%`;
  const wave = useMemo(() => {
    const COLUMNS = 220;
    return Array.from({ length: COLUMNS }, (_, i) => {
      const t = (i / COLUMNS) * take.length;
      const peak = Math.max(...take.beats.map((b) => (t < b - 0.03 ? 0 : Math.exp(-(t - b) * 9))));
      const hum = 0.1 + 0.07 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.61));
      const h = Math.min(1, peak * 0.9 + hum) * 46;
      return `M${((i + 0.5) * 1000) / COLUMNS} ${(25 - h / 2).toFixed(1)}v${h.toFixed(1)}`;
    }).join("");
  }, [take]);
  const edges = [0, ...cuts.map((c) => c.at), take.length];

  return (
    <div className="relative flex-none select-none border-y border-black/60 bg-[#212326] px-4 pb-3 pt-5">
      <div className="relative">
        {/* How far off each cut was, over the place it was made. */}
        {cuts.map((c) => (
          <span key={c.at} className={`tnum absolute -top-[17px] -translate-x-1/2 text-2xs ${c.beat === null ? "text-bad" : Math.abs(c.off) <= 2 ? "text-good" : "text-label-2"}`} style={{ left: at(c.at) }}>
            {c.beat === null ? "extra" : c.off > 0 ? `+${c.off}` : c.off < 0 ? `\u2212${-c.off}` : "0"}
          </span>
        ))}
        <div className="relative h-[30px]">
          {edges.slice(0, -1).map((from, i) => (
            <span key={from} className="absolute inset-y-0 rounded-[3px]" style={{ left: `calc(${at(from)} + 0.5px)`, width: `calc(${at(edges[i + 1] - from)} - 1px)`, background: SHOTS[(first + i) % SHOTS.length].strip }} />
          ))}
        </div>
        <svg viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true" className="mt-1.5 block h-[52px] w-full rounded-[3px] bg-[#1c4536]">
          <path d={wave} stroke="#7fd6ae" strokeWidth="2.6" />
        </svg>
        <div ref={head} aria-hidden="true" className={`pointer-events-none absolute -top-[6px] bottom-0 left-0 w-full ${rolling ? "" : "opacity-0"}`}>
          <span className="absolute inset-y-0 -left-px w-[2px] bg-[#ff5c43]" />
          <span className="absolute -left-[5px] top-0 h-[8px] w-[10px] rounded-b-[5px] bg-[#ff5c43]" />
        </div>
      </div>
    </div>
  );
}

const [INK, PAPER, RED, BLUE, YELLOW, GREEN, SKY, PINK] = ["#17191c", "#f3efe4", "#d8482a", "#2a5cc0", "#efb22a", "#1c7752", "#9bc6ea", "#efb4c2"];

/** Eight flat pictures, so every cut changes what is on screen. */
const SHOTS: { back: string; strip: string; art: React.ReactNode }[] = [
  { back: YELLOW, strip: "#b9851a", art: <circle cx="160" cy="90" r="58" fill={RED} /> },
  { back: BLUE, strip: BLUE, art: <path d="M126 42v96l84-48Z" fill={PAPER} /> },
  { back: PAPER, strip: "#8b8674", art: <path d="M84 150V84h34v66ZM143 150V34h34v116ZM202 150V62h34v88Z" fill={INK} /> },
  { back: RED, strip: RED, art: <path d="M70 180a90 90 0 0 1 180 0Z" fill={YELLOW} /> },
  { back: GREEN, strip: GREEN, art: <g fill="none" stroke={PAPER} strokeWidth="12"><circle cx="160" cy="90" r="18" /><circle cx="160" cy="90" r="44" /><circle cx="160" cy="90" r="70" /></g> },
  { back: INK, strip: "#575b63", art: <>{Array.from({ length: 28 }, (_, i) => <circle key={i} cx={52 + (i % 7) * 36} cy={36 + Math.floor(i / 7) * 36} r="9" fill={i === 17 ? RED : PAPER} />)}</> },
  { back: PINK, strip: "#a8566c", art: <path d="M40 180 200 0h80L120 180Z" fill={BLUE} /> },
  { back: SKY, strip: "#4b81ad", art: <><circle cx="214" cy="62" r="30" fill="#fff" /><path d="M0 180V128l76-46 62 40 54-28 128 60v26Z" fill={INK} /></> },
];

function Shot({ n }: { n: number }) {
  const shot = SHOTS[n % SHOTS.length];
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full" style={{ background: shot.back }}>
      {shot.art}
    </svg>
  );
}
