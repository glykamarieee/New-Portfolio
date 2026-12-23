/** A pocket calculator. × and ÷ are worked out before + and −. */

export type Op = "+" | "-" | "*" | "/";

export interface Calc {
  screen: string;
  /** What the last key did, which decides what the next one means. */
  after: "digit" | "op" | "result" | "clear";
  /** Sums still waiting: 2 + 3 × holds "2 +" and "3 ×". */
  waiting: { value: number; op: Op }[];
  /** Done again each time = is pressed. */
  last: { value: number; op: Op } | null;
}

export const START: Calc = { screen: "0", after: "clear", waiting: [], last: null };

const DIGITS = 12;
const RANK: Record<Op, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };
const work: Record<Op, (a: number, b: number) => number> = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => (b === 0 ? NaN : a / b),
};

/** Rounds away the noise in sums such as 0.1 + 0.2. */
const write = (n: number) => (Number.isFinite(n) ? String(Number(n.toPrecision(DIGITS))) : "Error");

/** Works out every waiting sum at or above a rank. */
function settle(waiting: Calc["waiting"], value: number, rank: number): [Calc["waiting"], number] {
  const rest = [...waiting];
  let sum = value;
  for (let top = rest.at(-1); top && RANK[top.op] >= rank; top = rest.at(-1)) {
    sum = work[top.op](top.value, sum);
    rest.pop();
  }
  return [rest, sum];
}

const broken: Calc = { ...START, screen: "Error" };

/** Keys: 0-9 . + - * / = % sign back clear */
export function press(c: Calc, key: string): Calc {
  const digit = /^\d$/.test(key);
  if (c.screen === "Error") return digit || key === "." ? press(START, key) : key === "clear" ? START : c;
  const typed = c.after === "digit" ? c.screen : "0";

  if (digit) {
    if (typed.replace(/\D/g, "").length >= DIGITS) return c;
    return { ...c, screen: typed === "0" ? key : typed === "-0" ? `-${key}` : typed + key, after: "digit" };
  }
  if (key === ".") return typed.includes(".") ? c : { ...c, screen: `${typed}.`, after: "digit" };
  if (key === "back") {
    if (c.after !== "digit") return c;
    const left = c.screen.slice(0, -1);
    return { ...c, screen: left === "" || left === "-" ? "0" : left };
  }
  // The first press clears the number, the second clears the sum.
  if (key === "clear") return canClearEntry(c) ? { ...c, screen: "0", after: "clear" } : START;
  if (key === "sign") {
    if (c.after === "op") return { ...c, screen: "-0", after: "digit" };
    return { ...c, screen: c.screen.startsWith("-") ? c.screen.slice(1) : `-${c.screen}` };
  }

  const value = Number(c.screen);
  const top = c.waiting.at(-1);
  if (key === "%") {
    // 100 + 10 % means ten percent of the hundred.
    const share = top && RANK[top.op] === 1 ? (top.value * value) / 100 : value / 100;
    return { ...c, screen: write(share), after: "result" };
  }
  if (key === "=") {
    if (!top) return { ...c, screen: write(c.last ? work[c.last.op](value, c.last.value) : value), after: "result" };
    const [, sum] = settle(c.waiting, value, 0);
    return Number.isFinite(sum) ? { screen: write(sum), after: "result", waiting: [], last: { op: top.op, value } } : broken;
  }
  if (key in RANK) {
    const op = key as Op;
    // Pressing another operator straight away swaps it.
    const swap = c.after === "op" && top;
    const [rest, sum] = settle(swap ? c.waiting.slice(0, -1) : c.waiting, swap ? top.value : value, RANK[op]);
    return Number.isFinite(sum) ? { screen: write(sum), after: "op", waiting: [...rest, { value: sum, op }], last: null } : broken;
  }
  return c;
}

export const canClearEntry = (c: Calc) => c.after === "digit" && c.screen !== "0";

/** 1234567.5 becomes 1,234,567.5 */
export function show(screen: string): string {
  const found = /^(-?)(\d+)(.*)$/.exec(screen);
  if (!found) return screen;
  const [, sign, whole, rest] = found;
  return (sign ? "\u2212" : "") + whole.replace(/\B(?=(\d{3})+$)/g, ",") + rest;
}

/** One line on the paper. */
export interface Line {
  id: number;
  text: string;
  mark: string;
  kind?: "sum" | "clear";
}

const MARK: Record<string, string> = { "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7", "=": "=", "%": "%" };

/** The paper after a key is pressed, printed the way an adding machine does it. */
export function print(tape: Line[], before: Calc, key: string, after: Calc): Line[] {
  const id = (tape.at(-1)?.id ?? 0) + 1;
  if (before.screen === "Error") return tape;
  const text = show(before.screen);
  if (key === "clear") return after === START && tape.length > 0 && tape.at(-1)!.kind !== "clear" ? [...tape, { id, text: "", mark: "C", kind: "clear" }] : tape;
  if (key === "=") {
    const again = before.waiting.length === 0 ? before.last : null;
    if (before.waiting.length === 0 && !again) return tape;
    const line = again ? { text: show(String(again.value)), mark: MARK[again.op] } : { text, mark: "=" };
    return [...tape, { id, ...line }, { id: id + 1, text: show(after.screen), mark: "", kind: "sum" }];
  }
  if (key in RANK && before.after === "op") return tape.map((line, i) => (i === tape.length - 1 ? { ...line, mark: MARK[key] } : line));
  if (key in RANK || key === "%") return [...tape, { id, text, mark: MARK[key] }];
  return tape;
}
