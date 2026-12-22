import type { Sky } from "@/lib/weather";

const Sun = ({ x = 16, y = 16, r = 6.2 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#ffd34d" />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      const [from, to] = [r + 2.4, r + 5];
      return <path key={i} d={`M${(x + from * Math.cos(a)).toFixed(2)} ${(y + from * Math.sin(a)).toFixed(2)}L${(x + to * Math.cos(a)).toFixed(2)} ${(y + to * Math.sin(a)).toFixed(2)}`} stroke="#ffd34d" strokeWidth="2" strokeLinecap="round" />;
    })}
  </g>
);
const Moon = ({ x = 16, y = 16, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M3.2-9.4A9.6 9.6 0 1 0 9.6 3.6 7.9 7.9 0 0 1 3.2-9.4Z" fill="#f3ead0" />;
const Cloud = ({ y = 0, fill = "#ffffff" }) => (
  <path transform={`translate(0 ${y})`} d="M9.2 24.5a5.7 5.7 0 0 1-.7-11.36A7.9 7.9 0 0 1 23.5 12a6.3 6.3 0 0 1-.3 12.5Z" fill={fill} />
);
const drops = (list: number[], color: string) => list.map((x) => <path key={x} d={`M${x} 24.5l-1.8 4.6`} stroke={color} strokeWidth="2" strokeLinecap="round" />);

/** Weather drawn on a 32 grid, for the colored skies in the Weather app. */
export function SkyIcon({ sky, day, size = 28 }: { sky: Sky; day: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="flex-none">
      {sky === "clear" && (day ? <Sun /> : <Moon />)}
      {sky === "partly" && (
        <>
          {day ? <Sun x={21} y={11.5} r={4.6} /> : <Moon x={21} y={11} s={0.72} />}
          <Cloud y={2} />
        </>
      )}
      {sky === "cloudy" && (
        <>
          <path d="M17 13.5a5.6 5.6 0 0 1 10.4-1.8 4.3 4.3 0 0 1 .3 8.3H17Z" fill="#c3cedb" />
          <Cloud y={2} />
        </>
      )}
      {sky === "fog" && <path d="M5 11h16M9 16h18M5 21h14M23 21h4M11 26h12" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />}
      {sky === "rain" && (
        <>
          <Cloud y={-3.5} />
          {drops([11, 16.5, 22], "#a9d8ff")}
        </>
      )}
      {sky === "storm" && (
        <>
          <Cloud y={-3.5} fill="#dfe5ec" />
          <path d="m17.5 17.5-5 7h3.6l-1.6 5.5 6-7.5h-3.7l2-5Z" fill="#ffd34d" />
        </>
      )}
      {sky === "snow" && (
        <>
          <Cloud y={-3.5} />
          {[10.5, 16, 21.5].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 28.5 : 25.5} r="1.5" fill="#fff" />
          ))}
        </>
      )}
    </svg>
  );
}
