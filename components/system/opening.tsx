/**
 * The opening: a pen draws the logo, cuts of real work play inside the letters,
 * and the camera flies through the M to the lock screen behind it.
 * It is all CSS, so it plays from the first HTML, before any script. The timing
 * is in globals.css, under "opening".
 */
export const BOOT_MS = 2600;

// The letters of components/icons/glyphs.tsx as outlines, so they can be cut out of the black.
const G = "M15.041 4.505A8.45 8.45 0 1 0 16.65 11.513V8.5H8.8V11.4H13.682A5.55 5.55 0 1 1 12.759 6.295Z";
const M = "M17.9 17V.09L24.8 9.712 31.7 .09V17H28.8V9.11L24.8 14.688 20.8 9.11V17Z";
const CUTS = ["code", "safetrack", "nuu", "film"];

/** The corners a designer would drag, in the order the pen reaches them. */
const POINTS: [number, number][] = [
  [15.041, 4.505], [-0.058, 9.72], [16.65, 11.513], [16.65, 8.5], [8.8, 8.5], [8.8, 11.4],
  [17.9, 17], [17.9, 0.09], [24.8, 9.712], [31.7, 0.09], [31.7, 17], [28.8, 17], [24.8, 14.688], [20.8, 17],
];

export function Opening() {
  return (
    <svg viewBox="-20.2 -24.2 72 66" className="absolute inset-0 size-full overflow-visible" fill="none" role="progressbar" aria-label="Starting up">
      <g className="op-cuts">
        {CUTS.map((name, i) => (
          <image key={name} href={`/media/opening/${name}.webp`} x={-0.6} y={-0.6} width={33} height={19.4} preserveAspectRatio="xMidYMid slice" className="op-cut" style={{ animationDelay: `${900 + i * 200}ms` }} />
        ))}
      </g>
      <g className="op-fly">
        <path d={`M-600-600H600V600H-600Z${G}${M}`} fill="#000" fillRule="evenodd" />
        <path d={G + M} fill="#000" className="op-lid" />
        <g className="op-pen" stroke="#fff">
          <path d={G} pathLength={1} className="op-line" />
          <path d={M} pathLength={1} className="op-line" style={{ animationDelay: "180ms" }} />
          {/* The two handles that bend the G. */}
          <path d="M-.058 3.4V16M-.058 9.72" className="op-point" style={{ animationDelay: "240ms" }} strokeWidth=".09" />
          {[3.4, 16].map((y) => <circle key={y} cx="-.058" cy={y} r=".26" fill="#fff" stroke="none" className="op-point" style={{ animationDelay: "240ms" }} />)}
          {POINTS.map(([x, y], i) => (
            <rect key={i} x={x - 0.3} y={y - 0.3} width=".6" height=".6" fill="#000" strokeWidth=".12" className="op-point" style={{ animationDelay: `${i < 6 ? 60 + i * 90 : 200 + (i - 6) * 70}ms` }} />
          ))}
        </g>
      </g>
    </svg>
  );
}
