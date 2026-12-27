/**
 * The opening: the logo is drawn on a closed laptop, the lid opens, what I make
 * bursts out of the screen, and the camera flies into it. The screen shows the
 * lock screen's own picture at its own size, so it ends exactly on the real one.
 * On an upright phone it is a phone that turns around.
 * It is all CSS, so it plays from the first HTML, before any script. The timing
 * is in globals.css, under "opening".
 */
export const BOOT_MS = 3300;

// The letters of components/icons/glyphs.tsx as outlines, so a pen can follow them.
const G = "M15.041 4.505A8.45 8.45 0 1 0 16.65 11.513V8.5H8.8V11.4H13.682A5.55 5.55 0 1 1 12.759 6.295Z";
const M = "M17.9 17V.09L24.8 9.712 31.7 .09V17H28.8V9.11L24.8 14.688 20.8 9.11V17Z";

/** What flies out, where to (in hundredths of the screen from its middle), its turn, and its size. The first go first. */
const THINGS: [name: string, x: number, y: number, turn: number, size: number][] = [
  ["safetrack", -50, -30, -16, 1.35],
  ["camera", 46, 26, 24, 1.1],
  ["plane", 20, -52, -34, 0.9],
  ["nuu", 54, -26, 14, 1.5],
  ["phone", -44, 38, -36, 1],
  ["envelope", -20, -50, 34, 0.95],
  ["film", 12, 56, -10, 1.4],
  ["watch", -60, 4, 30, 0.95],
  ["clapper", 62, 6, -34, 1],
  ["cup", -16, 54, 24, 0.85],
];

export function Opening() {
  return (
    <div className="op-room" role="progressbar" aria-label="Starting up">
      <svg viewBox="-1 -1 34 20" className="op-still" fill="#fff"><path d={G + M} /></svg>
      <div className="op-set">
        <div className="op-base"><i className="op-shine" /></div>
        <div className="op-lid">
          <div className="op-back">
            <svg viewBox="-1 -1 34 20" fill="none" strokeWidth=".32" stroke="#fff">
              <path d={G + M} className="op-fill" fill="#fff" stroke="none" />
              <path d={G} pathLength={1} className="op-line" />
              <path d={M} pathLength={1} className="op-line" style={{ animationDelay: "140ms" }} />
            </svg>
          </div>
          <div className="op-front"><i className="op-view" /></div>
        </div>
        {THINGS.map(([name, x, y, turn, size], i) => (
          // eslint-disable-next-line @next/next/no-img-element -- in the first HTML, before any script
          <img
            key={name}
            src={`/media/opening/${name}.webp`}
            alt=""
            className="op-thing"
            style={{ "--x": `${x}vw`, "--y": `${y}vh`, "--turn": `${turn}deg`, "--size": size, animationDelay: `${1450 + i * 75}ms` } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
