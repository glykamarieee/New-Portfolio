/** Seven-segment digits, drawn. Each segment is a six-sided bar. */
const across = (y: number) => `M1.4 ${y}L2.4 ${y - 1}H7.6L8.6 ${y}L7.6 ${y + 1}H2.4Z`;
const down = (x: number, y: number) => `M${x} ${y}L${x + 1} ${y + 1}V${y + 6}L${x} ${y + 7}L${x - 1} ${y + 6}V${y + 1}Z`;
const SEGMENTS: Record<string, string> = { a: across(1), b: down(9, 1.4), c: down(9, 9.6), d: across(17), e: down(1, 9.6), f: down(1, 1.4), g: across(9) };
const LIT: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "\u2212": "g", E: "adefg", r: "eg", o: "cdeg" };
const STEP = 12.6;

/** A number as a pocket calculator shows it, with the unlit segments just visible. */
export function Lcd({ text, className = "" }: { text: string; className?: string }) {
  const cells: { glyph: string; after: string }[] = [];
  for (const c of text.replace(/e\+?/, "E").replace(/-/g, "\u2212")) {
    if ((c === "," || c === ".") && cells.length) cells[cells.length - 1].after = c;
    else cells.push({ glyph: c, after: "" });
  }
  const count = Math.max(12, cells.length);
  const from = count - cells.length;
  return (
    <svg viewBox={`0 0 ${count * STEP + 1} 21`} aria-hidden="true" className={className} fill="currentColor">
      <g transform="skewX(-6) translate(1.8 0.6)">
        {Array.from({ length: count }, (_, i) => {
          const cell = cells[i - from];
          const lit = cell ? (LIT[cell.glyph] ?? "") : "";
          return (
            <g key={i} transform={`translate(${i * STEP} 0)`}>
              {Object.entries(SEGMENTS).map(([name, d]) => (
                <path key={name} d={d} opacity={lit.includes(name) ? 1 : 0.055} />
              ))}
              {cell?.after && <path d={cell.after === "." ? "M10.3 16h2v2h-2Z" : "M10.3 16h2v2.2l-1.5 2h-1l.7-2h-.2Z"} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
