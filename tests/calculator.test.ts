import assert from "node:assert/strict";
import { test } from "node:test";
import { press, print, START, type Line } from "../lib/calculator.ts";

/** Presses keys one by one and returns the paper as text. */
function paper(keys: string) {
  let calc = START;
  let tape: Line[] = [];
  for (const key of keys.split(" ")) {
    const next = press(calc, key);
    tape = print(tape, calc, key, next);
    calc = next;
  }
  assert.equal(new Set(tape.map((l) => l.id)).size, tape.length, "every line has its own number");
  return { screen: calc.screen, lines: tape.map((l) => (l.kind === "clear" ? "cut" : `${l.text} ${l.kind === "sum" ? "*" : l.mark}`)) };
}

test("the tape prints each number with what was done to it", () => {
  assert.deepEqual(paper("1 2 + 3 0 ="), { screen: "42", lines: ["12 +", "30 =", "42 *"] });
});

test("changing your mind about the sign corrects the line", () => {
  assert.deepEqual(paper("9 + * 3 =").lines, ["9 \u00d7", "3 =", "27 *"]);
});

test("equals again repeats the last step", () => {
  assert.deepEqual(paper("5 + 2 = =").lines, ["5 +", "2 =", "7 *", "2 +", "9 *"]);
});

test("clearing everything marks the paper once", () => {
  assert.deepEqual(paper("4 + clear clear").lines, ["4 +", "cut"]);
  assert.deepEqual(paper("clear =").lines, []);
});
