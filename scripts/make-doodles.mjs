// Draws the pattern behind the conversation in Messages: small line drawings of
// the things in this portfolio. Run with: node scripts/make-doodles.mjs
import { writeFileSync } from "node:fs";

/** Each drawing sits on a 48-unit square. */
const art = {
  watch: "M17.5 9.5 19 3h10l1.500 6.500M17.500 38.500 19 45h10l1.500-6.500M24 8a16 16 0 1 0 .01 0ZM24 15a9 9 0 1 0 .01 0ZM40 22h3v4h-3",
  soap: "M13 21h22v19a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4ZM19.500 21v-5h9v5M24 16V8M15 11.500V11a3 3 0 0 1 3-3h13M13 32c3-2.200 5-2.200 7.500 0s5 2.200 7.500 0 4.500-2 7-.6",
  clapper: "M6 21h36v19a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3ZM6 21 4.300 13.500l34-8 1.700 7.500ZM12.500 11.600l5.500 6.500M21.500 9.500l5.500 6.500M30.500 7.400l5.500 6.500",
  phone: "M15 4h18a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4ZM24 33c-5-5.500-7.500-9-7.500-12.200a7.500 7.500 0 0 1 15 0C31.500 24 29 27.500 24 33ZM24 23.300a2.600 2.600 0 1 0-.01-5.200 2.600 2.600 0 0 0 .01 5.200",
  code: "M16 12 5 24l11 12M32 12l11 12-11 12M27.500 8l-7 32",
  bridge: "M2 35h44M14 42V7M34 42V7M14 9 3 29M14 9l9 26M34 9l-9 26M34 9l11 20M14 17 7 35M14 17l4.500 18M34 17l-4.500 18M34 17l7 18",
  play: "M24 6a18 18 0 1 0 .01 0ZM20 16.500v15L32.500 24Z",
  pen: "M24 4l8.500 17L29 34H19l-3.500-13ZM24 4v14.500M24 24a2.800 2.800 0 1 0-.01-5.600A2.800 2.800 0 0 0 24 24M18.500 38.500h11V44h-11Z",
  key: "M10 7h28a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4ZM20 20h8v8h-8ZM20 20h-3a3 3 0 1 1 3-3ZM28 20v-3a3 3 0 1 1 3 3ZM28 28h3a3 3 0 1 1-3 3ZM20 28v3a3 3 0 1 1-3-3Z",
  wave: "M5 22v4M10 18v12M15 12v24M20 20v8M25 8v32M30 16v16M35 21v6M40 14v20M45 22v4",
  camera: "M6 15h8l3-5.500h14l3 5.500h8a2 2 0 0 1 2 2v21a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V17a2 2 0 0 1 2-2ZM24 19a8 8 0 1 0 .01 0ZM38 20.500h.01",
  home: "M7 25 24 9l17 16M12 21v19h24V21M20 40V29h8v11",
  chat: "M8 8h32a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H22l-9 8v-8H8a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5ZM18.500 18v6.500M29.500 18v6.500",
  cap: "M2 19 24 9l22 10-22 10ZM11 23.500V34c4 4 22 4 26 0V23.500M43 20.500V34",
  cursor: "M11 7l7.500 31 7-12 13.500-4Z",
  chip: "M14 14h20v20H14ZM20 20h8v8h-8ZM20 14V7M28 14V7M20 41v-7M28 41v-7M14 20H7M14 28H7M41 20h-7M41 28h-7",
  lens: "M24 6a18 18 0 1 0 .01 0ZM24 6l9 15.600M39.600 15H21.600M39.600 33l-9-15.600M24 42l-9-15.600M8.400 33h18M8.400 15l9 15.600",
  pin: "M24 44C15 34 10 27.500 10 20a14 14 0 0 1 28 0c0 7.500-5 14-14 24ZM24 25.500a5.500 5.500 0 1 0-.01-11 5.500 5.500 0 0 0 .01 11",
};

const W = 460, H = 440, COLS = 5, ROWS = 5;
const names = ["watch", "code", "clapper", "home", "wave", "pin", "soap", "key", "camera", "cursor", "chat", "bridge", "phone", "play", "cap", "lens", "chip", "pen", "watch", "clapper", "code", "wave", "pin", "soap", "bridge"];
const turns = [-12, 8, -6, 14, -9, 10, -14, 6, -8, 12, 7, -5, 13, -11, 9, -7, 11, -13, 15, -4, -10, 5, -15, 9, -6];
const at = (i) => {
  const row = Math.floor(i / COLS), col = i % COLS;
  // Every second row is moved half a step, so the pattern has no columns.
  return [((col + 0.5 + (row % 2 ? 0.5 : 0)) * (W / COLS)) % W, (row + 0.5) * (H / ROWS)];
};
let out = "";
names.forEach((name, i) => {
  const [x, y] = at(i);
  // A drawing that crosses the right edge continues on the left.
  for (const dx of x + 30 > W ? [0, -W] : x - 30 < 0 ? [0, W] : [0])
    out += `<path transform="translate(${(x + dx).toFixed(0)} ${y.toFixed(0)}) rotate(${turns[i]}) scale(.86) translate(-24 -24)" d="${art[name].replace(/(\.\d*?)0+(?=\D|$)/g, "$1").replace(/\.(?=\D|$)/g, "")}"/>`;
});
writeFileSync("public/wallpapers/doodles.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" stroke="#000" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${out}</svg>\n`);
