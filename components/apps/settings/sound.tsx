"use client";

import { useState } from "react";
import { CUES, play, type Cue } from "@/lib/sound";
import { useSettings } from "@/lib/store/settings";
import { Glyph } from "../../icons/glyphs";
import { Slider, Switch } from "../../ui/bits";
import { Group, Row } from "./parts";

const PADS: { cue: Cue; name: string }[] = [
  { cue: "open", name: "Open" },
  { cue: "close", name: "Close" },
  { cue: "minimize", name: "Minimize" },
  { cue: "send", name: "Send" },
  { cue: "receive", name: "Receive" },
  { cue: "trash", name: "Trash" },
  { cue: "tick", name: "Tick" },
  { cue: "good", name: "Done" },
  { cue: "bad", name: "Problem" },
];

/** Nine sounds on nine pads. Each pad shows its sound: left to right is time, higher is a higher pitch. */
export function SoundPage() {
  const s = useSettings();
  const [hit, setHit] = useState<{ cue: Cue; turn: number } | null>(null);
  const ready = s.sound && s.volume > 0;
  return (
    <>
      <Group>
        <Row label="Interface sounds" note="Off until you turn it on. Every sound is made on the spot, with no audio files.">
          <Switch
            label="Interface sounds"
            checked={s.sound}
            onChange={(sound) => {
              s.set({ sound });
              play("good");
            }}
          />
        </Row>
        <Row label="Volume">
          <div className="flex w-[260px] max-w-full items-center gap-2.5 phone:w-full text-label-2">
            <Glyph name="mute" size={16} />
            <Slider label="Volume" value={s.volume} text={`${s.volume} percent`} onChange={(volume) => s.set({ volume })} />
            <Glyph name="volume" size={18} />
          </div>
        </Row>
      </Group>
      <div data-theme="dark" className="rounded-[20px] bg-[linear-gradient(#2b2e33,#1b1d21)] p-3 text-label shadow-[inset_0_1px_0_rgb(255_255_255/.16),inset_0_0_0_.5px_rgb(255_255_255/.1),0_10px_24px_-12px_rgb(0_0_0/.6)]">
        <div className="grid grid-cols-3 gap-2.5">
          {PADS.map(({ cue, name }) => (
            <button
              key={cue}
              type="button"
              disabled={!ready}
              onPointerDown={(e) => {
                if (e.button) return;
                play(cue);
                setHit((h) => ({ cue, turn: (h?.turn ?? 0) + 1 }));
              }}
              // The keyboard and screen readers press without a pointer.
              onClick={(e) => {
                if (e.detail) return;
                play(cue);
                setHit((h) => ({ cue, turn: (h?.turn ?? 0) + 1 }));
              }}
              className="relative h-[92px] touch-manipulation overflow-hidden rounded-[13px] bg-[linear-gradient(#3a3e44,#303338)] text-left shadow-[inset_0_1px_0_rgb(255_255_255/.14),0_2px_0_#111215,0_4px_8px_-2px_rgb(0_0_0/.5)] transition-[translate,box-shadow] duration-75 active:translate-y-[2px] active:shadow-[inset_0_1px_0_rgb(255_255_255/.1),0_0_0_#111215]"
            >
              {hit?.cue === cue && <i key={hit.turn} className="pad-hit absolute inset-0 bg-[#ffb648]" />}
              <Shape cue={cue} lit={ready} />
              <span className={`absolute bottom-2 left-3 text-xs font-medium ${ready ? "" : "text-label-2"}`}>{name}</span>
            </button>
          ))}
        </div>
        {!ready && <p className="pt-3 text-center text-xs text-label-2">{s.sound ? "Turn the volume up to play the pads." : "Turn on interface sounds to play the pads."}</p>}
      </div>
    </>
  );
}

const W = 132;
const H = 60;
const COLUMNS = 26;
const pitch = (hz: number) => H - 12 - (Math.log2(hz / 100) / Math.log2(34)) * (H - 24);

/** The sound as a row of bars: as tall as it is loud, and higher on the pad for a higher pitch. */
function Shape({ cue, lit }: { cue: Cue; lit: boolean }) {
  const parts = CUES[cue];
  const whole = Math.max(...parts.map((p) => p.at + p.length));
  const loudest = Math.max(...parts.map((p) => p.gain));
  const bars = Array.from({ length: COLUMNS }, (_, i) => {
    const t = ((i + 0.3) / COLUMNS) * whole;
    let size = 0;
    let y = 0;
    for (const p of parts) {
      const k = (t - p.at) / p.length;
      if (k < 0 || k > 1) continue;
      const rough = "noise" in p ? 0.45 + (((i * 37) % 11) / 11) * 0.55 : 1;
      const now = (p.gain / loudest) * Math.exp(-2.6 * k) * rough;
      if (now < size) continue;
      size = now;
      y = pitch("noise" in p ? p.noise : p.from * (p.to / p.from) ** k);
    }
    return { size, y };
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-x-0 top-1.5 h-[60px] w-full" aria-hidden="true" stroke={lit ? "#ffb648" : "#8b8f97"} strokeWidth="2.6" strokeLinecap="round">
      {bars.map(({ size, y }, i) => {
        const x = 14 + (i / (COLUMNS - 1)) * (W - 28);
        const half = 0.2 + size * 15;
        const middle = Math.min(H - 3 - half, Math.max(3 + half, y));
        return size ? <path key={i} d={`M${x.toFixed(1)} ${(middle - half).toFixed(1)}v${(half * 2).toFixed(1)}`} /> : null;
      })}
    </svg>
  );
}
