/** The scene behind the portrait, graded five ways. `dot` is its button. */
export const GRADES = [
  { name: "Golden hour", scene: "day", dot: "linear-gradient(#5f93ab, #f0a35e 62%, #35646c)", filter: "saturate(1.25) contrast(1.06)", wash: "linear-gradient(rgb(12 34 52 / .5), rgb(120 52 20 / .12) 55%, rgb(8 20 28 / .5))" },
  { name: "Night", scene: "night", dot: "linear-gradient(#0c1a2b, #27405c)", filter: "brightness(1.5) contrast(1.05)", wash: "linear-gradient(rgb(10 24 48 / .25), rgb(20 50 90 / .2))" },
  { name: "Mango", scene: "day", dot: "#e08a1e", filter: "grayscale(1) contrast(1.15)", wash: "linear-gradient(rgb(120 50 0 / .72), rgb(240 140 20 / .62) 60%, rgb(110 40 0 / .7))" },
  { name: "Lagoon", scene: "day", dot: "#0f7480", filter: "grayscale(1) contrast(1.15)", wash: "linear-gradient(rgb(2 58 72 / .78), rgb(20 140 145 / .55) 60%, rgb(0 46 58 / .75))" },
  { name: "Black and white", scene: "day", dot: "linear-gradient(90deg, #1c1c1c 50%, #e9e9e9 50%)", filter: "grayscale(1) contrast(1.35) brightness(.8)", wash: "linear-gradient(rgb(0 0 0 / .35), transparent 60%)" },
] as const;
export type Grade = (typeof GRADES)[number];
