/**
 * Small stand-ins for things older phones do not have, such as iPhones before
 * iOS 16.4. Each is only added where it is missing. instrumentation-client.ts
 * loads this before the rest of the site.
 */
function add(target: object, name: string, value: unknown) {
  if (!(name in target)) Object.defineProperty(target, name, { value, writable: true, configurable: true });
}

type List = ArrayLike<unknown>;
type Test = (value: unknown, index: number, list: List) => unknown;

function at(this: List, n: number) {
  const i = Math.trunc(n) || 0;
  return this[i < 0 ? this.length + i : i];
}
function findLastIndex(this: List, test: Test) {
  for (let i = this.length - 1; i >= 0; i--) if (test(this[i], i, this)) return i;
  return -1;
}
function findLast(this: List, test: Test) {
  return this[findLastIndex.call(this, test)];
}

for (const list of [Array.prototype, Object.getPrototypeOf(Int8Array.prototype) as object]) {
  add(list, "at", at);
  add(list, "findLast", findLast);
  add(list, "findLastIndex", findLastIndex);
}
add(String.prototype, "at", at);
add(String.prototype, "replaceAll", function (this: string, find: string | RegExp, put: string) {
  return typeof find === "string" ? this.split(find).join(put) : this.replace(find, put);
});
add(Array.prototype, "toReversed", function (this: unknown[]) {
  return [...this].reverse();
});
add(Array.prototype, "toSorted", function (this: unknown[], order?: (a: unknown, b: unknown) => number) {
  return [...this].sort(order);
});
add(Object, "hasOwn", (object: object, key: PropertyKey) => Object.prototype.hasOwnProperty.call(object, key));
add(globalThis, "structuredClone", (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown);
add(globalThis, "requestIdleCallback", (run: (idle: object) => void) => setTimeout(() => run({ didTimeout: false, timeRemaining: () => 8 }), 1));
add(globalThis, "cancelIdleCallback", (id: number) => clearTimeout(id));
